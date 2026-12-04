CREATE TABLE IF NOT EXISTS tariff_plan (
    id BIGSERIAL PRIMARY KEY,
    company_id BIGINT NOT NULL,
    name VARCHAR(100) NOT NULL,
    base_rate_per_kwh NUMERIC(12,4) NOT NULL,
    currency VARCHAR(3) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    effective_from TIMESTAMP NOT NULL,
    effective_to TIMESTAMP,
    version INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_tariff_plan_company_active ON tariff_plan(company_id, active, effective_from);

CREATE TABLE IF NOT EXISTS tariff_plan_assignment (
    id BIGSERIAL PRIMARY KEY,
    company_id BIGINT NOT NULL,
    tariff_plan_id BIGINT NOT NULL REFERENCES tariff_plan(id),
    scope VARCHAR(20) NOT NULL,
    scope_id BIGINT,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    effective_from TIMESTAMP NOT NULL,
    effective_to TIMESTAMP,
    priority INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT ck_tariff_plan_assignment_scope CHECK (scope IN ('GLOBAL', 'LOCATION', 'SITE'))
);
CREATE INDEX IF NOT EXISTS idx_tariff_assignment_lookup ON tariff_plan_assignment(company_id, scope, scope_id, active, effective_from);

CREATE TABLE IF NOT EXISTS tariff_time_slot (
    id BIGSERIAL PRIMARY KEY,
    tariff_plan_id BIGINT NOT NULL REFERENCES tariff_plan(id),
    day_type VARCHAR(20) NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    rate_per_kwh NUMERIC(12,4) NOT NULL,
    priority INTEGER NOT NULL DEFAULT 0,
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT ck_tariff_time_slot_day_type CHECK (day_type IN ('ALL', 'WEEKDAY', 'WEEKEND'))
);
CREATE INDEX IF NOT EXISTS idx_tariff_time_slot_plan ON tariff_time_slot(tariff_plan_id, enabled, priority);

CREATE TABLE IF NOT EXISTS pricing_snapshot (
    id BIGSERIAL PRIMARY KEY,
    company_id BIGINT NOT NULL,
    transaction_id INTEGER NOT NULL,
    site_id BIGINT,
    location_id BIGINT,
    tariff_plan_id BIGINT,
    tariff_plan_version INTEGER,
    time_slot_id BIGINT,
    final_rate_per_kwh NUMERIC(12,4) NOT NULL,
    currency VARCHAR(3) NOT NULL,
    pricing_source VARCHAR(30) NOT NULL,
    frozen_at TIMESTAMP NOT NULL,
    calculation_version INTEGER NOT NULL,
    CONSTRAINT uk_pricing_snapshot_transaction UNIQUE (transaction_id)
);
ALTER TABLE site ADD COLUMN IF NOT EXISTS location_id BIGINT;
ALTER TABLE charging_transaction ADD COLUMN IF NOT EXISTS pricing_snapshot_id BIGINT;
ALTER TABLE charging_transaction ADD COLUMN IF NOT EXISTS frozen_rate_per_kwh NUMERIC(12,4);
ALTER TABLE charging_transaction ADD COLUMN IF NOT EXISTS pricing_currency VARCHAR(3);
