-- V2__multi_tenant_init.sql

--------------------------------------------------------------------------------
-- 1. PREPARATION: Create Company Table
--------------------------------------------------------------------------------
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
    deleted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by BIGINT
);

-- Insert default SYSTEM company
INSERT INTO company (name, slug, status)
VALUES ('System Company', 'system', 'ACTIVE')
ON CONFLICT (slug) DO NOTHING;

--------------------------------------------------------------------------------
-- 2. SCHEMA EVOLUTION & DATA BACKFILL (Defensive Block)
--------------------------------------------------------------------------------
DO $$
DECLARE
    sys_id BIGINT;
    table_name_var TEXT;
    target_tables TEXT[] := ARRAY[
        'users', 'customers', 'charger', 'connector', 
        'charging_transaction', 'billing_records', 
        'rfid_tag', 'alerts', 'tariff'
    ];
    chunk_record RECORD;
BEGIN
    -- 2a. Resolve the 'system' company ID
    SELECT id INTO sys_id FROM company WHERE slug = 'system';

    ----------------------------------------------------------------------------
    -- 2b. Process Standard Tables
    ----------------------------------------------------------------------------
    FOREACH table_name_var IN ARRAY target_tables
    LOOP
        -- Check if table exists before any operation
        IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = table_name_var) THEN
            
            -- Add column if not exists
            EXECUTE format('ALTER TABLE %I ADD COLUMN IF NOT EXISTS company_id BIGINT REFERENCES company(id)', table_name_var);
            
            -- Backfill existing data
            EXECUTE format('UPDATE %I SET company_id = %L WHERE company_id IS NULL', table_name_var, sys_id);
            
            -- Set NOT NULL
            EXECUTE format('ALTER TABLE %I ALTER COLUMN company_id SET NOT NULL', table_name_var);
            
            -- Create Index (Safe because table existence is verified)
            EXECUTE format('CREATE INDEX IF NOT EXISTS %I ON %I (company_id)', 
                'idx_' || table_name_var || '_company', table_name_var);
        
        END IF;
    END LOOP;

    ----------------------------------------------------------------------------
    -- 2c. Process TimescaleDB Hypertables (meter_value / meter_value_v2)
    ----------------------------------------------------------------------------
    FOREACH table_name_var IN ARRAY ARRAY['meter_value', 'meter_value_v2']
    LOOP
        IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = table_name_var) THEN
            
            -- Add column (NO Foreign Key for Timescale compatibility)
            EXECUTE format('ALTER TABLE %I ADD COLUMN IF NOT EXISTS company_id BIGINT', table_name_var);

            -- Check if it is a hypertable and decompress chunks if needed
            IF EXISTS (SELECT 1 FROM timescaledb_information.hypertables WHERE hypertable_name = table_name_var) THEN
                FOR chunk_record IN 
                    SELECT chunk_schema, chunk_name 
                    FROM timescaledb_information.chunks 
                    WHERE hypertable_name = table_name_var AND is_compressed = true
                LOOP
                    -- Verify chunk still exists before attempting decompression
                    IF to_regclass(format('%I.%I', chunk_record.chunk_schema, chunk_record.chunk_name)) IS NOT NULL THEN
                        EXECUTE format('SELECT decompress_chunk(%L)', format('%I.%I', chunk_record.chunk_schema, chunk_record.chunk_name));
                    END IF;
                END LOOP;
            END IF;

            -- Backfill
            EXECUTE format('UPDATE %I SET company_id = %L WHERE company_id IS NULL', table_name_var, sys_id);
            
            -- Set NOT NULL
            EXECUTE format('ALTER TABLE %I ALTER COLUMN company_id SET NOT NULL', table_name_var);

            -- Create Specialized Index (company_id first)
            EXECUTE format('CREATE INDEX IF NOT EXISTS %I ON %I (company_id, timestamp DESC)', 
                'idx_' || table_name_var || '_tenant_ts', table_name_var);
        
        END IF;
    END LOOP;

END $$;
