-- V20260608110000__fix_charger_alert_summary_accuracy.sql

DO $$
BEGIN
    IF to_regclass('public.alerts') IS NOT NULL THEN
        -- 1. Drop the old problematic view and its policy
        IF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE n.nspname = 'public' AND c.relname = 'charger_alert_summary' AND c.relkind = 'v') THEN
            EXECUTE 'DROP VIEW public.charger_alert_summary CASCADE';
        ELSIF EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE n.nspname = 'public' AND c.relname = 'charger_alert_summary' AND c.relkind = 'm') THEN
            EXECUTE 'DROP MATERIALIZED VIEW public.charger_alert_summary CASCADE';
        END IF;

        -- Also ensure the new raw view is dropped if it exists from a partial run
        EXECUTE 'DROP MATERIALIZED VIEW IF EXISTS charger_alert_summary_raw CASCADE';

        -- 2. Create the "Engine" - A Continuous Aggregate grouped by status
        EXECUTE 'CREATE MATERIALIZED VIEW charger_alert_summary_raw
        WITH (timescaledb.continuous) AS
        SELECT 
            time_bucket(''1 hour'', created_at) AS bucket,
            site_id, 
            charger_id, 
            company_id,
            severity,
            resolved,
            COUNT(*) AS alert_count
        FROM alerts
        GROUP BY bucket, site_id, charger_id, company_id, severity, resolved';

        -- 3. Create the "Interface" - A Standard View for Java Entity compatibility
        EXECUTE 'CREATE OR REPLACE VIEW charger_alert_summary AS
        SELECT 
            bucket,
            site_id,
            charger_id,
            company_id,
            SUM(alert_count) FILTER (WHERE severity = ''CRITICAL'' AND resolved = false) AS critical_count,
            SUM(alert_count) FILTER (WHERE severity = ''WARNING'' AND resolved = false) AS warning_count,
            SUM(alert_count) FILTER (WHERE resolved = true) AS resolved_count,
            SUM(alert_count) FILTER (WHERE resolved = false) AS active_count
        FROM charger_alert_summary_raw
        GROUP BY bucket, site_id, charger_id, company_id';

        -- 4. Add a robust refresh policy to the "Engine"
        PERFORM add_continuous_aggregate_policy('charger_alert_summary_raw',
                                               start_offset => NULL,
                                               end_offset => INTERVAL '1 hour',
                                               schedule_interval => INTERVAL '2 minutes',
                                               if_not_exists => true);

        -- 5. Force an initial refresh
        CALL refresh_continuous_aggregate('charger_alert_summary_raw', NULL, (now() - INTERVAL '1 hour')::timestamp);
    END IF;
END $$;
