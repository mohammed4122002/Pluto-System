"use client";

import { usePathname } from "next/navigation";
import { LayoutDashboard, Stethoscope, CreditCard, Workflow, Settings } from "lucide-react";

import { useUser } from "@/hooks/useUser";
import { SidebarShell } from "@/components/shared/SidebarShell";

const NAV_GROUPS = [
  {
    label: "الرئيسية",
    items: [{ href: "/admin", label: "نظرة عامة", icon: LayoutDashboard }],
  },
  {
    label: "الإدارة",
    items: [
      { href: "/admin/clinics", label: "العيادات", icon: Stethoscope },
      { href: "/admin/subscriptions", label: "الاشتراكات", icon: CreditCard },
    ],
  },
  {
    label: "النظام",
    items: [
      { href: "/admin/n8n", label: "مراقبة n8n", icon: Workflow },
      { href: "/admin/settings", label: "الإعدادات", icon: Settings },
    ],
  },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { user, platformUser } = useUser();

  return (
    <SidebarShell
      subtitle="لوحة الإدارة"
      displayName={platformUser?.name || "مالك المنصة"}
      email={user?.email ?? ""}
      groups={NAV_GROUPS.map((group) => ({
        label: group.label,
        items: group.items.map((item) => ({
          ...item,
          active: item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href),
        })),
      }))}
    />
  );
}
