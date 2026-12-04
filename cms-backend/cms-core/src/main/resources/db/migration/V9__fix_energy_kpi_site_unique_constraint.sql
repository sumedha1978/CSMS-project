-- V9__fix_energy_kpi_site_unique_constraint.sql
-- This migration was originally V8__fix_energy_kpi_site_unique_constraint.sql
-- It is now largely superseded by V8__energy_kpi_timescale.sql which creates the view with site_id.
-- We keep it to maintain version sequence but make it defensive.

DO $$
BEGIN
    -- Only attempt update if energy_kpi_daily is a regular table
    IF EXISTS (
        SELECT 1
        FROM information_schema.tables
        WHERE table_name = 'energy_kpi_daily'
          AND table_type = 'BASE TABLE'
    ) THEN
        UPDATE energy_kpi_daily e
        SET site_id = c.site_id
        FROM charger c
        WHERE e.charger_id = c.id
          AND e.company_id = c.company_id
          AND e.site_id IS NULL
          AND c.site_id IS NOT NULL;

        ALTER TABLE energy_kpi_daily
            DROP CONSTRAINT IF EXISTS kpi_date_charger_unique;

        ALTER TABLE energy_kpi_daily
            DROP CONSTRAINT IF EXISTS kpi_company_site_date_charger_unique;

        ALTER TABLE energy_kpi_daily
            ADD CONSTRAINT kpi_company_site_date_charger_unique
            UNIQUE (company_id, site_id, kpi_date, charger_id);
    END IF;
END $$;
