import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";

// A chat bubble holding a heart. The bubble takes `currentColor`; the heart
// takes --mark-heart so it can match whatever is behind the mark.
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("size-8 shrink-0 text-coral", className)} aria-hidden>
      <path fill="currentColor" d="M32 3C15.4 3 2 15.6 2 31.2c0 15.5 13.4 28.1 30 28.1 4.3 0 8.4-.8 12.1-2.4 3.6 2.6 8.3 4.1 14.2 4.1 1.5 0 2.2-1.7 1.2-2.8-2.4-2.6-3.9-5.6-4.5-8.8C59.4 44.6 62 38.200 62 31.2 62 15.600 48.600 3 32 3z" />
      <path
        transform="translate(12 11.500) scale(1.660)"
        fill="var(--mark-heart, var(--plum))"
        d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
      />
    </svg>
  );
}

export function Logo({ className, markClassName }: { className?: string; markClassName?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark className={markClassName} />
      <span className="font-display text-2xl font-bold leading-none">{BRAND.name}</span>
    </span>
  );
}
