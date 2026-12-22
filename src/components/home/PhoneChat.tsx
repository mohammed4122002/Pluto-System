import { cn } from "@/lib/utils";

const MESSAGES = [
  { from: "patient", text: "مرحبا، في موعد بكرا العصر؟" },
  { from: "clinic", text: "أهلاً سارة. متاح غداً 4:00 أو 5:30 مساءً مع د. أحمد. أي وقت يناسبك؟" },
  { from: "patient", text: "5:30 مناسب" },
  { from: "clinic", text: "تمام، ثبّتت موعدك غداً 5:30 مساءً. سنذكّرك قبلها." },
] as const;

// What the patient sees. Messages arrive one by one on load (chat-in in
// globals.css, off for reduced motion).
export function PhoneChat({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "w-[18.5rem] rounded-[2.25rem] bg-[#120515] p-2 shadow-brand-lg ring-1 ring-white/15",
        className
      )}
    >
      <div className="overflow-hidden rounded-[1.8rem] bg-background text-foreground">
        <div className="flex items-center gap-3 bg-card px-4 pb-3 pt-4">
          <span className="flex size-10 items-center justify-center rounded-full bg-primary font-display font-bold text-primary-foreground">
            ا
          </span>
          <div className="leading-tight">
            <p className="font-semibold">عيادة الابتسامة</p>
            <p className="text-xs text-muted-foreground">يرد الآن</p>
          </div>
        </div>
        <div className="flex h-[21rem] flex-col justify-end gap-2.5 p-3.5">
          {MESSAGES.map((m, i) => (
            <p
              key={m.text}
              style={{ animationDelay: `${400 + i * 900}ms` }}
              className={cn(
                "chat-in w-fit max-w-[86%] rounded-2xl px-3.5 py-2.5 text-[0.9375rem] leading-relaxed",
                m.from === "patient"
                  ? "ms-auto rounded-ee-sm bg-primary text-primary-foreground"
                  : "rounded-es-sm bg-card"
              )}
            >
              {m.text}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
