-- clinics.currency — ISO 4217 code of the clinic's own prices (services and
-- the AI receptionist's price list). Unrelated to platform subscriptions,
-- which are always SAR. Defaults to ILS, the symbol the UI showed before.
-- The bot gets the currency through ai_info_text, so clinics_config is
-- unchanged. Supported codes: src/lib/currency.ts.

ALTER TABLE clinics
  ADD COLUMN IF NOT EXISTS currency TEXT NOT NULL DEFAULT 'ILS'
  CHECK (currency ~ '^[A-Z]{3}$');

GRANT UPDATE (currency) ON clinics TO authenticated;
