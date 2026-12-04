CREATE SEQUENCE IF NOT EXISTS reservation_ocpp_id_seq;

DO $$
BEGIN
    IF to_regclass('public.reservations') IS NOT NULL THEN
        PERFORM setval(
            'reservation_ocpp_id_seq',
            COALESCE((SELECT MAX(reservation_id) FROM reservations), 0) + 1,
            false
        );
    END IF;
END $$;
