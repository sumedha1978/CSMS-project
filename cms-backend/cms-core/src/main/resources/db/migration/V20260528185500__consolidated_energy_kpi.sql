-- Consolidated Energy KPI Logic
-- Redefines the hourly aggregation with 30-minute UTC precision
-- Uses robust PostgreSQL relation checks to ensure "If not exist" behavior

DO $$
BEGIN
    -- 1. Cleanup legacy views (Using IF EXISTS which is natively idempotent)
    DROP VIEW IF EXISTS energy_kpi_2hourly CASCADE;
    DROP MATERIALIZED VIEW IF EXISTS energy_kpi_2hourly_raw CASCADE;

    -- 2. Create the high-resolution (30-minute) HOURLY continuous aggregate (Pure UTC)
    -- to_regclass is the most reliable way to check if a table/view name is already taken
    IF to_regclass('public.energy_kpi_hourly_raw') IS NULL THEN
        CREATE MATERIALIZED VIEW energy_kpi_hourly_raw
        WITH (timescaledb.continuous) AS
        SELECT
            time_bucket('30 minutes', mv."timestamp") AS bucket_start_raw,
            mv.company_id,
            mv.site_id,
            mv.charger_id,
            ((MAX(mv.energy_wh) - MIN(mv.energy_wh)) / 1000.0)::double precision AS energy_consumed_kwh
        FROM meter_value mv
        WHERE mv.energy_wh IS NOT NULL
        GROUP BY
            time_bucket('30 minutes', mv."timestamp"),
            mv.company_id,
            mv.site_id,
            mv.charger_id
        WITH NO DATA;

        CREATE INDEX idx_energy_kpi_hourly_raw_key
            ON energy_kpi_hourly_raw (bucket_start_raw, company_id, site_id, charger_id);

        ALTER MATERIALIZED VIEW energy_kpi_hourly_raw SET (timescaledb.materialized_only = false);
    END IF;

    -- 3. Add refresh policy if it doesn't already exist
    -- We check the timescaledb jobs catalog specifically
    IF NOT EXISTS (
        SELECT 1 FROM timescaledb_information.jobs 
        WHERE hypertable_name = 'energy_kpi_hourly_raw' 
        AND proc_name = 'policy_refresh_continuous_aggregate'
    ) THEN
        PERFORM add_continuous_aggregate_policy(
            'energy_kpi_hourly_raw',
            start_offset => INTERVAL '3 days',
            end_offset => INTERVAL '0 seconds',
            schedule_interval => INTERVAL '15 minutes'
        );
    END IF;

END $$;

-- 4. Create the View for JPA/Repository usage
-- We drop and create to ensure the columns (id, bucket_timestamp) are exactly what the Entity expects
DROP VIEW IF EXISTS energy_kpi_hourly CASCADE;

CREATE VIEW energy_kpi_hourly AS
SELECT
    CAST(ROW_NUMBER() OVER (ORDER BY bucket_start_raw, company_id, site_id, charger_id) AS BIGINT) AS id,
    bucket_start_raw AS bucket_timestamp,
    (bucket_start_raw AT TIME ZONE 'UTC')::DATE AS kpi_date,
    company_id,
    site_id,
    charger_id,
    energy_consumed_kwh
FROM energy_kpi_hourly_raw;
