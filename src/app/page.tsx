import Link from "next/link";
import { ArrowLeft, Check, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PLANS } from "@/lib/pricing";
import { SPECIALTY_TEMPLATES } from "@/lib/specialty-templates";
import { cn } from "@/lib/utils";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { FeaturedClinicsClient } from "@/components/home/FeaturedClinicsClient";
import { LandingMobileNav } from "@/components/home/LandingMobileNav";
import { SiteFooter } from "@/components/home/SiteFooter";
import { Logo, LogoMark } from "@/components/shared/Logo";
import type { PublicClinic } from "@/components/public/ClinicCard";

// Reads a live sample of clinics for the featured section, so render on demand
// (like /clinics) rather than prerendering — the build never needs a DB
// connection, and the homepage always reflects the current clinics.
export const dynamic = "force-dynamic";

// One appointment, start to finish. `from` is who writes in the chat.
const JOURNEY = [
  {
    when: "الأحد",
    time: "9:40 مساءً",
    title: "الحجز",
    note: "العيادة مغلقة، والمساعد الذكي يرد ويتأكد من الدوام والمواعيد المتاحة قبل أن يحجز.",
    chat: [
      { from: "patient", text: "مرحبا، في موعد بكرا العصر؟" },
      { from: "clinic", text: "أهلاً سارة، متاح 5:30 مساءً مع د. أحمد. أثبّته لك؟" },
    ],
  },
  {
    when: "الاثنين",
    time: "3:30 مساءً",
    title: "التذكير",
    note: "قبل الموعد بالمدة التي تحددها، يصل المريض تذكير ويرد بالتأكيد أو الإلغاء.",
    chat: [
      { from: "clinic", text: "نذكّرك بموعدك اليوم 5:30 مساءً مع د. أحمد." },
      { from: "patient", text: "أكيد، جاية" },
    ],
  },
  {
    when: "الاثنين",
    time: "7:00 مساءً",
    title: "التقييم",
    note: "بعد الزيارة يُسأل المريض عن رأيه، وتقرأ التقييم والتعليق في لوحتك.",
    chat: [
      { from: "clinic", text: "كيف كانت زيارتك؟ قيّمها من 1 إلى 5." },
      { from: "patient", text: "5، شكراً لكم" },
    ],
  },
] as const;

const FEATURES = [
  {
    title: "شاشة واحدة ليوم العيادة",
    description: "مواعيد اليوم، وحالة كل تذكير، والمحادثات التي تحتاج رداً من موظف.",
  },
  {
    title: "الموظف يتدخل متى أراد",
    description: "كل محادثات المساعد الذكي ظاهرة لفريقك، ويمكن لأي موظف استلامها والرد بنفسه.",
  },
  {
    title: "كل دور يرى ما يخصه",
    description: "السكرتيرة تدير المواعيد، والطبيب يرى مرضاه وتقييماته، والمدير يرى كل شيء.",
  },
  {
    title: "يبقى نظامك كما هو",
    description: "يعمل مع Google Sheets أو Supabase أو SQL Server، وتتزامن المواعيد مع لوحتك.",
  },
  {
    title: "ملخص يومي",
    description: "أداء العيادة وتنبيهات مثل ارتفاع عدم الحضور، مع اقتراحات عملية.",
  },
  {
    title: "بيانات كل عيادة معزولة",
    description: "لا يصل موظف إلى بيانات عيادة أخرى، ولا يشارك المساعد معلومات عيادة مع غيرها.",
  },
];

const INCLUDED = [
  "تذكيرات مواعيد غير محدودة",
  "تقييمات ما بعد الزيارة",
  "لوحة تحكم كاملة لفريقك",
  "ربط بقاعدة بيانات عيادتك",
  "دعم فني بالعربي",
];

const NAV = [
  { href: "#how", label: "كيف يعمل" },
  { href: "#features", label: "المميزات" },
  { href: "#pricing", label: "الأسعار" },
  { href: "/clinics", label: "دليل العيادات" },
];

function Bubble({ from, children }: { from: "patient" | "clinic"; children: React.ReactNode }) {
  return (
    <p
      className={cn(
        "w-fit max-w-[88%] rounded-xl px-3.5 py-2.5 text-[0.9375rem] leading-relaxed",
        from === "clinic"
          ? "rounded-ss-sm bg-primary text-primary-foreground"
          : "ms-auto rounded-se-sm bg-secondary text-secondary-foreground"
      )}
    >
      {children}
    </p>
  );
}

const planOrder = ["monthly", "quarterly", "annual"] as const;

type ChannelRow = {
  channel: string;
  is_enabled: boolean | null;
  wa_provider: string | null;
  twilio_whatsapp_from: string | null;
};

