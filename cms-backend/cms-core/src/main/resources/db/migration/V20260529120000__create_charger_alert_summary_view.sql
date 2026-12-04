-- V20260529120000__create_charger_alert_summary_view.sql

DO $$
BEGIN
    IF to_regclass('public.alerts') IS NOT NULL THEN
        -- 1. Ensure alerts table has a Timescale-compatible primary key
        -- TimescaleDB requires the partitioning column (created_at) to be part of all unique indexes/PKs.
        IF NOT EXISTS (
            SELECT 1 FROM information_schema.key_column_usage 
            WHERE table_name = 'alerts' AND column_name = 'created_at'
              AND constraint_name IN (
                  SELECT constraint_name FROM information_schema.table_constraints 
                  WHERE table_name = 'alerts' AND constraint_type = 'PRIMARY KEY'
              )
        ) THEN
            -- Drop existing primary key
            EXECUTE 'ALTER TABLE alerts DROP CONSTRAINT IF EXISTS alerts_pkey';
            -- Add composite primary key
            EXECUTE 'ALTER TABLE alerts ADD PRIMARY KEY (id, created_at)';
        END IF;

        -- 2. Ensure alerts table is a hypertable (if not already)
        PERFORM create_hypertable('alerts', 'created_at', if_not_exists => TRUE, migrate_data => TRUE);

        -- 3. Create the continuous aggregate materialized view
        EXECUTE 'CREATE MATERIALIZED VIEW IF NOT EXISTS charger_alert_summary
        WITH (timescaledb.continuous) AS
        SELECT 
            time_bucket(''1 minute'', created_at) AS bucket,
            site_id, 
            charger_id, 
            company_id,
            COUNT(*) FILTER (WHERE severity = ''CRITICAL'' AND resolved = false) AS critical_count,
            COUNT(*) FILTER (WHERE severity = ''WARNING'' AND resolved = false) AS warning_count,
            COUNT(*) FILTER (WHERE resolved = true) AS resolved_count,
            COUNT(*) FILTER (WHERE resolved = false) AS active_count
        FROM alerts
        GROUP BY bucket, site_id, charger_id, company_id';

        -- 4. Add a refresh policy to update the view every minute
        PERFORM add_continuous_aggregate_policy('charger_alert_summary',
                                               start_offset => NULL,
                                               end_offset => INTERVAL '1 minute',
                                               schedule_interval => INTERVAL '1 minute',
                                               if_not_exists => true);
    END IF;
END $$;
