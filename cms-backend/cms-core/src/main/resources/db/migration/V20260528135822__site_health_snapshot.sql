CREATE TABLE site_health_snapshot (
                                      id BIGSERIAL PRIMARY KEY,
                                      company_id BIGINT NOT NULL,
                                      site_id BIGINT NOT NULL,

                                      health_score DOUBLE PRECISION NOT NULL,
                                      uptime_percentage DOUBLE PRECISION,
                                      occupancy_percentage DOUBLE PRECISION,

                                      available_chargers BIGINT,
                                      occupied_chargers BIGINT,
                                      faulted_chargers BIGINT,
                                      offline_chargers BIGINT,

                                      snapshot_time TIMESTAMP NOT NULL
);

CREATE INDEX idx_site_health_company
    ON site_health_snapshot(company_id);

CREATE INDEX idx_site_health_site
    ON site_health_snapshot(site_id);

CREATE INDEX idx_site_health_timestamp
    ON site_health_snapshot(snapshot_time);