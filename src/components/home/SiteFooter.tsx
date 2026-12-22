import Link from "next/link";

import { Logo } from "@/components/shared/Logo";
import { BRAND } from "@/lib/brand";

export function SiteFooter() {
  return (
    <footer className="bg-plum text-plum-muted">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-3">
          <Logo className="text-plum-foreground" />
          <p>
            © <span dir="ltr">{new Date().getFullYear()}</span> {BRAND.name}. جميع الحقوق محفوظة.
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/clinics" className="transition-colors hover:text-plum-foreground">
            دليل العيادات
          </Link>
          <Link href="/login" className="transition-colors hover:text-plum-foreground">
            دخول العيادات
          </Link>
          <Link href="/admin" className="transition-colors hover:text-plum-foreground">
            بوابة الإدارة
          </Link>
        </nav>
      </div>
    </footer>
  );
}
