-- file: src/main/resources/db/migration/V7__energy_kpi_timescale.sql

-- 1. Cleanup
-- Drop the existing table or view managed by Hibernate to replace it with a view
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

-- Drop the unused hypertable created in V1 if it exists
DROP TABLE IF EXISTS meter_value_v2 CASCADE;

-- 2. Ensure meter_value table exists
-- Flyway runs before Hibernate, so we must ensure the table exists.
CREATE TABLE IF NOT EXISTS meter_value (
    id BIGSERIAL,
    transaction_id INT,
    connector_id INT,
    charger_id TEXT,
    timestamp TIMESTAMPTZ NOT NULL,
    energy_wh NUMERIC(19,4),
    power_w NUMERIC(19,4),
    payload JSONB,
    PRIMARY KEY (id, timestamp)
);

-- 3. Prepare meter_value for hypertable
-- TimescaleDB requires the partitioning column (timestamp) to be part of all unique constraints/PKs.
DO $$ 
BEGIN
    -- If the table exists but doesn't have timestamp in PK, we need to fix it
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'meter_value') THEN
        IF NOT EXISTS (
            SELECT 1 
            FROM information_schema.key_column_usage 
            WHERE table_name = 'meter_value' 
            AND column_name = 'timestamp'
            AND constraint_name = (
                SELECT constraint_name 
                FROM information_schema.table_constraints 
                WHERE table_name = 'meter_value' 
                AND constraint_type = 'PRIMARY KEY'
            )
        ) THEN
            -- Only drop and recreate PK if it's not already correct
            ALTER TABLE meter_value DROP CONSTRAINT IF EXISTS meter_value_pkey;
            ALTER TABLE meter_value ADD PRIMARY KEY (id, timestamp);
        END IF;
    END IF;
END $$;

-- 4. Convert to hypertable
-- This enables TimescaleDB features (like continuous aggregates) on the meter_value table.
SELECT create_hypertable('meter_value', 'timestamp', migrate_data => true, if_not_exists => true);

-- 5. Create Materialized View for Daily Energy KPI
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

-- Backfill manually when needed:
-- REFRESH MATERIALIZED VIEW CONCURRENTLY energy_kpi_daily;
