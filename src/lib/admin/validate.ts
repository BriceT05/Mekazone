import { PAYMENT_METHODS, type DeliveryZone } from "@/types/settings";
import { homeCategories } from "@/data/home";

export type Errors = Record<string, string>;

const text = (form: FormData, key: string) => {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
};

/** Accepte « 45000 », « 45 000 », « 45.000 FCFA ». Renvoie null si vide, NaN si illisible. */
export function parsePrice(raw: string): number | null {
  const value = raw.replace(/f\s*cfa|cfa|xof/gi, "").replace(/\s/g, "");
  if (!value) return null;
  if (/^\d+$/.test(value) || /^\d{1,3}([.,]\d{3})+$/.test(value)) return Number(value.replace(/[.,]/g, ""));
  return NaN;
}

export function readProduct(form: FormData) {
  const errors: Errors = {};
  const name = text(form, "name");
  if (name.length < 2) errors.name = "Écrivez le nom du produit.";
  else if (name.length > 120) errors.name = "Le nom est trop long (120 caractères maximum).";

  const category = text(form, "category");
  if (!homeCategories.some((item) => item.slug === category)) errors.category = "Choisissez une catégorie.";

  const price = parsePrice(text(form, "price"));
  if (price === null) errors.price = "Écrivez le prix.";
  else if (!(price >= 1 && price <= 1_000_000_000)) errors.price = "Écrivez seulement des chiffres, par exemple 45000.";

  const promo = parsePrice(text(form, "promo_price"));
  if (promo !== null) {
    if (!(promo >= 1)) errors.promo_price = "Écrivez seulement des chiffres, par exemple 39000.";
    else if (price !== null && promo >= price) errors.promo_price = "Le prix en promotion doit être plus bas que le prix normal.";
  }

  const description = text(form, "description").replace(/\r\n?/g, "\n");
  if (description.length > 3000) errors.description = "La description est trop longue (3000 caractères maximum).";

  return {
    errors,
    values: {
      name,
      description,
      category,
      price: price ?? 0,
      promo_price: promo,
      in_stock: form.get("in_stock") === "on",
      is_visible: form.get("is_visible") === "on",
    },
  };
}

const SOCIAL_HOSTS = { facebook: "facebook.com", instagram: "instagram.com", tiktok: "tiktok.com" } as const;

/** Accepte un lien complet ou un nom de compte ; refuse tout autre site. */
function readSocial(raw: string, network: keyof typeof SOCIAL_HOSTS): string | null {
  if (!raw) return "";
  const host = SOCIAL_HOSTS[network];
  if (/^@?[\w.-]+$/.test(raw) && !raw.toLowerCase().includes(host)) {
    return `https://www.${host}/${network === "tiktok" ? "@" : ""}${raw.replace(/^@/, "")}`;
  }
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    const name = url.hostname.toLowerCase();
    if (name !== host && !name.endsWith(`.${host}`)) return null;
    url.protocol = "https:";
    return url.toString();
  } catch {
    return null;
  }
}

export function readContact(form: FormData) {
  const errors: Errors = {};
  const values = {
    phone: text(form, "phone"),
    whatsapp: text(form, "whatsapp"),
    email: text(form, "email"),
    address: text(form, "address").slice(0, 300),
    hours: text(form, "hours").slice(0, 200),
    facebook: "",
    instagram: "",
    tiktok: "",
  };
  for (const key of ["phone", "whatsapp"] as const) {
    const digits = values[key].replace(/\D/g, "");
    if (values[key] && (!/^[+\d\s().-]{1,30}$/.test(values[key]) || digits.length < 9 || digits.length > 15)) {
      errors[key] = "Ce numéro n'est pas complet. Exemple : 77 123 45 67.";
    }
  }
  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = "Cette adresse e-mail n'est pas complète.";
  }
  for (const key of ["facebook", "instagram", "tiktok"] as const) {
    const link = readSocial(text(form, key), key);
    if (link === null || link.length > 300) errors[key] = `Collez le lien de votre page ${SOCIAL_HOSTS[key]}.`;
    else values[key] = link;
  }
  return { errors, values };
}

export function readDelivery(form: FormData) {
  const errors: Errors = {};
  const names = form.getAll("zone_name").map(String);
  const prices = form.getAll("zone_price").map(String);
  const delays = form.getAll("zone_delay").map(String);
  const delivery_zones: DeliveryZone[] = [];
  names.slice(0, 50).forEach((raw, index) => {
    const name = raw.trim().slice(0, 100);
    const priceText = (prices[index] ?? "").trim();
    const delay = (delays[index] ?? "").trim().slice(0, 60);
    if (!name && !priceText && !delay) return;
    if (!name) errors[`zone_${index}`] = "Écrivez le nom de la zone.";
    const price = parsePrice(priceText);
    if (price !== null && !(price >= 0 && price <= 10_000_000)) {
      errors[`zone_${index}`] = "Pour le prix, écrivez seulement des chiffres, par exemple 2000.";
    }
    delivery_zones.push({ name, price, delay });
  });
  return { errors, values: { delivery_zones, delivery_note: text(form, "delivery_note").slice(0, 1000) } };
}

export function readPayment(form: FormData) {
  const chosen = form.getAll("payment_methods").map(String);
  return {
    payment_methods: PAYMENT_METHODS.filter((method) => chosen.includes(method)),
    payment_note: text(form, "payment_note").slice(0, 1000),
  };
}
