"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { addTemplateServices } from "@/app/clinic/[clinicId]/services/actions";
import {
  SPECIALTY_TEMPLATES,
  findSpecialtyTemplate,
  sameServiceName,
} from "@/lib/specialty-templates";
import type { Service } from "@/types";

// Mounted only while open, so each opening starts from a fresh selection.
export function ServiceTemplateDialog({
  clinicId,
  specialty,
  services,
  onClose,
}: {
  clinicId: string;
  specialty: string | null;
  services: Service[];
  onClose: () => void;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [templateId, setTemplateId] = useState(findSpecialtyTemplate(specialty)?.id ?? "");
  const [excluded, setExcluded] = useState<string[]>([]);

  const template = SPECIALTY_TEMPLATES.find((t) => t.id === templateId);
  const available = (template?.services ?? []).filter(
    (t) => !services.some((s) => sameServiceName(s.name, t.name))
  );
  const selected = available.filter((t) => !excluded.includes(t.name));

  function toggle(name: string) {
    setExcluded((x) => (x.includes(name) ? x.filter((n) => n !== name) : [...x, name]));
  }

  function handleAdd() {
    startTransition(async () => {
      const res = await addTemplateServices(
        clinicId,
        templateId,
        selected.map((t) => t.name)
      );
      router.refresh();
      if (res.ok) {
        toast.success("تمت إضافة الخدمات — راجع المدد وأضف الأسعار");
        onClose();
      } else {
        toast.error(res.error);
      }
    });
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !isPending && onClose()}>
      <DialogContent className="max-h-[88vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>إضافة خدمات من قالب</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="service_template">التخصص</Label>
            <select
              id="service_template"
              value={templateId}
              disabled={isPending}
              onChange={(e) => {
                setTemplateId(e.target.value);
                setExcluded([]);
              }}
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
            >
              <option value="">اختر التخصص</option>
              {SPECIALTY_TEMPLATES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          {template && available.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              كل خدمات هذا القالب موجودة لديك بالفعل.
            </p>
          ) : null}

          <div className="space-y-2">
            {available.map((t) => (
              <label
                key={t.name}
                className="flex items-center gap-3 rounded-lg border border-border/70 p-3 text-sm"
              >
                <input
                  type="checkbox"
                  className="size-4 accent-primary"
                  checked={!excluded.includes(t.name)}
                  disabled={isPending}
                  onChange={() => toggle(t.name)}
                />
                <span className="flex-1">{t.name}</span>
                <span className="text-xs text-muted-foreground">
                  <span dir="ltr">{t.duration_minutes}</span> دقيقة
                </span>
              </label>
            ))}
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
            إلغاء
          </Button>
          <Button type="button" onClick={handleAdd} disabled={isPending || !selected.length}>
            {isPending ? "جارٍ الإضافة..." : `إضافة المحدد (${selected.length})`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
