-- Repair environments where older V2/V3 migrations were already recorded by Flyway
-- before the multi-tenant migrations were renamed into those version numbers.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS company (
    id BIGSERIAL PRIMARY KEY,
    uuid VARCHAR(100) NOT NULL UNIQUE DEFAULT gen_random_uuid()::text,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    display_name VARCHAR(255),
    status VARCHAR(50) NOT NULL,
    plan_tier VARCHAR(20),
    parent_id BIGINT REFERENCES company(id),
    settings_json JSONB,
    email VARCHAR(255),
    phone VARCHAR(30),
    website VARCHAR(255),
    country VARCHAR(100),
    timezone VARCHAR(100),
    logo_url VARCHAR(1000),
    suspension_reason VARCHAR(1000),
    description VARCHAR(2000),
    address VARCHAR(500),
    deleted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by BIGINT
);

DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'company'
          AND column_name = 'uuid'
          AND data_type = 'uuid'
    ) THEN
        ALTER TABLE company ALTER COLUMN uuid DROP DEFAULT;
        ALTER TABLE company ALTER COLUMN uuid TYPE VARCHAR(100) USING uuid::text;
        ALTER TABLE company ALTER COLUMN uuid SET DEFAULT gen_random_uuid()::text;
    END IF;
END $$;

INSERT INTO company (name, slug, status)
VALUES ('System Company', 'system', 'ACTIVE')
ON CONFLICT (slug) DO NOTHING;

DO $$
DECLARE
    sys_id BIGINT;
    table_name_var TEXT;
    target_tables TEXT[] := ARRAY[
        'users',
        'customers',
        'charger',
        'charging_transaction',
        'billing_records',
        'rfid_tag',
        'alerts',
        'tariff',
        'ocpp_message_log',
        'connector_status'
    ];
    chunk_record RECORD;
BEGIN
    SELECT id INTO sys_id FROM company WHERE slug = 'system';

    FOREACH table_name_var IN ARRAY target_tables
    LOOP
        IF to_regclass(format('public.%I', table_name_var)) IS NOT NULL THEN
            EXECUTE format('ALTER TABLE %I ADD COLUMN IF NOT EXISTS company_id BIGINT', table_name_var);
            EXECUTE format('UPDATE %I SET company_id = %L WHERE company_id IS NULL', table_name_var, sys_id);
            EXECUTE format('ALTER TABLE %I ALTER COLUMN company_id SET NOT NULL', table_name_var);
            EXECUTE format('CREATE INDEX IF NOT EXISTS %I ON %I (company_id)',
                'idx_' || table_name_var || '_company', table_name_var);
        END IF;
    END LOOP;

    IF to_regclass('public.meter_value') IS NOT NULL THEN
        ALTER TABLE meter_value ADD COLUMN IF NOT EXISTS company_id BIGINT;

        IF to_regclass('timescaledb_information.chunks') IS NOT NULL THEN
            FOR chunk_record IN
                SELECT chunk_schema, chunk_name
                FROM timescaledb_information.chunks
                WHERE hypertable_schema = 'public'
                  AND hypertable_name = 'meter_value'
                  AND is_compressed = true
            LOOP
                EXECUTE format('SELECT decompress_chunk(%L)',
                    format('%I.%I', chunk_record.chunk_schema, chunk_record.chunk_name));
            END LOOP;
        END IF;

        UPDATE meter_value SET company_id = sys_id WHERE company_id IS NULL;
        ALTER TABLE meter_value ALTER COLUMN company_id SET NOT NULL;
        CREATE INDEX IF NOT EXISTS idx_meter_value_tenant_ts ON meter_value (company_id, timestamp DESC);
        CREATE UNIQUE INDEX IF NOT EXISTS uniq_mv_tx_time ON meter_value (company_id, transaction_id, timestamp);
    END IF;
END $$;

DO $$
BEGIN
    IF to_regclass('public.alerts') IS NOT NULL THEN
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_alert_company ON alerts (company_id)';
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_alert_charger ON alerts (charger_id)';
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_alert_transaction ON alerts (transaction_id)';
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_alert_resolved ON alerts (resolved)';
    END IF;
END $$;

DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = 'charger' AND column_name = 'status'
    ) AND NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = 'charger' AND column_name = 'connection_status'
    ) THEN
        ALTER TABLE charger RENAME COLUMN status TO connection_status;
    END IF;
END $$;

DO $$
BEGIN
    IF to_regclass('public.charger') IS NOT NULL THEN
        CREATE INDEX IF NOT EXISTS idx_charger_company ON charger (company_id);
        CREATE INDEX IF NOT EXISTS idx_charger_connection ON charger (connection_status);
        CREATE INDEX IF NOT EXISTS idx_charger_state ON charger (state);
        CREATE INDEX IF NOT EXISTS idx_charger_heartbeat ON charger (last_heartbeat);
        CREATE INDEX IF NOT EXISTS idx_charger_vendor ON charger (vendor);
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_company_status ON company (status);
CREATE INDEX IF NOT EXISTS idx_company_slug ON company (slug);

DO $$
BEGIN
    IF to_regclass('public.energy_kpi_daily') IS NOT NULL THEN
        IF EXISTS (
            SELECT 1
            FROM pg_class c
            JOIN pg_namespace n ON n.oid = c.relnamespace
            WHERE n.nspname = 'public'
              AND c.relname = 'energy_kpi_daily'
              AND c.relkind = 'm'
        ) THEN
            DROP MATERIALIZED VIEW public.energy_kpi_daily CASCADE;
        ELSE
            DROP TABLE public.energy_kpi_daily CASCADE;
        END IF;
    END IF;
END $$;

CREATE MATERIALIZED VIEW energy_kpi_daily AS
SELECT
    time_bucket('1 day', timestamp)::date AS kpi_date,
    company_id,
    site_id,
    charger_id,
    ((MAX(energy_wh) - MIN(energy_wh)) / 1000.0)::double precision AS energy_consumed_kwh
FROM meter_value
GROUP BY time_bucket('1 day', timestamp)::date, company_id, site_id, charger_id
WITH NO DATA;

CREATE UNIQUE INDEX IF NOT EXISTS idx_energy_kpi_daily_key
    ON energy_kpi_daily (kpi_date, company_id, site_id, charger_id);
