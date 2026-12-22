-- clinics.currency — ISO 4217 code of the clinic's own prices. Unrelated to
-- platform subscriptions, which are always SAR. Defaults to ILS, the symbol
-- the UI showed before. Supported codes: src/lib/currency.ts.

ALTER TABLE public.clinics
  ADD COLUMN IF NOT EXISTS currency TEXT NOT NULL DEFAULT 'ILS'
  CHECK (currency ~ '^[A-Z]{3}$');

-- UPDATE on clinics is granted per column (20260101000015). The contact
-- columns were added in 20260721000002 without a grant, and the manager's
-- settings form writes them in the same statement as currency.
GRANT UPDATE (currency, country, instagram_url, facebook_url)
  ON public.clinics TO authenticated;

-- Expose currency to the bot: same view as 20260721000002, one column appended.
create or replace view clinics_config as
select
  c.id               as clinic_id,
  c.clinic_key,
  c.name             as clinic_name,
  c.doctor_name,
  c.address,
  c.status           as clinic_status,
  ch.wa_phone_id,
  ch.wa_access_token,
  ch.wa_verify_token,
  db.db_type,
  db.sb_project_url,
  db.sb_service_key,
  db.mssql_host,
  db.mssql_port,
  db.mssql_database,
  db.mssql_schema,
  db.mssql_username,
  db.mssql_password,
  db.mssql_table_appointments,
  db.mssql_table_patients,
  db.mssql_table_reviews,
  db.gs_spreadsheet_id,
  db.gs_oauth_token,
  a.reminder_enabled,
  a.reminder_hours_before,
  a.reminder_message_ar,
  a.rating_enabled,
  a.rating_delay_hours,
  a.rating_message_ar,
  a.working_hours_start,
  a.working_hours_end,
  tg.tg_bot_token,
  tg.is_enabled      as tg_enabled,
  c.specialty,
  c.city,
  c.phone            as clinic_phone,
  c.ai_info_text,
  c.ai_persona_gender,
  ch.wa_provider,
  ch.twilio_account_sid,
  ch.twilio_auth_token,
  ch.twilio_whatsapp_from,
  a.deposit_enabled,
  a.deposit_amount,
  (
    select coalesce(jsonb_agg(jsonb_build_object(
      'name_ar', pm.name_ar, 'name_en', pm.name_en, 'type', pm.type,
      'account_ref', pm.account_ref, 'instructions', pm.instructions
    ) order by pm.sort_order, pm.created_at)
      filter (where pm.is_enabled and pm.show_in_bot), '[]'::jsonb)
    from clinic_payment_methods pm where pm.clinic_id = c.id
  ) as payment_methods,
  c.country,
  c.instagram_url,
  c.facebook_url,
  c.currency
from clinics c
left join clinic_channels ch on ch.clinic_id = c.id and ch.channel = 'whatsapp'
left join clinic_channels tg on tg.clinic_id = c.id and tg.channel = 'telegram'
left join clinic_db_config db on db.clinic_id = c.id
left join clinic_automation a on a.clinic_id = c.id
where c.status in ('trial', 'active');

alter view public.clinics_config set (security_invoker = true);
revoke all on public.clinics_config from anon, authenticated;
