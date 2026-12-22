import type { AiInfoForm } from "@/lib/ai-info";

// Starter content per medical specialty, so onboarding any kind of clinic
// starts from relevant services instead of a blank (or wrong-specialty) form.
//
// Rules for editing these:
// - No prices and no doctor names: the AI receptionist quotes this text to
//   real patients, so anything clinic-specific must be typed by the clinic.
// - Instructions stay administrative (what to bring, when to arrive), never
//   medical advice such as fasting or medication changes.
// - `clinics.specialty` stores the label (or free text), not the id. Renaming
//   a label is safe as long as `keywords` still match the old one.

export interface TemplateService {
  name: string;
  duration_minutes: number;
  instructions?: string;
}

export interface SpecialtyTemplate {
  id: string;
  label: string;
  keywords: string[]; // normalized word prefixes, see findSpecialtyTemplate
  services: TemplateService[];
}

const BRING_REPORTS = "يُرجى إحضار التقارير والفحوصات السابقة إن وُجدت.";
const BRING_XRAYS = "يُرجى إحضار صور الأشعة السابقة إن وُجدت.";

// Order matters for free-text matching: the narrower specialty comes first
// ("أسنان أطفال" is dental, "نفسية أطفال" is psychiatry), general last.
export const SPECIALTY_TEMPLATES: SpecialtyTemplate[] = [
  {
    id: "dental",
    label: "طب الأسنان",
    keywords: ["اسنان"],
    services: [
      { name: "كشف واستشارة أسنان", duration_minutes: 30, instructions: BRING_XRAYS },
      { name: "تنظيف وتلميع الأسنان", duration_minutes: 45 },
      { name: "حشوة تجميلية", duration_minutes: 45 },
      { name: "علاج عصب", duration_minutes: 60, instructions: BRING_XRAYS },
      { name: "خلع سن", duration_minutes: 30, instructions: BRING_XRAYS },
      { name: "تركيب تاج أو جسر", duration_minutes: 60 },
      { name: "تبييض الأسنان", duration_minutes: 60 },
      { name: "متابعة تقويم", duration_minutes: 30 },
    ],
  },
  {
    id: "dermatology",
    label: "الجلدية والتجميل",
    keywords: ["جلدي", "تجميل", "بشره", "ليزر"],
    services: [
      { name: "كشف جلدية", duration_minutes: 20, instructions: BRING_REPORTS },
      { name: "استشارة تجميل", duration_minutes: 30 },
      { name: "تنظيف بشرة عميق", duration_minutes: 45, instructions: "يُفضّل الحضور بدون مكياج." },
      { name: "تقشير كيميائي", duration_minutes: 45, instructions: "يُفضّل الحضور بدون مكياج." },
      { name: "ليزر إزالة الشعر", duration_minutes: 45 },
      { name: "بوتوكس", duration_minutes: 30 },
      { name: "فيلر", duration_minutes: 45 },
      { name: "علاج حب الشباب وآثاره", duration_minutes: 30 },
    ],
  },
  {
    id: "psychiatry",
    label: "الطب النفسي",
    keywords: ["نفسي"],
    services: [
      { name: "جلسة تقييم أولى", duration_minutes: 60, instructions: BRING_REPORTS },
      { name: "جلسة متابعة", duration_minutes: 30 },
      { name: "جلسة علاج نفسي فردية", duration_minutes: 50 },
      { name: "إرشاد زوجي أو أسري", duration_minutes: 60 },
    ],
  },
  {
    id: "obgyn",
    label: "النساء والولادة",
    keywords: ["نساء", "نسائي", "ولاده", "توليد"],
    services: [
      { name: "كشف نساء وولادة", duration_minutes: 30, instructions: BRING_REPORTS },
      { name: "متابعة حمل", duration_minutes: 30, instructions: "يُرجى إحضار ملف متابعة الحمل." },
      { name: "تصوير بالموجات فوق الصوتية (سونار)", duration_minutes: 30 },
      { name: "استشارة تأخر الإنجاب", duration_minutes: 45, instructions: BRING_REPORTS },
      { name: "متابعة ما بعد الولادة", duration_minutes: 30 },
    ],
  },
  {
    id: "orthopedics",
    label: "العظام والمفاصل",
    keywords: ["عظام", "مفاصل"],
    services: [
      { name: "كشف عظام", duration_minutes: 30, instructions: BRING_XRAYS },
      { name: "متابعة كسور", duration_minutes: 20, instructions: BRING_XRAYS },
      { name: "تركيب أو إزالة جبيرة", duration_minutes: 30 },
      { name: "حقن مفاصل", duration_minutes: 30, instructions: BRING_REPORTS },
      { name: "استشارة إصابات رياضية", duration_minutes: 30, instructions: BRING_XRAYS },
    ],
  },
  {
    id: "physiotherapy",
    label: "العلاج الطبيعي",
    keywords: ["طبيعي", "تاهيل"],
    services: [
      { name: "تقييم أولي", duration_minutes: 45, instructions: BRING_REPORTS },
      { name: "جلسة علاج طبيعي", duration_minutes: 45, instructions: "يُفضّل ارتداء ملابس مريحة." },
      { name: "تأهيل ما بعد العمليات", duration_minutes: 60, instructions: BRING_REPORTS },
      { name: "تأهيل إصابات رياضية", duration_minutes: 45, instructions: "يُفضّل ارتداء ملابس مريحة." },
    ],
  },
  {
    id: "ophthalmology",
    label: "طب العيون",
    keywords: ["عيون", "بصريات"],
    services: [
      {
        name: "فحص نظر",
        duration_minutes: 20,
        instructions: "يُرجى إحضار النظارة أو العدسات الحالية إن وُجدت.",
      },
      { name: "كشف عيون", duration_minutes: 30, instructions: BRING_REPORTS },
      { name: "فحص قاع العين", duration_minutes: 45, instructions: "يُفضّل الحضور مع مرافق." },
      { name: "قياس ضغط العين", duration_minutes: 15 },
      { name: "استشارة تصحيح النظر", duration_minutes: 45, instructions: BRING_REPORTS },
    ],
  },
  {
    id: "ent",
    label: "الأنف والأذن والحنجرة",
    keywords: ["انف", "اذن", "حنجره"],
    services: [
      { name: "كشف أنف وأذن وحنجرة", duration_minutes: 20, instructions: BRING_REPORTS },
      { name: "تنظيف الأذن", duration_minutes: 20 },
      { name: "تخطيط سمع", duration_minutes: 30 },
      { name: "تنظير أنف", duration_minutes: 30, instructions: BRING_REPORTS },
    ],
  },
  {
    id: "cardiology",
    label: "القلب والشرايين",
    keywords: ["قلب", "شرايين"],
    services: [
      { name: "كشف قلب", duration_minutes: 30, instructions: BRING_REPORTS },
      { name: "تخطيط قلب (ECG)", duration_minutes: 20 },
      { name: "تصوير القلب بالموجات فوق الصوتية (إيكو)", duration_minutes: 45 },
      { name: "متابعة ضغط الدم", duration_minutes: 20, instructions: BRING_REPORTS },
    ],
  },
  {
    id: "nutrition",
    label: "التغذية والحمية",
    keywords: ["تغذيه", "حميه"],
    services: [
      { name: "استشارة تغذية أولى", duration_minutes: 45, instructions: BRING_REPORTS },
      { name: "متابعة خطة غذائية", duration_minutes: 20 },
      { name: "تحليل مكونات الجسم", duration_minutes: 20 },
    ],
  },
  {
    id: "pediatrics",
    label: "طب الأطفال",
    keywords: ["اطفال"],
    services: [
      { name: "كشف أطفال", duration_minutes: 20, instructions: BRING_REPORTS },
      { name: "متابعة نمو وتطور", duration_minutes: 30, instructions: "يُرجى إحضار دفتر صحة الطفل." },
      { name: "تطعيم", duration_minutes: 15, instructions: "يُرجى إحضار دفتر التطعيمات." },
      { name: "فحص حديثي الولادة", duration_minutes: 30, instructions: "يُرجى إحضار تقرير الولادة." },
    ],
  },
  {
    id: "general",
    label: "الطب العام",
    keywords: ["عام", "عامه", "اسره", "باطني", "باطنه"],
    services: [
      { name: "كشف عام", duration_minutes: 20, instructions: BRING_REPORTS },
      { name: "مراجعة", duration_minutes: 15 },
      { name: "فحص دوري شامل", duration_minutes: 45, instructions: BRING_REPORTS },
      { name: "متابعة أمراض مزمنة", duration_minutes: 30, instructions: BRING_REPORTS },
      { name: "تقرير طبي", duration_minutes: 15, instructions: "يُرجى إحضار الهوية." },
    ],
  },
];

