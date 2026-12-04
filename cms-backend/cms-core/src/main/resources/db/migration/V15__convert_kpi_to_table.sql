-- V15__convert_kpi_to_table.sql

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
            -- If it's already a table, we check if it has 'id' column
            IF NOT EXISTS (
                SELECT 1 FROM information_schema.columns 
                WHERE table_name = 'energy_kpi_daily' AND column_name = 'id'
            ) THEN
                DROP TABLE public.energy_kpi_daily CASCADE;
            ELSE
                RETURN;
            END IF;
        END IF;
    END IF;

    CREATE TABLE energy_kpi_daily (
        id BIGSERIAL PRIMARY KEY,
        kpi_date DATE NOT NULL,
        company_id BIGINT NOT NULL,
        site_id BIGINT,
        charger_id VARCHAR(255) NOT NULL,
        energy_consumed_kwh DOUBLE PRECISION DEFAULT 0.0
    );

    -- Initial population from meter_value
    -- We use a subquery to avoid issues with potential nulls in meter_value if they exist
    INSERT INTO energy_kpi_daily (kpi_date, company_id, site_id, charger_id, energy_consumed_kwh)
    SELECT
        time_bucket('1 day', timestamp)::date AS kpi_date,
        company_id,
        site_id,
        charger_id,
        ((MAX(energy_wh) - MIN(energy_wh)) / 1000.0)::double precision AS energy_consumed_kwh
    FROM meter_value
    WHERE company_id IS NOT NULL AND charger_id IS NOT NULL
    GROUP BY time_bucket('1 day', timestamp)::date, company_id, site_id, charger_id;

    -- Create unique index that handles nullable site_id
    -- This ensures we don't get duplicate rows for the same charger/day/site
    CREATE UNIQUE INDEX idx_energy_kpi_daily_unique 
        ON energy_kpi_daily (company_id, COALESCE(site_id, -1), kpi_date, charger_id);

    CREATE INDEX idx_energy_kpi_daily_company_date ON energy_kpi_daily (company_id, kpi_date);
    CREATE INDEX idx_energy_kpi_daily_site_date ON energy_kpi_daily (site_id, kpi_date);

END $$;
