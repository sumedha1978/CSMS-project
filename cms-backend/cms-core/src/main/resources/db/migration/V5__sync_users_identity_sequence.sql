-- Keep the users identity sequence ahead of existing rows.
-- This protects databases restored from dumps or manually seeded with explicit user_id values.
DO $$
BEGIN
    IF to_regclass('public.users') IS NOT NULL THEN
        PERFORM setval(
            pg_get_serial_sequence('users', 'user_id'),
            COALESCE((SELECT MAX(user_id) FROM users), 0) + 1,
            false
        );
    END IF;
END $$;