function normalize(text: string) {
  return text
    .replace(/[\u064B-\u0652\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/\s+/g, " ")
    .trim();
}

// Resolves a clinic's stored specialty (a template label, or free text typed
// before templates existed) to a template. Matches on word prefixes rather
// than substrings so "تنفسية" (chest) doesn't match "نفسي" (psychiatry).
export function findSpecialtyTemplate(
  specialty: string | null | undefined
): SpecialtyTemplate | null {
  const text = normalize(specialty ?? "");
  if (!text) return null;

  const exact = SPECIALTY_TEMPLATES.find((t) => normalize(t.label) === text);
  if (exact) return exact;

  const words = text
    .split(/[^\p{L}]+/u)
    .flatMap((w) => [w, w.replace(/^و/, ""), w.replace(/^[ول]?ال/, "")]);
  return (
    SPECIALTY_TEMPLATES.find((t) =>
      t.keywords.some((k) => words.some((w) => w.startsWith(k)))
    ) ?? null
  );
}

export function sameServiceName(a: string, b: string) {
  return normalize(a) === normalize(b);
}

// Merges a template into the form without discarding anything already typed:
// adds only missing services and fills only empty policies.
export function applyTemplate(form: AiInfoForm, template: SpecialtyTemplate): AiInfoForm {
  const kept = form.services.filter((s) => Object.values(s).some((v) => v.trim()));
  const added = template.services
    .filter((t) => !kept.some((s) => sameServiceName(s.name, t.name)))
    .map((t) => ({ name: t.name, price: "", note: "", instructions: t.instructions ?? "" }));
  return {
    ...form,
    services: [...kept, ...added],
    cancel_policy: form.cancel_policy || "الرجاء الإلغاء قبل الموعد بـ 3 ساعات على الأقل.",
    late_policy: form.late_policy || "التأخر أكثر من 15 دقيقة قد يؤجّل الموعد حسب الجدول.",
  };
}
