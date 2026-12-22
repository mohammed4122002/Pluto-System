import Link from "next/link";

import { Logo, LogoMark } from "@/components/shared/Logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh flex-1 lg:grid-cols-[1.1fr_1fr]">
      <div className="relative flex flex-col justify-between overflow-hidden bg-plum p-6 text-plum-foreground lg:p-12">
        <LogoMark className="absolute -end-20 top-1/2 -translate-y-1/2 hidden size-[26rem] text-plum-raised lg:block" />
        <Link href="/" className="relative w-fit">
          <Logo />
        </Link>
        <p className="relative mt-10 max-w-md font-display text-2xl font-bold leading-snug lg:text-4xl lg:leading-snug">
          مواعيد اليوم بانتظارك.
        </p>
      </div>
      <div className="flex items-start justify-center px-6 py-12 lg:items-center">{children}</div>
    </div>
  );
}
