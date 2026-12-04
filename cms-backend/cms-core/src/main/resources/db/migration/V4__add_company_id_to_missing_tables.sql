-- V4__add_company_id_to_missing_tables.sql

--------------------------------------------------------------------------------
-- 1. Ensure Company Table exists (Defensive for out-of-sync environments)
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

-- Insert default SYSTEM company if missing
INSERT INTO company (name, slug, status)
VALUES ('System Company', 'system', 'ACTIVE')
ON CONFLICT (slug) DO NOTHING;

--------------------------------------------------------------------------------
-- 2. Schema Evolution
--------------------------------------------------------------------------------
DO $$
DECLARE
    sys_id BIGINT;
    table_name_var TEXT;
    target_tables TEXT[] := ARRAY['ocpp_message_log', 'connector_status'];
BEGIN
    -- Resolve the 'system' company ID
    SELECT id INTO sys_id FROM company WHERE slug = 'system';

    FOREACH table_name_var IN ARRAY target_tables
    LOOP
        IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = table_name_var) THEN
            
            -- Add column if not exists
            EXECUTE format('ALTER TABLE %I ADD COLUMN IF NOT EXISTS company_id BIGINT REFERENCES company(id)', table_name_var);
            
            -- Backfill existing data
            EXECUTE format('UPDATE %I SET company_id = %L WHERE company_id IS NULL', table_name_var, sys_id);
            
            -- Set NOT NULL
            EXECUTE format('ALTER TABLE %I ALTER COLUMN company_id SET NOT NULL', table_name_var);
            
            -- Create Index
            EXECUTE format('CREATE INDEX IF NOT EXISTS %I ON %I (company_id)', 
                'idx_' || table_name_var || '_company', table_name_var);
        
        END IF;
    END LOOP;
END $$;
