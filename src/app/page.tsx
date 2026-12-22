import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Check, Plus, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PLANS } from "@/lib/pricing";
import { SPECIALTY_TEMPLATES } from "@/lib/specialty-templates";
import { cn } from "@/lib/utils";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { FeaturedClinicsClient } from "@/components/home/FeaturedClinicsClient";
import { LandingMobileNav } from "@/components/home/LandingMobileNav";
import { SiteFooter } from "@/components/home/SiteFooter";
import { PhoneChat } from "@/components/home/PhoneChat";
import { ProductTour } from "@/components/home/ProductTour";
import { Logo } from "@/components/shared/Logo";
import { BRAND, startHref } from "@/lib/brand";
import stepChat from "@/assets/landing/step-chat.webp";
import stepRatings from "@/assets/landing/step-ratings.webp";
import stepReminders from "@/assets/landing/step-reminders.webp";
import todayScreen from "@/assets/landing/today-d.webp";
import type { PublicClinic } from "@/components/public/ClinicCard";

// Reads a live sample of clinics for the featured section, so render on demand
// (like /clinics) rather than prerendering — the build never needs a DB
// connection, and the homepage always reflects the current clinics.
export const dynamic = "force-dynamic";

// One appointment, start to finish. Images are crops of the real dashboard
// with sample data.
const JOURNEY = [
  {
    when: "الأحد، 11:40 مساءً",
    title: "الحجز",
    note: "المريض يكتب والعيادة مغلقة. المساعد يتأكد من الدوام والمواعيد المتاحة، ثم يحجز.",
    image: stepChat,
    alt: "محادثة حجز بين مريضة والمساعد الذكي كما يراها فريق العيادة",
  },
  {
    when: "الاثنين، قبل الموعد",
    title: "التذكير",
    note: "يصل كل مريض تذكير قبل موعده بالمدة التي تحددها، وترى من وصله ومن ينتظر.",
    image: stepReminders,
    alt: "جدول مواعيد اليوم مع حالة إرسال التذكير لكل مريض",
  },
  {
    when: "الاثنين، بعد الزيارة",
    title: "التقييم",
    note: "يُسأل المريض عن زيارته من 1 إلى 5 مع تعليق إن أراد، وتتجمع النتائج أمامك.",
    image: stepRatings,
    alt: "متوسط تقييم المرضى وتطوره شهراً بشهر",
  },
];

const FAQ = [
  {
    q: "هل يقدّم المساعد نصائح طبية؟",
    a: "لا. يجيب عن المواعيد والخدمات ومعلومات العيادة فقط، وأي سؤال طبي يحوّله إلى العيادة.",
  },
  {
    q: "ماذا لو طلب مريضان الوقت نفسه؟",
    a: "قبل كل حجز يتحقق المساعد من الدوام ومن المواعيد المسجّلة. إذا كان الوقت محجوزاً يعتذر ويخبر المريض بالسبب.",
  },
  {
    q: "هل نغيّر النظام الذي نعمل عليه؟",
    a: "لا يلزم. يعمل وِدّ مع Google Sheets وSupabase وSQL Server، فتبقى مواعيدك حيث هي.",
  },
  {
    q: "من يرى محادثات المرضى؟",
    a: "فريق عيادتك فقط، كلٌّ من حسابه. لا تصل إليها عيادة أخرى، ولا تظهر في لوحة إدارة المنصة.",
  },
  {
    q: "هل يرى كل موظف كل شيء؟",
    a: "لا. السكرتيرة تدير المواعيد، والطبيب يرى مرضاه وتقييماته، والمدير يرى التقارير والإعدادات.",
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
  { href: "#tour", label: "داخل اللوحة" },
  { href: "#pricing", label: "الأسعار" },
  { href: "/clinics", label: "دليل العيادات" },
];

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

        <section className="mx-auto grid w-full max-w-6xl gap-x-16 gap-y-7 px-4 pb-14 pt-10 sm:px-6 lg:grid-cols-[1.5fr_1fr] lg:items-end lg:pb-16 lg:pt-16">
          <h1 className="text-balance text-[2.5rem] font-bold leading-[1.4] sm:text-6xl sm:leading-[1.35]">
            عيادتك ترد على كل مريض، حتى وهي مغلقة
          </h1>
          <div>
            <p className="text-pretty text-lg leading-relaxed text-plum-muted">
              مساعد ذكي على واتساب وتيليجرام يحجز المواعيد ويذكّر بها ويسأل عن الزيارة بعدها.
              وفريقك يتابع كل شيء من لوحة واحدة.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg" variant="coral">
                <Link href={startHref()}>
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
                <a href="#tour">شاهد اللوحة</a>
              </Button>
            </div>
          </div>
        </section>

        <div className="relative">
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/4 bg-background" />
          <div className="relative mx-auto flex w-full max-w-6xl justify-center px-4 sm:px-6 lg:block">
            <Image
              src={todayScreen}
              alt="صفحة اليوم في لوحة العيادة: عدد المواعيد وحالة التذكيرات وجدول المرضى"
              priority
              sizes="(min-width: 1152px) 960px, 0px"
              className="hidden w-[87%] rounded-xl shadow-brand-lg ring-1 ring-white/15 lg:block"
            />
            <PhoneChat className="lg:absolute lg:-bottom-8 lg:end-6" />
          </div>
        </div>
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
                <p className="text-sm text-muted-foreground">{step.when}</p>
                <h3 className="mt-1 text-2xl font-bold">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground lg:min-h-21">{step.note}</p>
                <Image
                  src={step.image}
                  alt={step.alt}
                  sizes="(min-width: 1024px) 340px, 90vw"
                  className="mt-5 w-full rounded-xl border border-border bg-card"
                />
              </li>
            ))}
          </ol>
        </section>

        <section id="tour" className="scroll-mt-0 bg-plum text-plum-foreground">
          <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
            <h2 className="text-balance text-3xl font-bold leading-snug sm:text-4xl sm:leading-snug">
              هذه هي اللوحة التي سيعمل عليها فريقك
            </h2>
            <ProductTour />
            <p className="mt-5 text-sm text-plum-muted">
              شاشات حقيقية من {BRAND.name}. أسماء المرضى والأرقام تجريبية.
            </p>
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
                    <Link href={startHref(`مرحباً، أريد الاشتراك في الباقة ال${plan.label}ة`)}>اشترك الآن</Link>
                  </Button>
                </div>
              );
            })}
          </div>
        </section>

        <section className="border-t border-border bg-card">
          <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_2fr] lg:py-24">
            <h2 className="text-3xl font-bold sm:text-4xl">أسئلة قبل أن تبدأ</h2>
            <div className="divide-y divide-border border-y border-border">
              {FAQ.map((item) => (
                <details key={item.q} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-display text-lg font-semibold outline-none focus-visible:text-primary [&::-webkit-details-marker]:hidden">
                    {item.q}
                    <Plus className="size-5 shrink-0 text-primary transition-transform group-open:rotate-45" />
                  </summary>
                  <p className="max-w-2xl pb-6 leading-relaxed text-muted-foreground">{item.a}</p>
                </details>
              ))}
            </div>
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
              <Link href={startHref()}>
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
