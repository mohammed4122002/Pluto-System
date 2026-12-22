"use client";

import { useState } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SPECIALTY_TEMPLATES } from "@/lib/specialty-templates";

const OTHER = "__other__";

// React resets a <form> after its action runs, which would snap the visible
// controls back to their initial option while state holds the new one. Pointing
// them at no form keeps them out of that reset; the hidden input submits.
const DETACHED = "";

// Specialty picker backed by the template list, with free text for anything
// else. Submits as `specialty` in a <form>; pass onChange for controlled state.
export function SpecialtyField({
  defaultValue,
  onChange,
}: {
  defaultValue?: string | null;
  onChange?: (value: string) => void;
}) {
  const initial = defaultValue ?? "";
  const [value, setValue] = useState(initial);
  const [isOther, setIsOther] = useState(
    initial !== "" && !SPECIALTY_TEMPLATES.some((t) => t.label === initial)
  );

  function set(next: string) {
    setValue(next);
    onChange?.(next);
  }

  return (
    <div className="space-y-2">
      <Label htmlFor="specialty">التخصص</Label>
      <select
        id="specialty"
        form={DETACHED}
        value={isOther ? OTHER : value}
        onChange={(e) => {
          const other = e.target.value === OTHER;
          setIsOther(other);
          set(other ? "" : e.target.value);
        }}
        className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm shadow-brand-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <option value="">اختر التخصص</option>
        {SPECIALTY_TEMPLATES.map((t) => (
          <option key={t.id} value={t.label}>
            {t.label}
          </option>
        ))}
        <option value={OTHER}>تخصص آخر...</option>
      </select>
      {isOther ? (
        <Input
          aria-label="اسم التخصص"
          form={DETACHED}
          value={value}
          onChange={(e) => set(e.target.value)}
          placeholder="اكتب التخصص"
        />
      ) : null}
      <input type="hidden" name="specialty" value={value} />
    </div>
  );
}
