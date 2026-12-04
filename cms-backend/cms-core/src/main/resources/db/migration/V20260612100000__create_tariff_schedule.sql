CREATE TABLE IF NOT EXISTS tariff_schedule (
    id BIGSERIAL PRIMARY KEY,
    company_id BIGINT NOT NULL,
    site_id BIGINT NOT NULL,
    schedule_name VARCHAR(255),
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    rate_per_kwh NUMERIC(12, 4),
    max_charging_power_kw NUMERIC(10, 2),
    priority INTEGER,
    enabled BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tariff_sch_site ON tariff_schedule(site_id);
CREATE INDEX IF NOT EXISTS idx_tariff_sch_company ON tariff_schedule(company_id);
