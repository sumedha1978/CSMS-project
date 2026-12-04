-- V20260624120000__update_rfid_tag_customer_relation.sql

DO $$
BEGIN
    -- Only do this if rfid_tag table exists!
    IF to_regclass('public.rfid_tag') IS NOT NULL THEN
        -- 1. Drop foreign key constraint on user_user_id if exists
        IF EXISTS (
            SELECT 1 FROM information_schema.table_constraints 
            WHERE constraint_name = 'fk76ao7pgi0m8m9bq3jpdmkfb49'
        ) THEN
            ALTER TABLE rfid_tag DROP CONSTRAINT fk76ao7pgi0m8m9bq3jpdmkfb49;
        END IF;

        -- 2. Drop user_user_id column if exists
        IF EXISTS (
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'rfid_tag' AND column_name = 'user_user_id'
        ) THEN
            ALTER TABLE rfid_tag DROP COLUMN user_user_id;
        END IF;

        -- 3. Add customer_id column if not exists
        IF NOT EXISTS (
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'rfid_tag' AND column_name = 'customer_id'
        ) THEN
            ALTER TABLE rfid_tag ADD COLUMN customer_id BIGINT;
        END IF;

        -- 4. Backfill existing rfid_tags to point to first customer (id=1)
        UPDATE rfid_tag SET customer_id = 1 WHERE customer_id IS NULL;

        -- 5. Alter column to NOT NULL
        ALTER TABLE rfid_tag ALTER COLUMN customer_id SET NOT NULL;

        -- 6. Add foreign key referencing customers(id)
        IF to_regclass('public.customers') IS NOT NULL AND NOT EXISTS (
            SELECT 1 FROM information_schema.table_constraints 
            WHERE constraint_name = 'fk_rfid_tag_customer'
        ) THEN
            ALTER TABLE rfid_tag ADD CONSTRAINT fk_rfid_tag_customer FOREIGN KEY (customer_id) REFERENCES customers(id);
        END IF;
    END IF;
END $$;
