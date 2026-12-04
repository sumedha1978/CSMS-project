ALTER TABLE pricing_campaign
    ADD COLUMN IF NOT EXISTS membership_tier VARCHAR(100);
