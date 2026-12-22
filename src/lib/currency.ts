// Currencies a clinic can price its services in (clinics.currency). Platform
// subscriptions are separate and always SAR — see lib/pricing.ts.
export const CURRENCIES = [
  { code: "ILS", label: "شيكل", symbol: "₪" },
  { code: "JOD", label: "دينار أردني", symbol: "د.أ" },
  { code: "SAR", label: "ريال سعودي", symbol: "ر.س" },
  { code: "AED", label: "درهم إماراتي", symbol: "د.إ" },
  { code: "KWD", label: "دينار كويتي", symbol: "د.ك" },
  { code: "QAR", label: "ريال قطري", symbol: "ر.ق" },
  { code: "BHD", label: "دينار بحريني", symbol: "د.ب" },
  { code: "OMR", label: "ريال عُماني", symbol: "ر.ع" },
  { code: "EGP", label: "جنيه مصري", symbol: "ج.م" },
  { code: "IQD", label: "دينار عراقي", symbol: "د.ع" },
  { code: "USD", label: "دولار أمريكي", symbol: "$" },
  { code: "EUR", label: "يورو", symbol: "€" },
];

export const DEFAULT_CURRENCY = "ILS";

export function isCurrency(code: unknown): code is string {
  return CURRENCIES.some((c) => c.code === code);
}

export function currencySymbol(code: string | null | undefined) {
  const value = code || DEFAULT_CURRENCY;
  return CURRENCIES.find((c) => c.code === value)?.symbol ?? value;
}

// Adds the symbol to a free-text price only when it is purely numeric
// ("120", "100–250"); "50 ₪" or "مجاناً" are left as typed.
export function withCurrency(price: string, code: string | null | undefined) {
  const text = price.trim();
  return /\p{Nd}/u.test(text) && /^[\p{Nd}\s.,٫٬–—-]+$/u.test(text)
    ? `${text} ${currencySymbol(code)}`
    : text;
}
