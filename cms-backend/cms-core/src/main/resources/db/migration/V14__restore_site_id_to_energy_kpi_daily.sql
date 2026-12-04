-- V14__restore_site_id_to_energy_kpi_daily.sql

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
    time_bucket('1 day', "timestamp")::date AS kpi_date,
    company_id,
    site_id,
    charger_id,
    ((MAX(energy_wh) - MIN(energy_wh)) / 1000.0)::double precision AS energy_consumed_kwh
FROM meter_value
GROUP BY time_bucket('1 day', "timestamp")::date, company_id, site_id, charger_id
WITH NO DATA;

CREATE UNIQUE INDEX IF NOT EXISTS idx_energy_kpi_daily_key
    ON energy_kpi_daily (kpi_date, company_id, site_id, charger_id);
