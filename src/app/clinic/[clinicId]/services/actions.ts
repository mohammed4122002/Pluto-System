"use server";

import { revalidatePath } from "next/cache";

import { getAdminSupabase } from "@/lib/supabase/admin";
import { requireClinicRole } from "@/lib/auth/require-clinic-role";
import {
  createService,
  updateService,
  deleteService,
  getServices,
  type ServiceInput,
} from "@/lib/clinic-services";
import { SPECIALTY_TEMPLATES, sameServiceName } from "@/lib/specialty-templates";
import type { ClinicDbConfig } from "@/types";

// Managers write to the clinic's OWN DB; clinic_db_config (with the service
// key needed to reach that DB) is owner-project data, so load it with the
// admin client after gating on the manager role.
async function loadDbConfig(clinicId: string): Promise<ClinicDbConfig> {
  const { data } = await getAdminSupabase()
    .from("clinic_db_config")
    .select("*")
    .eq("clinic_id", clinicId)
    .single();
  if (!data) throw new Error("لم يتم إعداد قاعدة بيانات لهذه العيادة");
  return data as ClinicDbConfig;
}

function parseServiceInput(form: {
  name: string;
  description: string;
  duration_minutes: number;
  price: string;
  active: boolean;
  employee_ids: string[];
}): ServiceInput {
  const name = form.name.trim();
  if (!name) throw new Error("اسم الخدمة مطلوب");
  const priceStr = form.price.trim();
  return {
    name,
    description: form.description.trim() || null,
    duration_minutes: Number(form.duration_minutes) || 30,
    price: priceStr ? Number(priceStr) : null,
    active: form.active,
    employee_ids: form.employee_ids.filter(Boolean),
  };
}

// Server actions return a result object instead of throwing: Next.js redacts
// thrown server-action error messages in production (replacing them with a
// generic "error occurred in the Server Components render" digest), which
// would hide our clear Arabic messages. Returning the error as data keeps it
// intact for the client toast.
export type ActionResult = { ok: true } | { ok: false; error: string };

function fail(e: unknown): ActionResult {
  return { ok: false, error: e instanceof Error ? e.message : "حدث خطأ غير متوقع" };
}

export async function saveService(
  clinicId: string,
  payload: {
    id?: string;
    name: string;
    description: string;
    duration_minutes: number;
    price: string;
    active: boolean;
    employee_ids: string[];
  }
): Promise<ActionResult> {
  await requireClinicRole(clinicId, ["manager"]);
  try {
    const dbConfig = await loadDbConfig(clinicId);
    const input = parseServiceInput(payload);
    if (payload.id) {
      await updateService(dbConfig, payload.id, input);
    } else {
      await createService(dbConfig, input);
    }
    revalidatePath(`/clinic/${clinicId}/services`);
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function removeService(clinicId: string, id: string): Promise<ActionResult> {
  await requireClinicRole(clinicId, ["manager"]);
  try {
    const dbConfig = await loadDbConfig(clinicId);
    await deleteService(dbConfig, id);
    revalidatePath(`/clinic/${clinicId}/services`);
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

// Adds the selected services of a specialty template. Content comes from the
// server-side template, and the current list is re-read first so a retry after
// a partial failure doesn't create duplicates.
export async function addTemplateServices(
  clinicId: string,
  templateId: string,
  names: string[]
): Promise<ActionResult> {
  await requireClinicRole(clinicId, ["manager"]);
  let added = 0;
  try {
    const template = SPECIALTY_TEMPLATES.find((t) => t.id === templateId);
    if (!template) throw new Error("القالب غير موجود");

    const dbConfig = await loadDbConfig(clinicId);
    const existing = await getServices(dbConfig);
    if (existing === null) throw new Error("تعذّر تحميل الخدمات الحالية — أعد المحاولة");

    const toAdd = template.services.filter(
      (t) => names.includes(t.name) && !existing.some((s) => sameServiceName(s.name, t.name))
    );
    for (const t of toAdd) {
      await createService(dbConfig, {
        name: t.name,
        description: null,
        duration_minutes: t.duration_minutes,
        price: null,
        active: true,
        employee_ids: [],
      });
      added++;
    }
    return { ok: true };
  } catch (e) {
    const result = fail(e);
    if (!result.ok && added > 0) {
      return { ok: false, error: `أُضيفت ${added} خدمات ثم توقفت العملية: ${result.error}` };
    }
    return result;
  } finally {
    if (added > 0) revalidatePath(`/clinic/${clinicId}/services`);
  }
}
