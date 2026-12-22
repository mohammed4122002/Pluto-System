"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { requireClinicRole } from "@/lib/auth/require-clinic-role";
import { assembleAiInfo, normalizeAiInfo, type AiInfoForm } from "@/lib/ai-info";
import { isCurrency } from "@/lib/currency";

export async function updateClinicInfo(clinicId: string, formData: FormData) {
  await requireClinicRole(clinicId, ["manager"]);
  const supabase = await createClient();

  // .select() so an RLS-filtered update (0 rows) surfaces as an error instead
  // of a silent no-op success.
  const gender = String(formData.get("ai_persona_gender") ?? "female");

  const name = String(formData.get("name") ?? "").trim();
  const doctorName = String(formData.get("doctor_name") ?? "").trim();

  // Absent when the clinics.currency column doesn't exist yet (the form hides
  // the field). On a change, the saved AI text is rebuilt so the bot doesn't
  // keep quoting prices in the old currency.
  const currency = formData.get("currency");
  let currencyPatch: { currency?: string; ai_info_text?: string } = {};
  if (currency !== null) {
    if (!isCurrency(currency)) throw new Error("عملة غير مدعومة");
    const { data: current, error: readError } = await supabase
      .from("clinics")
      .select("currency, ai_info_form, ai_info_text")
      .eq("id", clinicId)
      .single();
    if (readError) throw new Error(readError.message);
    if (current.currency !== currency) {
      const form = current.ai_info_text ? normalizeAiInfo(current.ai_info_form) : null;
      currencyPatch = {
        currency,
        ...(form ? { ai_info_text: assembleAiInfo(name, doctorName, form, currency) } : {}),
      };
    }
  }

  const cleanUrl = (v: FormDataEntryValue | null) => {
    const s = String(v ?? "").trim();
    if (!s) return null;
    return /^https?:\/\//i.test(s) ? s : `https://${s}`;
  };

  const { data, error } = await supabase
    .from("clinics")
    .update({
      name,
      doctor_name: doctorName,
      ...currencyPatch,
      specialty: String(formData.get("specialty") ?? "").trim() || null,
      city: String(formData.get("city") ?? "").trim() || null,
      country: String(formData.get("country") ?? "").trim() || null,
      address: String(formData.get("address") ?? "").trim() || null,
      phone: String(formData.get("phone") ?? "").trim() || null,
      instagram_url: cleanUrl(formData.get("instagram_url")),
      facebook_url: cleanUrl(formData.get("facebook_url")),
      ai_persona_gender: gender === "male" ? "male" : "female",
    })
    .eq("id", clinicId)
    .select("id");

  if (error) throw new Error(error.message);
  if (!data?.length) throw new Error("تعذّر الحفظ — لا تملك صلاحية تعديل هذه العيادة");

  revalidatePath(`/clinic/${clinicId}/settings`);
  revalidatePath(`/clinic/${clinicId}`);
}

// Saves the structured AI-info form and the assembled AI-readable text the
// agent reads. Assembly happens server-side so it can't be tampered with and
// stays consistent with the stored form.
export async function saveAiInfo(clinicId: string, form: AiInfoForm) {
  await requireClinicRole(clinicId, ["manager"]);
  const supabase = await createClient();

  const { data: clinic } = await supabase
    .from("clinics")
    .select("*") // not by name: currency may not exist before its migration runs
    .eq("id", clinicId)
    .single();

  const text = assembleAiInfo(clinic?.name ?? "", clinic?.doctor_name ?? "", form, clinic?.currency);

  const { data, error } = await supabase
    .from("clinics")
    .update({ ai_info_form: form, ai_info_text: text })
    .eq("id", clinicId)
    .select("id");

  if (error) throw new Error(error.message);
  if (!data?.length) throw new Error("تعذّر الحفظ — لا تملك صلاحية تعديل هذه العيادة");

  revalidatePath(`/clinic/${clinicId}/settings`);
}

export async function updateAutomation(clinicId: string, formData: FormData) {
  await requireClinicRole(clinicId, ["manager"]);
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("clinic_automation")
    .update({
      reminder_hours_before: Number(formData.get("reminder_hours_before")),
      reminder_message_ar: String(formData.get("reminder_message_ar") ?? ""),
      rating_enabled: formData.get("rating_enabled") === "on",
      rating_delay_hours: Number(formData.get("rating_delay_hours")),
      rating_message_ar: String(formData.get("rating_message_ar") ?? ""),
      working_hours_start: String(formData.get("working_hours_start") ?? "08:00"),
      working_hours_end: String(formData.get("working_hours_end") ?? "20:00"),
      deposit_enabled: formData.get("deposit_enabled") === "on",
      deposit_amount: Number(formData.get("deposit_amount") ?? 0) || 0,
    })
    .eq("clinic_id", clinicId)
    .select("id");

  if (error) throw new Error(error.message);
  if (!data?.length) throw new Error("تعذّر الحفظ — لا تملك صلاحية تعديل هذه العيادة");

  revalidatePath(`/clinic/${clinicId}/settings`);
}
