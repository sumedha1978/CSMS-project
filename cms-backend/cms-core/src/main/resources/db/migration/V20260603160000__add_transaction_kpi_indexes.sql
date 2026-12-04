ALTER TABLE sites
    ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE';

CREATE INDEX IF NOT EXISTS idx_site_status
    ON sites (status);

DO $$
BEGIN
    IF to_regclass('public.charging_transaction') IS NOT NULL THEN
        CREATE INDEX IF NOT EXISTS idx_tx_kpi_end_time_energy
            ON charging_transaction (end_time)
            WHERE end_time IS NOT NULL
              AND energy_consumed_kwh > 0;

        CREATE INDEX IF NOT EXISTS idx_tx_kpi_company_end_time_energy
            ON charging_transaction (company_id, end_time)
            WHERE end_time IS NOT NULL
              AND energy_consumed_kwh > 0;

        CREATE INDEX IF NOT EXISTS idx_tx_kpi_site_end_time_energy
            ON charging_transaction (site_id, end_time)
            WHERE end_time IS NOT NULL
              AND energy_consumed_kwh > 0;

        CREATE INDEX IF NOT EXISTS idx_tx_kpi_company_site_end_time_energy
            ON charging_transaction (company_id, site_id, end_time)
            WHERE end_time IS NOT NULL
              AND energy_consumed_kwh > 0;
    END IF;
END $$;
