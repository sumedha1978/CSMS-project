ALTER TABLE billing_records
    ADD COLUMN IF NOT EXISTS pricing_snapshot_id BIGINT,
    ADD COLUMN IF NOT EXISTS tariff_plan_version INTEGER,
    ADD COLUMN IF NOT EXISTS pricing_source VARCHAR(50),
    ADD COLUMN IF NOT EXISTS base_rate_per_kwh NUMERIC(12,4),
    ADD COLUMN IF NOT EXISTS final_rate_per_kwh NUMERIC(12,4);
