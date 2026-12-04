-- V3__add_meter_value_unique_constraint.sql

-- Ensure the meter_value table has a unique constraint/index on (transaction_id, timestamp)
-- to support the ON CONFLICT clause used in MeterValueService.

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'meter_value') THEN
        -- Add unique index if it doesn't exist
        -- Note: If this is a hypertable, this will work as long as 'timestamp' is the partition column.
        IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE tablename = 'meter_value' AND indexname = 'uniq_mv_tx_time') THEN
            CREATE UNIQUE INDEX uniq_mv_tx_time ON meter_value (transaction_id, timestamp);
        END IF;
    END IF;
END $$;
