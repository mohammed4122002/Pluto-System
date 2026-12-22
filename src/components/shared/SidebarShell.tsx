"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Menu, X, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ChangePasswordDialog } from "@/components/shared/ChangePasswordDialog";
import { Logo } from "@/components/shared/Logo";

export interface SidebarItem {
  href: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
  count?: number;
}

// Shared frame of the admin and clinic sidebars: fixed column on desktop,
// top bar + drawer below lg.
export function SidebarShell({
  subtitle,
  groups,
  displayName,
  email,
}: {
  subtitle: string;
  groups: { label?: string; items: SidebarItem[] }[];
  displayName: string;
  email: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  const iconButton =
    "flex shrink-0 items-center justify-center rounded-md text-plum-muted transition-colors hover:bg-plum-raised hover:text-plum-foreground";

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-30 flex h-14 items-center justify-between bg-plum px-4 text-plum-foreground lg:hidden">
        <Logo markClassName="size-7" />
        <button
          onClick={() => setOpen(true)}
          aria-label="فتح القائمة"
          className={cn(iconButton, "size-10")}
        >
          <Menu className="size-5" />
        </button>
      </header>

      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-plum/60 lg:hidden"
          aria-hidden
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 start-0 z-50 flex w-72 max-w-[85%] shrink-0 flex-col bg-plum text-plum-foreground transition-[translate,visibility] duration-300 ease-out",
          "lg:visible lg:sticky lg:top-0 lg:z-auto lg:h-dvh lg:w-64 lg:max-w-none lg:translate-x-0 lg:self-start",
          open ? "translate-x-0" : "invisible translate-x-full"
        )}
      >
        <div className="flex items-start justify-between px-5 pb-5 pt-6">
          <div>
            <Logo />
            <p className="mt-2.5 text-xs text-plum-muted">{subtitle}</p>
          </div>
          <button
            onClick={() => setOpen(false)}
            aria-label="إغلاق القائمة"
            className={cn(iconButton, "size-9 lg:hidden")}
          >
            <X className="size-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-1">
          {groups.map((group, i) => (
            <div key={group.label ?? i}>
              {group.label ? (
                <p className="px-3 pb-1.5 text-xs text-plum-muted">{group.label}</p>
              ) : null}
              <div className="space-y-0.5">
                {group.items.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={item.active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-coral",
                      item.active
                        ? "bg-plum-raised font-semibold text-plum-foreground"
                        : "text-plum-muted hover:bg-plum-raised/60 hover:text-plum-foreground"
                    )}
                  >
                    <item.icon className={cn("size-4.5 shrink-0", item.active && "text-coral")} />
                    {item.label}
                    {item.count ? (
                      <span className="ms-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-coral px-1.5 text-xs font-bold text-plum">
                        {item.count}
                      </span>
                    ) : null}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 border-t border-plum-raised px-4 py-4">
          <Avatar className="size-9">
            <AvatarFallback className="bg-plum-raised text-sm font-bold text-plum-foreground">
              {displayName.trim().charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-sm font-semibold">{displayName}</p>
            <p dir="ltr" className="truncate text-end text-xs text-plum-muted">
              {email}
            </p>
          </div>
          <ChangePasswordDialog />
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={handleLogout}
                className={cn(iconButton, "size-8")}
                aria-label="تسجيل الخروج"
              >
                <LogOut className="size-4" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="top">تسجيل الخروج</TooltipContent>
          </Tooltip>
        </div>
      </aside>
    </>
  );
}
