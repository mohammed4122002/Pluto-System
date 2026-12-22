import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { LoginForm } from "@/components/auth/LoginForm";

export default function LoginPage() {
  return (
    <div className="w-full max-w-sm">
      <h1 className="text-2xl font-bold">تسجيل الدخول</h1>
      <p className="mb-8 mt-2 text-sm text-muted-foreground">ادخل إلى لوحة تحكم عيادتك.</p>

      <LoginForm />

      <p className="mt-6 text-sm text-muted-foreground">
        حسابات العيادات تُنشأ من إدارة المنصة — تواصل معنا إن لم يصلك حسابك.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
      >
        <ArrowRight className="size-4" />
        العودة للرئيسية
      </Link>
    </div>
  );
}
