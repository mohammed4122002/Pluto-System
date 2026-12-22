"use client";

import { useEffect, useState } from "react";
import { usePathname, useParams } from "next/navigation";
import {
  CalendarClock,
  ClipboardList,
  BellRing,
  Star,
  BarChart3,
  Settings,
  MessagesSquare,
  Bot,
  Wallet,
  Users,
  Stethoscope,
  UserCog,
} from "lucide-react";

import { useUser } from "@/hooks/useUser";
import { SidebarShell } from "@/components/shared/SidebarShell";
import type { UserRole } from "@/types";

const NAV_ITEMS: { href: string; label: string; icon: typeof CalendarClock; roles: UserRole[] }[] = [
  { href: "", label: "اليوم", icon: CalendarClock, roles: ["owner", "manager", "doctor", "secretary"] },
  { href: "/conversations", label: "المحادثات", icon: MessagesSquare, roles: ["manager", "doctor", "secretary"] },
  { href: "/appointments", label: "المواعيد", icon: ClipboardList, roles: ["owner", "manager", "secretary"] },
  { href: "/payments", label: "المدفوعات", icon: Wallet, roles: ["manager", "secretary"] },
  { href: "/services", label: "الخدمات", icon: Stethoscope, roles: ["owner", "manager"] },
  { href: "/employees", label: "الموظفون", icon: UserCog, roles: ["owner", "manager"] },
  { href: "/patients", label: "المرضى", icon: Users, roles: ["owner", "manager", "secretary", "doctor"] },
  { href: "/reminders", label: "التذكيرات", icon: BellRing, roles: ["owner", "manager", "secretary"] },
  { href: "/ratings", label: "التقييمات", icon: Star, roles: ["owner", "manager", "doctor"] },
  { href: "/reports", label: "التقارير", icon: BarChart3, roles: ["owner", "manager"] },
  { href: "/bot-status", label: "حالة البوت", icon: Bot, roles: ["manager"] },
  { href: "/settings", label: "الإعدادات", icon: Settings, roles: ["owner", "manager"] },
];

const ROLE_LABEL_AR: Record<UserRole, string> = {
  owner: "مالك المنصة",
  manager: "مدير العيادة",
  doctor: "طبيب",
  secretary: "سكرتيرة",
};

export function ClinicSidebar() {
  const pathname = usePathname();
  const params = useParams<{ clinicId: string }>();
  const { user, platformUser } = useUser();

  const base = `/clinic/${params.clinicId}`;
  const role = platformUser?.role ?? "secretary";

  // Live count of conversations the AI handed off to a human, so staff see
  // escalations from any page (not only when the inbox is open).
  const [attention, setAttention] = useState(0);
  useEffect(() => {
    // Owner can't read conversations, so don't poll the count for them.
    if (!params.clinicId || role === "owner") return;
    let alive = true;
    const load = async () => {
      try {
        const res = await fetch(
          `/api/clinics/${params.clinicId}/conversations/attention-count`
        );
        if (res.ok && alive) setAttention((await res.json()).count ?? 0);
      } catch {
        /* transient — keep last value */
      }
    };
    load();
    const t = setInterval(load, 15000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [params.clinicId, role]);

  return (
    <SidebarShell
      subtitle={ROLE_LABEL_AR[role]}
      displayName={platformUser?.name || ROLE_LABEL_AR[role]}
      email={user?.email ?? ""}
      groups={[
        {
          items: NAV_ITEMS.filter((item) => item.roles.includes(role)).map((item) => {
            const href = `${base}${item.href}`;
            return {
              href,
              label: item.label,
              icon: item.icon,
              active: item.href === "" ? pathname === base : pathname.startsWith(href),
              count: item.href === "/conversations" ? attention : undefined,
            };
          }),
        },
      ]}
    />
  );
}
