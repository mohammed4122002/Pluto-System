// The platform's name, in one place. The mark lives in components/shared/Logo
// (and app/icon.svg), colors and shapes in app/globals.css.
export const BRAND = {
  name: "وِدّ",
  nameEn: "Widd",
  description: "وِدّ يدير مواعيد عيادتك على واتساب وتيليجرام: حجز، تذكير، وتقييم بعد كل زيارة.",
  /** Sales WhatsApp, digits only with country code. Empty: buttons go to /login. */
  salesWhatsapp: "",
};

/** Where "start" and "subscribe" buttons on the public site lead. */
export function startHref(message = `مرحباً، أريد الاشتراك في ${BRAND.name} لعيادتي`) {
  return BRAND.salesWhatsapp
    ? `https://wa.me/${BRAND.salesWhatsapp}?text=${encodeURIComponent(message)}`
    : "/login";
}
