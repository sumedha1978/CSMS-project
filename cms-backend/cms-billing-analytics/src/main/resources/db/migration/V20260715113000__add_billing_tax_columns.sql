ALTER TABLE billing_records
    ADD COLUMN IF NOT EXISTS subtotal_amount NUMERIC(12,2),
    ADD COLUMN IF NOT EXISTS tax_amount NUMERIC(12,2);
