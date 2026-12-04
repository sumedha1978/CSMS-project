CREATE TABLE IF NOT EXISTS vehicles (
    id BIGSERIAL PRIMARY KEY,
    market VARCHAR(100),
    vehicle_type VARCHAR(100),
    brand VARCHAR(100) NOT NULL,
    model VARCHAR(255) NOT NULL,
    segment VARCHAR(100),
    ac_connector VARCHAR(100),
    dc_connector VARCHAR(100),
    native_voltage_range VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_vehicles_brand ON vehicles(brand);
CREATE INDEX idx_vehicles_model ON vehicles(model);
CREATE INDEX idx_vehicles_segment ON vehicles(segment);
