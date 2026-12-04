-- file: db/migrations/V1__timescale_init.sql

CREATE EXTENSION IF NOT EXISTS timescaledb;

---------------------------------------------------
-- 1. Create table
---------------------------------------------------
CREATE TABLE IF NOT EXISTS meter_value (
    id BIGSERIAL,
    company_id BIGINT NOT NULL,
    transaction_id INT,
    connector_id INT NOT NULL,
    charger_id TEXT NOT NULL,
    timestamp TIMESTAMPTZ NOT NULL,
    energy_wh NUMERIC(19,4),
    power_w NUMERIC(19,4),
    payload JSONB,
    -- Timescale-compatible PK
    PRIMARY KEY (charger_id, connector_id, timestamp)
);

---------------------------------------------------
-- 2. Convert to hypertable
---------------------------------------------------
SELECT create_hypertable(
               'meter_value',
               'timestamp',
               chunk_time_interval => INTERVAL '1 day',
               if_not_exists => TRUE
       );

---------------------------------------------------
-- 3. Deduplication
---------------------------------------------------
CREATE UNIQUE INDEX IF NOT EXISTS uniq_mv_tx_time
    ON meter_value (
                    company_id,
                    transaction_id,
                    timestamp
        );

---------------------------------------------------
-- 4. Query indexes
---------------------------------------------------

-- Main query index
CREATE INDEX IF NOT EXISTS idx_mv_main
    ON meter_value (
                    company_id,
                    charger_id,
                    connector_id,
                    transaction_id,
                    timestamp DESC
        );

-- Latest per charger
CREATE INDEX IF NOT EXISTS idx_mv_latest
    ON meter_value (
                    company_id,
                    charger_id,
                    timestamp DESC
        );

-- Energy lookup optimization
CREATE INDEX IF NOT EXISTS idx_mv_tx_time_desc
    ON meter_value (
                    company_id,
                    transaction_id,
                    timestamp DESC
        )
    WHERE energy_wh IS NOT NULL;

-- JSON voltage index
-- Keep only if voltage queries are frequent
CREATE INDEX IF NOT EXISTS idx_mv_voltage
    ON meter_value (
        ((payload->>'Voltage')::double precision)
    );

---------------------------------------------------
-- 5. Compression
---------------------------------------------------
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM timescaledb_information.hypertables 
        WHERE hypertable_name = 'meter_value' AND compression_enabled = true
    ) THEN
        ALTER TABLE meter_value SET (
            timescaledb.compress,
            timescaledb.compress_segmentby = 'company_id, charger_id, connector_id',
            timescaledb.compress_orderby = 'timestamp DESC'
        );
    END IF;
END $$;

---------------------------------------------------
-- 6. Compression policy
---------------------------------------------------
SELECT add_compression_policy(
               'meter_value',
               INTERVAL '7 days',
               if_not_exists => TRUE
       );

---------------------------------------------------
-- 7. Retention policy
---------------------------------------------------
SELECT add_retention_policy(
               'meter_value',
               INTERVAL '3 months',
               if_not_exists => TRUE
       );
