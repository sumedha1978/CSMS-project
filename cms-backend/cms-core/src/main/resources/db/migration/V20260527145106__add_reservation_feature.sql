CREATE TABLE reservations (
                              id BIGSERIAL PRIMARY KEY,
                              company_id BIGINT NOT NULL,
                              site_id BIGINT,
                              charger_id VARCHAR(100) NOT NULL,
                              connector_id INTEGER NOT NULL,
                              id_tag VARCHAR(100) NOT NULL,
                              reservation_id INTEGER NOT NULL UNIQUE,
                              transaction_id INTEGER,
                              expiry_date TIMESTAMP NOT NULL,
                              status VARCHAR(50) NOT NULL,
                              created_at TIMESTAMP NOT NULL,
                              updated_at TIMESTAMP,
                              completed_at TIMESTAMP,
                              cancelled_at TIMESTAMP,
                              cancelled_reason TEXT,
                              CONSTRAINT fk_reservation_site FOREIGN KEY (site_id) REFERENCES sites(id)
);

CREATE INDEX idx_reservation_company ON reservations(company_id);
CREATE INDEX idx_reservation_charger_connector ON reservations(charger_id, connector_id);
CREATE INDEX idx_reservation_id_tag ON reservations(id_tag);
CREATE INDEX idx_reservation_status ON reservations(status);
CREATE INDEX idx_reservation_expiry ON reservations(expiry_date);
CREATE INDEX idx_reservation_ocpp_id ON reservations(reservation_id);
