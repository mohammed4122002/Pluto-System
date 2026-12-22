"use client";

import { useState } from "react";

import { Label } from "@/components/ui/label";
import { CURRENCIES, DEFAULT_CURRENCY } from "@/lib/currency";

// Submits as `currency` in a <form>; pass onChange for controlled state.
export function CurrencyField({
  defaultValue,
  onChange,
}: {
  defaultValue?: string | null;
  onChange?: (code: string) => void;
}) {
  const [value, setValue] = useState(defaultValue || DEFAULT_CURRENCY);

  return (
    <div className="space-y-2">
      <Label htmlFor="currency">عملة أسعار العيادة</Label>
      <select
        id="currency"
        // Detached from the form so React's post-action reset doesn't revert
        // it (same as SpecialtyField); the hidden input submits.
        form=""
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          onChange?.(e.target.value);
        }}
        className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm shadow-brand-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {CURRENCIES.map((c) => (
          <option key={c.code} value={c.code}>
            {c.label} ({c.symbol})
          </option>
        ))}
      </select>
      <input type="hidden" name="currency" value={value} />
    </div>
  );
}
