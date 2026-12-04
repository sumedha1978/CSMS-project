-- V11__add_completed_to_transaction_state_check.sql

DO $$
BEGIN
    -- Check if table exists before altering
    IF to_regclass('public.charging_transaction') IS NOT NULL THEN
        -- Drop existing constraint if it exists
        IF EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_name = 'charging_transaction_state_check' 
                   AND table_name = 'charging_transaction') THEN
            ALTER TABLE charging_transaction DROP CONSTRAINT charging_transaction_state_check;
        END IF;

        -- Add updated constraint with COMPLETED state
        ALTER TABLE charging_transaction ADD CONSTRAINT charging_transaction_state_check 
        CHECK (state::text = ANY (ARRAY['CREATED'::text, 'ACTIVE'::text, 'STOPPED'::text, 'COMPLETED'::text, 'BILLED'::text]));
    END IF;
END $$;
