ALTER TABLE charging_transaction ADD COLUMN IF NOT EXISTS pricing_snapshot_id BIGINT;
ALTER TABLE charging_transaction ADD COLUMN IF NOT EXISTS frozen_rate_per_kwh NUMERIC(12,4);
ALTER TABLE charging_transaction ADD COLUMN IF NOT EXISTS pricing_currency VARCHAR(3);
