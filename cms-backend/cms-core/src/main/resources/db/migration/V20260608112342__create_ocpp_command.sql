CREATE TABLE ocpp_command
(
    id BIGSERIAL PRIMARY KEY,

    company_id BIGINT,

    site_id BIGINT,

    uid VARCHAR(255) NOT NULL UNIQUE,

    charger_id VARCHAR(100) NOT NULL,

    connector_id INTEGER,

    command_type VARCHAR(100) NOT NULL,

    requested_by BIGINT,

    request_payload TEXT,

    response_payload TEXT,

    status VARCHAR(50) NOT NULL,

    error_message TEXT,

    created_at TIMESTAMP NOT NULL,

    sent_at TIMESTAMP,

    completed_at TIMESTAMP
);

CREATE INDEX idx_ocpp_command_charger
    ON ocpp_command(charger_id);

CREATE INDEX idx_ocpp_command_status
    ON ocpp_command(status);

CREATE INDEX idx_ocpp_command_created_at
    ON ocpp_command(created_at);

CREATE INDEX idx_ocpp_command_site
    ON ocpp_command(site_id);

CREATE INDEX idx_ocpp_command_company
    ON ocpp_command(company_id);