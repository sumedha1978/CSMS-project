-- V20260623120000__fix_reservation_unique_constraint.sql

DO $$
BEGIN
    IF to_regclass('public.reservations') IS NOT NULL THEN
        IF EXISTS (
            SELECT 1 FROM information_schema.table_constraints
            WHERE constraint_name = 'reservations_reservation_id_key'
            AND table_name = 'reservations'
        ) THEN
            ALTER TABLE reservations DROP CONSTRAINT reservations_reservation_id_key;
        END IF;

        IF NOT EXISTS (
            SELECT 1 FROM information_schema.table_constraints
            WHERE constraint_name = 'uk_reservation_company_id_ocpp_id'
            AND table_name = 'reservations'
        ) THEN
            ALTER TABLE reservations ADD CONSTRAINT uk_reservation_company_id_ocpp_id UNIQUE (company_id, reservation_id);
        END IF;
    END IF;
END $$;
