export type DeliveryZone = { name: string; price: number | null; delay: string };

export type SiteSettings = {
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  hours: string;
  facebook: string;
  instagram: string;
  tiktok: string;
  delivery_zones: DeliveryZone[];
  delivery_note: string;
  payment_methods: string[];
  payment_note: string;
};

export const emptySettings: SiteSettings = {
  phone: "", whatsapp: "", email: "", address: "", hours: "",
  facebook: "", instagram: "", tiktok: "",
  delivery_zones: [], delivery_note: "", payment_methods: [], payment_note: "",
};

export const PAYMENT_METHODS = [
  "Espèces à la livraison",
  "Wave",
  "Orange Money",
  "Carte bancaire",
  "Virement bancaire",
] as const;

export function hasContact(s: SiteSettings) {
  return Boolean(s.phone || s.whatsapp || s.email || s.address);
}

const digits = (value: string) => value.replace(/\D/g, "");

export const telHref = (phone: string) => `tel:${phone.trim().startsWith("+") ? "+" : ""}${digits(phone)}`;

/** Un numéro sénégalais saisi sans indicatif (9 chiffres) reçoit le 221 attendu par WhatsApp. */
export function whatsappHref(number: string) {
  const d = digits(number).replace(/^00/, "");
  return `https://wa.me/${d.length === 9 ? `221${d}` : d}`;
}
