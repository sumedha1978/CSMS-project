CREATE TABLE IF NOT EXISTS surge_pricing_rule (
    id BIGSERIAL PRIMARY KEY,
    company_id BIGINT NOT NULL,
    tariff_plan_id BIGINT NOT NULL REFERENCES tariff_plan(id),
    min_utilization_percent NUMERIC(5,2),
    min_active_sessions INTEGER,
    multiplier NUMERIC(8,4) NOT NULL,
    enabled BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE INDEX IF NOT EXISTS idx_surge_rule_plan_company ON surge_pricing_rule(tariff_plan_id, company_id, enabled);

CREATE TABLE IF NOT EXISTS pricing_campaign (
    id BIGSERIAL PRIMARY KEY,
    company_id BIGINT NOT NULL,
    name VARCHAR(100) NOT NULL,
    site_id BIGINT,
    location_id BIGINT,
    customer_id BIGINT,
    percent_discount NUMERIC(5,2),
    flat_discount_per_kwh NUMERIC(12,4),
    starts_at TIMESTAMP NOT NULL,
    ends_at TIMESTAMP,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    priority INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT ck_campaign_discount CHECK (percent_discount IS NOT NULL OR flat_discount_per_kwh IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS idx_pricing_campaign_company ON pricing_campaign(company_id, active, starts_at);
