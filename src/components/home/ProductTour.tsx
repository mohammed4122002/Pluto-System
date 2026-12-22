"use client";

import Image, { type StaticImageData } from "next/image";
import * as Tabs from "@radix-ui/react-tabs";

import conversationsD from "@/assets/landing/conversations-d.webp";
import conversationsM from "@/assets/landing/conversations-m.webp";
import patientsD from "@/assets/landing/patients-d.webp";
import patientsM from "@/assets/landing/patients-m.webp";
import reportsD from "@/assets/landing/reports-d.webp";
import reportsM from "@/assets/landing/reports-m.webp";
import servicesD from "@/assets/landing/services-d.webp";
import servicesM from "@/assets/landing/services-m.webp";

const SCREENS: {
  id: string;
  label: string;
  title: string;
  text: string;
  desktop: StaticImageData;
  mobile: StaticImageData;
}[] = [
  {
    id: "conversations",
    label: "المحادثات",
    title: "تدخّل متى أردت",
    text: "كل محادثات واتساب وتيليجرام في صندوق واحد. ما يحتاج موظفاً يظهر بعلامة حمراء، وبضغطة تستلم المحادثة ويتوقف المساعد.",
    desktop: conversationsD,
    mobile: conversationsM,
  },
  {
    id: "services",
    label: "الخدمات",
    title: "المساعد يعرف خدماتك وأسعارك",
    text: "أضف الخدمة ومدتها وسعرها ومن يقدّمها. هذا ما يجيب به المساعد مرضاك، ويمكنك البدء من قالب جاهز لتخصصك.",
    desktop: servicesD,
    mobile: servicesM,
  },
  {
    id: "patients",
    label: "المرضى",
    title: "سجل كل مريض يُبنى وحده",
    text: "زيارات كل مريض وما أُلغي وما تغيّب عنه وموعده القادم، من مواعيدك مباشرة وبدون إدخال إضافي.",
    desktop: patientsD,
    mobile: patientsM,
  },
  {
    id: "reports",
    label: "التقارير",
    title: "اعرف أين تضيع المواعيد",
    text: "نسبة الإكمال وعدم الحضور، وحجم المواعيد أسبوعاً بأسبوع، وأكثر الأيام ازدحاماً.",
    desktop: reportsD,
    mobile: reportsM,
  },
];

export function ProductTour() {
  return (
    <Tabs.Root defaultValue={SCREENS[0].id} dir="rtl">
      <Tabs.List
        aria-label="شاشات اللوحة"
        className="mt-10 grid grid-cols-4 border-b sm:flex sm:gap-1 border-plum-raised"
      >
        {SCREENS.map((s) => (
          <Tabs.Trigger
            key={s.id}
            value={s.id}
            className="-mb-px border-b-2 border-transparent px-1 py-3 font-display text-[0.9375rem] font-semibold text-plum-muted outline-none transition-colors hover:text-plum-foreground focus-visible:text-coral data-[state=active]:border-coral data-[state=active]:text-plum-foreground sm:px-6 sm:text-lg"
          >
            {s.label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {SCREENS.map((s) => (
        <Tabs.Content key={s.id} value={s.id} className="pt-8 outline-none">
          <div className="grid gap-3 lg:grid-cols-[1fr_1.4fr] lg:items-baseline lg:gap-10">
            <h3 className="text-2xl font-bold">{s.title}</h3>
            <p className="max-w-2xl leading-relaxed text-plum-muted">{s.text}</p>
          </div>
          <Image
            src={s.desktop}
            alt={`شاشة ${s.label} في لوحة العيادة`}
            sizes="(min-width: 1152px) 1104px, 95vw"
            className="mt-8 hidden w-full rounded-xl ring-1 ring-white/15 sm:block"
          />
          <Image
            src={s.mobile}
            alt={`شاشة ${s.label} على الجوال`}
            sizes="90vw"
            className="mx-auto mt-8 w-full max-w-sm rounded-xl ring-1 ring-white/15 sm:hidden"
          />
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
