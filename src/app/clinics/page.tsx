import Link from "next/link";
import { Stethoscope } from "lucide-react";

import { getAdminSupabase } from "@/lib/supabase/admin";
import { Logo } from "@/components/shared/Logo";
import { SiteFooter } from "@/components/home/SiteFooter";
import { BRAND } from "@/lib/brand";
import { ClinicDirectory } from "@/components/public/ClinicDirectory";
import type { PublicClinic } from "@/components/public/ClinicCard";

export const metadata = {
  title: `دليل العيادات | ${BRAND.name}`,
  description: "استعرض العيادات، صفِّ حسب مدينتك، واحجز موعدك مباشرة.",
};

// Public directory — no auth. Reads a safe, curated subset of active clinics
// with the admin client (never exposes channel tokens or DB config). The WA
// booking number comes from the clinic's own WhatsApp channel row.
// Rendered on demand (like every other data page) so the build never needs a
// live DB connection to prerender it.
export const dynamic = "force-dynamic";

type ChannelRow = {
  channel: string;
  is_enabled: boolean | null;
  wa_provider: string | null;
  twilio_whatsapp_from: string | null;
  telegram_bot_token?: string | null;
  telegram_bot_username?: string | null;
};

export default async function PublicClinicsPage() {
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
        <header className="mx-auto flex h-18 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/">
            <Logo />
          </Link>
          <Link
            href="/login"
            className="text-sm font-medium text-plum-muted transition-colors hover:text-plum-foreground"
          >
            دخول العيادات
          </Link>
        </header>
        <div className="mx-auto w-full max-w-6xl px-4 pb-14 pt-10 sm:px-6">
          <h1 className="text-3xl font-bold sm:text-5xl">دليل العيادات</h1>
          <p className="mt-4 max-w-xl text-lg text-plum-muted">
            ابحث حسب المدينة أو التخصص، واحجز موعدك مباشرة مع العيادة.
          </p>
        </div>
      </div>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
        {clinics.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border/50 bg-muted/20 py-16 px-4 text-center">
            <Stethoscope className="mx-auto mb-4 size-10 text-muted-foreground/50" />
            <h2 className="font-semibold text-foreground mb-2">لا توجد عيادات متاحة</h2>
            <p className="text-sm text-muted-foreground">سيتم إضافة عيادات جديدة قريباً</p>
          </div>
        ) : (
          <ClinicDirectory clinics={clinics} />
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
