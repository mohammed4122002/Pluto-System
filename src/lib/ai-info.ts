import { withCurrency } from "@/lib/currency";

// Structured "AI receptionist info" builder. The manager fills organized
// fields in a modal; this assembles them into the plain, readable Arabic
// string the AI agent actually reads (clinics.ai_info_text). The structured
// form itself is persisted separately (clinics.ai_info_form) so it can be
// reopened and edited.

export interface AiInfoService {
  name: string;
  price: string;
  note: string;
  instructions: string; // per-service patient instructions
}

// One practitioner the clinic offers. When the clinic has more than the
// owner doctor, the AI receptionist presents this roster ("here are our
// doctors, what each does, and their times — which suits you?") and books
// with the chosen one. When `team` is empty, the AI books with the clinic's
// single owner doctor directly.
export interface AiInfoDoctor {
  name: string;
  title: string; // specialty / role, e.g. "أخصائية جلدية وتجميل"
  services: string; // what they provide, free text
  schedule: string; // their working times, free text
}

export interface AiInfoForm {
  services: AiInfoService[];
  team: AiInfoDoctor[];
  working_hours: string;
  insurance: string;
  cancel_policy: string;
  late_policy: string;
}

export const EMPTY_AI_INFO: AiInfoForm = {
  services: [{ name: "", price: "", note: "", instructions: "" }],
  team: [],
  working_hours: "",
  insurance: "",
  cancel_policy: "",
  late_policy: "",
};

// Tolerates older saved forms (missing per-service instructions).
export function normalizeAiInfo(raw: unknown): AiInfoForm | null {
  if (!raw || typeof raw !== "object") return null;
  const f = raw as Partial<AiInfoForm>;
  if (!Array.isArray(f.services)) return null;
  return {
    services: f.services.map((s) => ({
      name: s?.name ?? "",
      price: s?.price ?? "",
      note: s?.note ?? "",
      instructions: s?.instructions ?? "",
    })),
    team: Array.isArray(f.team)
      ? f.team.map((d) => ({
          name: d?.name ?? "",
          title: d?.title ?? "",
          services: d?.services ?? "",
          schedule: d?.schedule ?? "",
        }))
      : [],
    working_hours: f.working_hours ?? "",
    insurance: f.insurance ?? "",
    cancel_policy: f.cancel_policy ?? "",
    late_policy: f.late_policy ?? "",
  };
}

export function assembleAiInfo(
  clinicName: string,
  doctor: string,
  f: AiInfoForm,
  currency?: string | null
): string {
  const lines: string[] = [];
  lines.push(`عيادة ${clinicName}${doctor ? " — د. " + doctor : ""}`);

  // Team / doctors. When the clinic lists a team, the AI presents these
  // practitioners and books with the one the patient picks; otherwise it
  // books with the single owner doctor above. The explicit "طريقة الحجز"
  // line tells the agent which mode it is in, deterministically.
  const team = f.team.filter((d) => d.name.trim());
  if (team.length) {
    lines.push("", "أطباء العيادة (اعرضهم على المريض ودعه يختار):");
    for (const d of team) {
      const title = d.title.trim() ? ` — ${d.title.trim()}` : "";
      lines.push(`• ${d.name.trim()}${title}`);
      if (d.services.trim()) lines.push(`   يقدّم: ${d.services.trim()}`);
      if (d.schedule.trim()) lines.push(`   مواعيده: ${d.schedule.trim()}`);
    }
    lines.push(
      "طريقة الحجز: العيادة فيها أكثر من طبيب — اعرض الأطباء وما يقدّمه كل واحد ومواعيده، واسأل المريض من يناسبه، ثم احجز معه."
    );
  } else {
    lines.push(
      "",
      `طريقة الحجز: العيادة فيها الطبيب${doctor ? " د. " + doctor : ""} فقط — احجز معه مباشرة دون الحاجة لسؤال المريض عن اختيار طبيب.`
    );
  }

  const services = f.services.filter((s) => s.name.trim());
  if (services.length) {
    lines.push("", "الخدمات والأسعار:");
    for (const s of services) {
      const price = s.price.trim() ? `: ${withCurrency(s.price, currency)}` : "";
      const note = s.note.trim() ? ` (${s.note.trim()})` : "";
      lines.push(`• ${s.name.trim()}${price}${note}`);
      if (s.instructions.trim()) {
        lines.push(`   تعليمات هذه الخدمة: ${s.instructions.trim()}`);
      }
    }
  }

  if (f.working_hours.trim()) lines.push("", "أوقات العمل:", f.working_hours.trim());
  if (f.insurance.trim()) lines.push("", "التأمين:", f.insurance.trim());

  const policy = [f.cancel_policy, f.late_policy].map((x) => x.trim()).filter(Boolean);
  if (policy.length) {
    lines.push("", "سياسة المواعيد:");
    for (const p of policy) lines.push(`• ${p}`);
  }

  return lines.join("\n");
}
