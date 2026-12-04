ALTER TABLE pricing_snapshot
    ADD COLUMN IF NOT EXISTS pricing_breakdown JSONB;