export default async function LandingPage() {
  const admin = getAdminSupabase();
  const { data } = await admin
    .from("clinics")
    .select(
      "id, name, doctor_name, specialty, city, country, address, phone, instagram_url, facebook_url, logo_url, status, channels:clinic_channels(channel, is_enabled, wa_provider, twilio_whatsapp_from), automation:clinic_automation(working_hours_start, working_hours_end)"
    )
    .in("status", ["trial", "active"])
    .order("name", { ascending: true });

  const clinics: PublicClinic[] = (data ?? []).map((c) => {
    const channels = (c.channels ?? []) as ChannelRow[];
    const automation = Array.isArray(c.automation) ? c.automation[0] : c.automation;
    const wa = channels.find((ch) => ch.channel === "whatsapp" && ch.is_enabled);
    const waDigits = wa?.twilio_whatsapp_from
      ? wa.twilio_whatsapp_from.replace(/\D/g, "")
      : "";
    return {
      id: c.id as string,
      name: (c.name as string) ?? "",
      doctor_name: (c.doctor_name as string) ?? "",
      specialty: (c.specialty as string | null) ?? null,
      city: (c.city as string | null) ?? null,
      country: (c.country as string | null) ?? null,
      address: (c.address as string | null) ?? null,
      phone: (c.phone as string | null) ?? null,
      instagram_url: (c.instagram_url as string | null) ?? null,
      facebook_url: (c.facebook_url as string | null) ?? null,
      logo_url: (c.logo_url as string | null) ?? null,
      whatsapp: waDigits || null,
      telegram_bot_username: null,
      working_hours_start: (automation?.working_hours_start as string | null) ?? null,
      working_hours_end: (automation?.working_hours_end as string | null) ?? null,
    };
  });

  return (
    <div className="flex min-h-dvh flex-col">
      <div className="bg-plum text-plum-foreground">
        <header className="relative z-40 mx-auto flex h-18 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-7 text-sm font-medium text-plum-muted md:flex">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="transition-colors hover:text-plum-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <Button asChild variant="coral" className="hidden md:inline-flex">
            <Link href="/login">دخول العيادات</Link>
          </Button>
          <LandingMobileNav />
        </header>

        <section className="relative mx-auto grid w-full max-w-6xl items-center gap-12 overflow-hidden px-4 pb-20 pt-10 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:pb-28 lg:pt-16">
          <div>
            <h1 className="text-balance text-[2.5rem] font-bold leading-[1.4] sm:text-6xl sm:leading-[1.35]">
              عيادتك ترد على كل مريض، حتى وهي مغلقة
            </h1>
            <p className="mt-6 max-w-lg text-pretty text-lg leading-relaxed text-plum-muted">
              مساعد ذكي على واتساب وتيليجرام يحجز المواعيد ويذكّر بها ويسأل عن الزيارة بعدها.
              وأنت تتابع كل شيء من لوحة واحدة.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button asChild size="lg" variant="coral">
                <Link href="/login">
                  ابدأ الآن
                  <ArrowLeft className="size-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="ghost"
                className="text-plum-foreground hover:bg-plum-raised hover:text-plum-foreground"
              >
                <a href="#how">شاهد رحلة موعد</a>
              </Button>
            </div>
          </div>
          <LogoMark className="mx-auto size-56 sm:size-72 lg:size-[25rem]" />
        </section>
      </div>

      <main className="flex-1">
        <section id="how" className="mx-auto w-full max-w-6xl scroll-mt-8 px-4 py-20 sm:px-6 lg:py-28">
          <h2 className="max-w-2xl text-balance text-3xl font-bold leading-snug sm:text-4xl sm:leading-snug">
            موعد واحد، من أول رسالة حتى التقييم
          </h2>
          <ol className="mt-14 grid gap-12 lg:grid-cols-3 lg:gap-0">
            {JOURNEY.map((step) => (
              <li
                key={step.title}
                className="relative border-s-2 border-border ps-6 lg:border-s-0 lg:border-t-2 lg:pe-8 lg:ps-0 lg:pt-8"
              >
                <span
                  aria-hidden
                  className="absolute -start-[9px] top-1 size-4 rounded-full border-4 border-background bg-coral lg:-top-[9px] lg:start-0"
                />
                <p className="text-sm text-muted-foreground">
                  {step.when}، {step.time}
                </p>
                <h3 className="mt-1 text-2xl font-bold">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground lg:min-h-21">{step.note}</p>
                <div className="mt-5 space-y-2 rounded-xl border border-border bg-card p-4">
                  {step.chat.map((message) => (
                    <Bubble key={message.text} from={message.from}>
                      {message.text}
                    </Bubble>
                  ))}
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section id="features" className="scroll-mt-8 border-y border-border bg-card">
          <div className="mx-auto grid w-full max-w-6xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_2fr] lg:py-28">
            <h2 className="text-balance text-3xl font-bold leading-snug sm:text-4xl sm:leading-snug lg:sticky lg:top-12 lg:self-start">
              وفريقك يبقى صاحب القرار
            </h2>
            <dl className="grid gap-x-12 gap-y-10 sm:grid-cols-2">
              {FEATURES.map((feature) => (
                <div key={feature.title}>
                  <dt className="font-display text-lg font-semibold">{feature.title}</dt>
                  <dd className="mt-2 leading-relaxed text-muted-foreground">
                    {feature.description}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6">
          <h2 className="text-balance text-3xl font-bold sm:text-4xl">جاهز لتخصصك</h2>
          <p className="mt-4 max-w-xl text-lg text-muted-foreground">
            اختر التخصص وتبدأ عيادتك بقائمة خدمات مقترحة تعدّلها كما تشاء.
          </p>
          <ul className="mt-8 flex flex-wrap gap-2.5">
            {SPECIALTY_TEMPLATES.map((t) => (
              <li
                key={t.id}
                className="rounded-lg border border-border bg-card px-4 py-2.5 font-medium"
              >
                {t.label}
              </li>
            ))}
          </ul>
        </section>

        <section id="pricing" className="mx-auto w-full max-w-6xl scroll-mt-8 px-4 pb-20 sm:px-6 lg:pb-28">
          <h2 className="text-balance text-3xl font-bold sm:text-4xl">
            باقة واحدة، والفرق في مدة الاشتراك
          </h2>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2.5">
            {INCLUDED.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <Check className="size-4 shrink-0 text-success" />
                {item}
              </li>
            ))}
          </ul>

          <div className="mt-10 grid overflow-hidden rounded-xl border border-border bg-card md:grid-cols-3">
            {planOrder.map((key) => {
              const plan = PLANS[key];
              const highlighted = "badge" in plan;
              return (
                <div
                  key={key}
                  className={cn(
                    "flex flex-col border-b border-border p-7 last:border-b-0 md:border-b-0 md:border-e md:last:border-e-0",
                    highlighted && "bg-plum text-plum-foreground"
                  )}
                >
                  <h3 className="flex items-center justify-between text-lg font-semibold">
                    {plan.label}
                    {highlighted && (
                      <span className="flex items-center gap-1.5 text-sm text-coral">
                        <Star className="size-4 fill-current" />
                        {plan.badge}
                      </span>
                    )}
                  </h3>
                  <p className="mt-6 flex items-baseline gap-2">
                    <span className="font-display text-5xl font-bold" dir="ltr">
                      {plan.pricePerMonth}
                    </span>
                    <span className={highlighted ? "text-plum-muted" : "text-muted-foreground"}>
                      ر.س / شهر
                    </span>
                  </p>
                  <p
                    className={cn(
                      "mb-8 mt-3 text-sm",
                      highlighted ? "text-plum-muted" : "text-muted-foreground"
                    )}
                  >
                    {plan.months === 1 ? (
                      "تُدفع شهرياً"
                    ) : (
                      <>
                        <span dir="ltr">{plan.totalSar}</span> ر.س تُدفع مرة واحدة
                        {plan.savingsSar > 0 && (
                          <>
                            ، وتوفّر <span dir="ltr">{plan.savingsSar}</span> ر.س
                          </>
                        )}
                      </>
                    )}
                  </p>
                  <Button asChild className="mt-auto" variant={highlighted ? "coral" : "outline"}>
                    <Link href="/login">اشترك الآن</Link>
                  </Button>
                </div>
              );
            })}
          </div>
        </section>

        {clinics.length > 0 && (
          <div className="border-t border-border">
            <FeaturedClinicsClient initialClinics={clinics} />
          </div>
        )}

        <section className="bg-coral text-plum">
          <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-8 px-4 py-16 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-balance text-3xl font-bold sm:text-4xl">التجهيز علينا</h2>
              <p className="mt-3 max-w-xl text-lg leading-relaxed">
                نضيف بيانات عيادتك ونربط رقم الواتساب وقاعدة بياناتك. لا تحتاج أي خطوة تقنية.
              </p>
            </div>
            <Button
              asChild
              size="lg"
              className="bg-plum text-plum-foreground hover:bg-plum-raised"
            >
              <Link href="/login">
                ابدأ الآن
                <ArrowLeft className="size-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
