CREATE TABLE IF NOT EXISTS campaign_usage (
    id BIGSERIAL PRIMARY KEY,
    company_id BIGINT NOT NULL,
    campaign_id BIGINT NOT NULL,
    customer_id BIGINT,
    transaction_id INTEGER NOT NULL,
    used_at TIMESTAMP(6) WITHOUT TIME ZONE NOT NULL,
    CONSTRAINT uk_campaign_usage_company_tx UNIQUE (company_id, transaction_id)
);

CREATE INDEX IF NOT EXISTS idx_campaign_usage_campaign_id ON campaign_usage (campaign_id);
CREATE INDEX IF NOT EXISTS idx_campaign_usage_customer_id ON campaign_usage (customer_id);
CREATE INDEX IF NOT EXISTS idx_campaign_usage_used_at ON campaign_usage (used_at);
