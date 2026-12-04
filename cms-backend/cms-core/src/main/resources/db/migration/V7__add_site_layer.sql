-- V7__add_site_layer.sql

CREATE TABLE IF NOT EXISTS sites (
    id BIGSERIAL PRIMARY KEY,
    company_id BIGINT NOT NULL REFERENCES company(id),
    site_name VARCHAR(100) NOT NULL,
    site_code VARCHAR(50) NOT NULL,
    site_type VARCHAR(30) NOT NULL,
    operator_type VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    description VARCHAR(500),
    primary_contact_name VARCHAR(255) NOT NULL,
    email_address VARCHAR(255) NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    alternative_contact VARCHAR(20),
    address_line VARCHAR(255) NOT NULL,
    city VARCHAR(255) NOT NULL,
    state VARCHAR(255) NOT NULL,
    country VARCHAR(255) NOT NULL,
    postal_code VARCHAR(20) NOT NULL,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    timezone VARCHAR(50) NOT NULL,
    currency VARCHAR(3) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    deleted_at TIMESTAMPTZ,
    max_site_power_kw DOUBLE PRECISION,
    CONSTRAINT uk_site_code_company UNIQUE (site_code, company_id)
);

CREATE INDEX IF NOT EXISTS idx_site_company ON sites(company_id);
CREATE INDEX IF NOT EXISTS idx_site_code_company ON sites(site_code, company_id);
CREATE INDEX IF NOT EXISTS idx_site_type ON sites(site_type);
CREATE INDEX IF NOT EXISTS idx_site_status ON sites(status);

DO $$
DECLARE
    table_name_var TEXT;
BEGIN
    FOREACH table_name_var IN ARRAY ARRAY[
        'charger',
        'charging_transaction',
        'alerts',
        'connector_status',
        'energy_kpi_daily',
        'ocpp_message_log',
        'billing_records'
    ]
    LOOP
        IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = table_name_var) THEN
            EXECUTE format('ALTER TABLE %I ADD COLUMN IF NOT EXISTS site_id BIGINT REFERENCES sites(id)', table_name_var);
            EXECUTE format('CREATE INDEX IF NOT EXISTS %I ON %I (company_id, site_id)', 'idx_' || table_name_var || '_company_site', table_name_var);
            EXECUTE format('CREATE INDEX IF NOT EXISTS %I ON %I (site_id)', 'idx_' || table_name_var || '_site', table_name_var);
        END IF;
    END LOOP;

    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'meter_value') THEN
        EXECUTE 'ALTER TABLE meter_value ADD COLUMN IF NOT EXISTS site_id BIGINT';
        IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'charger') THEN
            EXECUTE 'UPDATE meter_value m SET site_id = c.site_id FROM charger c WHERE m.charger_id = c.id AND m.site_id IS NULL AND c.site_id IS NOT NULL';
        END IF;
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_meter_value_company_site ON meter_value (company_id, site_id)';
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_meter_value_site ON meter_value (site_id)';
    END IF;
END $$;
