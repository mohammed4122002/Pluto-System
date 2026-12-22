"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Bot, Plus, Sparkles, Stethoscope, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { saveAiInfo } from "@/app/clinic/[clinicId]/settings/actions";
import {
  EMPTY_AI_INFO,
  normalizeAiInfo,
  type AiInfoForm,
  type AiInfoService,
  type AiInfoDoctor,
} from "@/lib/ai-info";
import { currencySymbol } from "@/lib/currency";
import {
  SPECIALTY_TEMPLATES,
  applyTemplate,
  findSpecialtyTemplate,
} from "@/lib/specialty-templates";

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs">{label}</Label>
      <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </div>
  );
}

export function AiInfoDialog({
  clinicId,
  specialty,
  currency,
  initialForm,
  hasContent,
}: {
  clinicId: string;
  specialty?: string | null;
  currency?: string | null;
  initialForm: AiInfoForm | null;
  hasContent: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const template = findSpecialtyTemplate(specialty);
  const [templateId, setTemplateId] = useState(template?.id ?? "");
  // Nothing saved yet: open on the specialty's template as a draft. The bot
  // only ever reads what the manager saves (ai_info_text).
  const [form, setForm] = useState<AiInfoForm>(() => {
    const saved = normalizeAiInfo(initialForm);
    if (saved) return saved;
    return template && !hasContent ? applyTemplate(EMPTY_AI_INFO, template) : EMPTY_AI_INFO;
  });

  function handleApplyTemplate() {
    const chosen = SPECIALTY_TEMPLATES.find((t) => t.id === templateId);
    if (chosen) setForm((f) => applyTemplate(f, chosen));
  }

  function patch(p: Partial<AiInfoForm>) {
    setForm((f) => ({ ...f, ...p }));
  }
  function setService(i: number, key: keyof AiInfoService, v: string) {
    setForm((f) => ({
      ...f,
      services: f.services.map((s, idx) => (idx === i ? { ...s, [key]: v } : s)),
    }));
  }
  function addService() {
    setForm((f) => ({
      ...f,
      services: [...f.services, { name: "", price: "", note: "", instructions: "" }],
    }));
  }
  function removeService(i: number) {
    setForm((f) => ({ ...f, services: f.services.filter((_, idx) => idx !== i) }));
  }
  function setDoctor(i: number, key: keyof AiInfoDoctor, v: string) {
    setForm((f) => ({
      ...f,
      team: f.team.map((d, idx) => (idx === i ? { ...d, [key]: v } : d)),
    }));
  }
  function addDoctor() {
    setForm((f) => ({
      ...f,
      team: [...f.team, { name: "", title: "", services: "", schedule: "" }],
    }));
  }
  function removeDoctor(i: number) {
    setForm((f) => ({ ...f, team: f.team.filter((_, idx) => idx !== i) }));
  }

  function handleSave() {
    startTransition(async () => {
      try {
        await saveAiInfo(clinicId, form);
        toast.success("تم حفظ معلومات المساعد الذكي");
        setOpen(false);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "حدث خطأ");
      }
    });
  }

  const serviceCount = form.services.filter((s) => s.name.trim()).length;

  return (
    <div className="space-y-2">
      <Label>معلومات المساعد الذكي</Label>
      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border/70 bg-muted/30 p-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Bot className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">
            {hasContent ? (
              <span className="flex items-center gap-2">
                معبّأة
                <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                  {serviceCount} خدمة
                </Badge>
              </span>
            ) : (
              "لم تُضف بعد"
            )}
          </p>
          <p className="text-xs text-muted-foreground">
            الخدمات والأسعار، أوقات العمل، التأمين، وتعليمات المرضى — يستخدمها البوت للرد.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
          {hasContent ? "تعديل" : "إضافة معلومات"}
        </Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>معلومات المساعد الذكي</DialogTitle>
          </DialogHeader>

          <div className="space-y-6 py-2">
            {/* Services */}
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-semibold">الخدمات والأسعار</h4>
                <div className="flex items-center gap-2">
                  <select
                    aria-label="قالب التخصص"
                    value={templateId}
                    onChange={(e) => setTemplateId(e.target.value)}
                    className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                  >
                    <option value="">اختر قالب التخصص</option>
                    {SPECIALTY_TEMPLATES.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={!templateId}
                    onClick={handleApplyTemplate}
                  >
                    <Sparkles className="size-4" />
                    إضافة القالب
                  </Button>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                القالب يضيف الخدمات الناقصة فقط ولا يحذف ما كتبته. احذف ما لا تقدّمه العيادة
                وأضف الأسعار — البوت لا يستخدم شيئاً قبل الحفظ.
              </p>
              <div className="space-y-3">
                {form.services.map((s, i) => (
                  <div key={i} className="space-y-2 rounded-lg border border-border/70 p-3">
                    <div className="flex items-center gap-2">
                      <Input
                        value={s.name}
                        onChange={(e) => setService(i, "name", e.target.value)}
                        placeholder="اسم الخدمة"
                        className="flex-1"
                      />
                      <Input
                        value={s.price}
                        onChange={(e) => setService(i, "price", e.target.value)}
                        placeholder={`السعر ${currencySymbol(currency)}`}
                        className="w-28"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeService(i)}
                        aria-label="حذف الخدمة"
                      >
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    </div>
                    <Input
                      value={s.note}
                      onChange={(e) => setService(i, "note", e.target.value)}
                      placeholder="ملاحظة السعر (اختياري: للجلسة / يبدأ من ...)"
                    />
                    <Input
                      value={s.instructions}
                      onChange={(e) => setService(i, "instructions", e.target.value)}
                      placeholder="تعليمات خاصة بهذه الخدمة (اختياري: قبل/بعد الجلسة، تحضيرات...)"
                    />
                  </div>
                ))}
              </div>
              <Button type="button" variant="outline" size="sm" onClick={addService}>
                <Plus className="size-4" />
                إضافة خدمة
              </Button>
            </section>

            {/* Team / doctors */}
            <section className="space-y-3 border-t border-border/60 pt-4">
              <div className="flex items-center gap-2">
                <Stethoscope className="size-4 text-muted-foreground" />
                <h4 className="text-sm font-semibold">أطباء العيادة</h4>
              </div>
              <p className="text-xs text-muted-foreground">
                إذا كان في العيادة أكثر من طبيب، أضِفهم هنا — البوت يعرضهم على المريض
                (كل طبيب وما يقدّمه ومواعيده) ويحجز مع الطبيب المناسب. اترك القائمة فارغة
                إذا كان الحجز مع الطبيب الرئيسي فقط.
              </p>
              <div className="space-y-3">
                {form.team.map((d, i) => (
                  <div key={i} className="space-y-2 rounded-lg border border-border/70 p-3">
                    <div className="flex items-center gap-2">
                      <Input
                        value={d.name}
                        onChange={(e) => setDoctor(i, "name", e.target.value)}
                        placeholder="اسم الطبيب (مثال: د. أحمد)"
                        className="flex-1"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeDoctor(i)}
                        aria-label="حذف الطبيب"
                      >
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    </div>
                    <Input
                      value={d.title}
                      onChange={(e) => setDoctor(i, "title", e.target.value)}
                      placeholder="التخصص (مثال: أخصائي أسنان)"
                    />
                    <Input
                      value={d.services}
                      onChange={(e) => setDoctor(i, "services", e.target.value)}
                      placeholder="ما يقدّمه (مثال: كشف، متابعة، استشارة)"
                    />
                    <Input
                      value={d.schedule}
                      onChange={(e) => setDoctor(i, "schedule", e.target.value)}
                      placeholder="مواعيده (مثال: السبت – الثلاثاء 9ص – 3ع)"
                    />
                  </div>
                ))}
              </div>
              <Button type="button" variant="outline" size="sm" onClick={addDoctor}>
                <Plus className="size-4" />
                إضافة طبيب
              </Button>
            </section>

            <section className="space-y-3 border-t border-border/60 pt-4">
              <h4 className="text-sm font-semibold">أوقات العمل والتأمين</h4>
              <Field
                label="أيام وساعات العمل"
                value={form.working_hours}
                onChange={(v) => patch({ working_hours: v })}
                placeholder="السبت – الخميس: 9 صباحاً – 5 مساءً · الجمعة: إجازة"
              />
              <Field
                label="سياسة التأمين"
                value={form.insurance}
                onChange={(v) => patch({ insurance: v })}
                placeholder="لا نتعامل مع تأمين طبي — الدفع نقداً أو تحويل"
              />
            </section>

            <section className="space-y-3 border-t border-border/60 pt-4">
              <h4 className="text-sm font-semibold">سياسة المواعيد</h4>
              <Field
                label="سياسة الإلغاء"
                value={form.cancel_policy}
                onChange={(v) => patch({ cancel_policy: v })}
                placeholder="الإلغاء قبل الموعد بـ 3 ساعات على الأقل"
              />
              <Field
                label="سياسة التأخير"
                value={form.late_policy}
                onChange={(v) => patch({ late_policy: v })}
                placeholder="التأخر أكثر من 15 دقيقة قد يؤجّل الموعد"
              />
            </section>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              إلغاء
            </Button>
            <Button type="button" onClick={handleSave} disabled={isPending}>
              {isPending ? "جارٍ الحفظ..." : "حفظ"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
