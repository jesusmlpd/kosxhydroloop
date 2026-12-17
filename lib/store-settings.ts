/**
 * Ajustes de la tienda que se editan desde el panel (/admin/tienda): envio,
 * promocion e inventario/precios. Es codigo puro, sin servidor, porque lo usan
 * tanto el servidor como el navegador.
 *
 * Los valores de arranque salen de lib/commerce y lib/site. Lo que se guarda
 * en el panel solo los sobreescribe: sin base de datos el sitio sigue
 * funcionando con los valores del codigo.
 *
 * El dinero va en centavos, como en el resto de la tienda.
 */
import { commerce, type SecondUnitMode } from "@/lib/commerce";
import { sanitizeHtml } from "@/lib/rich-text";
import { products } from "@/lib/site";

export type PromoCopy = { title: string; body: string; cta: string };

/** Textos del hero del inicio. Vacio = el texto de fabrica (lib/dict). */
export const HERO_FIELDS = ["eyebrow", "title", "titleAccent", "body", "ctaPrimary", "ctaSecondary", "note"] as const;
export type HeroField = (typeof HERO_FIELDS)[number];
export type HeroCopy = Record<HeroField, string>;
export const EMPTY_HERO: HeroCopy = {
  eyebrow: "",
  title: "",
  titleAccent: "",
  body: "",
  ctaPrimary: "",
  ctaSecondary: "",
  note: "",
};

/** active = a la venta, soon = visible sin compra, draft = oculto en toda la tienda. */
export const PRODUCT_STATUSES = ["active", "soon", "draft"] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

/** Textos de un producto en un idioma. Lo que falta usa el texto de fabrica (lib/dict). */
export type ProductCopy = {
  name?: string;
  tagline?: string;
  /** Descripcion con formato, ya saneada por lib/rich-text. */
  bodyHtml?: string;
  ideal?: string;
  includes?: string[];
  specs?: Array<{ label: string; value: string }>;
  seoTitle?: string;
  metaDescription?: string;
  longTitle?: string;
  /** Parrafos separados por una linea en blanco. */
  longText?: string;
};

/** Lo que el panel cambia de un producto. Solo se guarda lo distinto al codigo. */
export type ProductOverride = {
  priceCents?: number;
  compareAtCents?: number | null;
  stock?: number;
  status?: ProductStatus;
  /** Seguir vendiendo con inventario en cero. */
  oversell?: boolean;
  /** Costo por pieza. PRIVADO: publicSettings lo quita, solo lo ve el panel. */
  costCents?: number;
  sku?: string;
  weightKg?: number | null;
  dimensions?: string;
  /** Fotos en orden; la primera es la principal. */
  gallery?: string[];
  copy?: { es?: ProductCopy; en?: ProductCopy };
};

export type StoreSettings = {
  shipping: {
    /** Costo de envio en centavos. 0 = envio gratis para todos. */
    flatCents: number;
    /** Desde que monto el envio es gratis. Solo cuenta si flatCents > 0. */
    freeFromCents: number;
    /** Promo de envio gratis sin minimo hasta esta fecha. null = sin promo. */
    freeUntil: string | null;
  };
  promo: {
    /** Fecha fin de la barra y la ventana emergente. null = sin fecha. */
    endsAt: string | null;
    bannerEnabled: boolean;
    bannerEs: string;
    bannerEn: string;
    popupEnabled: boolean;
    popupEs: PromoCopy;
    popupEn: PromoCopy;
  };
  products: Record<string, ProductOverride>;
  /** Cupones activos del checkout. Un cupon apagado o vencido no se acepta. */
  coupons: Array<{ code: string; percentOff: number; endsAt: string | null; enabled: boolean }>;
  hero: { es: HeroCopy; en: HeroCopy };
  /** Enlace de Mercado Libre por id de producto. Vacio = sin boton. */
  mercadoLibre: Record<string, string>;
  /** Promo Buen Fin (kit gratis y 10% con 2 equipos, 13 al 17 de noviembre). Encendida por defecto. */
  buenFin: { enabled: boolean };
  blackFriday: { enabled: boolean; code: string; percentOff: number; startsAt: string; endsAt: string };
  /** Navidad: % de descuento (en todos los equipos o solo en la 2ª unidad) + kit de regalo, entre dos fechas. */
  secondUnit: { enabled: boolean; appliesTo: SecondUnitMode; percentOff: number; startsAt: string; endsAt: string };
  checkout: {
    /** Pago corto: solo nombre y correo; Stripe pide dirección y teléfono en su pantalla. */
    short: boolean;
  };
};

export const DEFAULT_SETTINGS: StoreSettings = {
  shipping: { flatCents: 0, freeFromCents: 0, freeUntil: null },
  promo: {
    endsAt: "2026-11-30T23:59:59-06:00",
    bannerEnabled: true,
    bannerEs: "Hasta el 30 de noviembre: envío gratis en todos los modelos + 3 meses sin intereses",
    bannerEn: "Until November 30: free shipping on every model + 3 interest-free installments",
    popupEnabled: true,
    popupEs: {
      title: "Envío gratis a todo México",
      body: "Termina tu compra hoy: envío gratis en todos los modelos y hasta 3 meses sin intereses. Promoción válida hasta el 30 de noviembre.",
      cta: "Ver productos",
    },
    popupEn: {
      title: "Free shipping across Mexico",
      body: "Finish your order today: free shipping on every model and up to 3 months interest-free. Offer valid until November 30.",
      cta: "See products",
    },
  },
  products: {},
  coupons: [{ code: "BIENVENIDA5", percentOff: 5, endsAt: null, enabled: true }],
  hero: { es: EMPTY_HERO, en: EMPTY_HERO },
  mercadoLibre: {
    "hl-manual": "https://meli.la/1bTzKe5",
    "hl-wifi": "https://meli.la/33meSJu",
  },
  buenFin: { enabled: true },
  blackFriday: { ...commerce.blackFriday },
  secondUnit: { ...commerce.secondUnit },
  checkout: { short: true },
};

// Fotografia de lo que dice el codigo, para poder volver a el si el panel
// borra un ajuste (apply siempre parte de aqui, nunca acumula).
const BASE = {
  shipping: { ...commerce.shipping },
  products: Object.fromEntries(
    products.map((p) => [
      p.id,
      {
        priceCents: p.priceCents,
        compareAtCents: p.compareAtCents,
        stock: p.stock,
        status: (p.comingSoon ? "soon" : "active") as ProductStatus,
        sku: p.sku,
        weightKg: p.weightKg,
        dimensions: p.dimensions,
        image: p.image,
        gallery: [...p.gallery],
      },
    ]),
  ),
};

const int = (value: unknown, min: number, max: number, fallback: number) => {
  const n = Math.round(Number(value));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};
const text = (value: unknown, fallback: string, max = 400) =>
  typeof value === "string" ? value.trim().slice(0, max) : fallback;
const date = (value: unknown, fallback: string | null) => {
  if (value === null || value === "") return null;
  if (typeof value !== "string") return fallback;
  return Number.isNaN(Date.parse(value)) ? fallback : value;
};
const copy = (value: unknown, fallback: PromoCopy): PromoCopy => {
  const v = (value ?? {}) as Record<string, unknown>;
  return { title: text(v.title, fallback.title, 90), body: text(v.body, fallback.body, 300), cta: text(v.cta, fallback.cta, 40) };
};

/** Solo se aceptan enlaces https de Mercado Libre. */
export function isMercadoLibreUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && /(^|\.)(meli\.la|mercadolibre\.com(\.mx)?)$/.test(url.hostname);
  } catch {
    return false;
  }
}

const heroCopy = (value: unknown): HeroCopy => {
  const v = (value ?? {}) as Record<string, unknown>;
  const out = { ...EMPTY_HERO };
  for (const field of HERO_FIELDS) out[field] = text(v[field], "", field === "body" ? 400 : 120);
  return out;
};

/** Solo fotos del propio sitio: las del repositorio o las subidas desde el panel. */
export const isProductImage = (value: unknown): value is string =>
  typeof value === "string" &&
  (/^\/media\/(?:[\w-]+\/)*[\w-]+\.(webp|png|jpe?g|avif)$/.test(value) || /^\/api\/media\/[a-f0-9]{24}\.(webp|png|jpg)$/.test(value));

const productCopy = (value: unknown): ProductCopy => {
  const v = (value ?? {}) as Record<string, unknown>;
  const out: ProductCopy = {};
  const limits = { name: 90, tagline: 140, ideal: 300, seoTitle: 90, metaDescription: 320, longTitle: 140, longText: 8000 } as const;
  for (const key of Object.keys(limits) as Array<keyof typeof limits>) {
    const clean = text(v[key], "", limits[key]);
    if (clean) out[key] = clean;
  }
  const html = typeof v.bodyHtml === "string" ? sanitizeHtml(v.bodyHtml) : "";
  if (html) out.bodyHtml = html;
  if (Array.isArray(v.includes)) {
    const list = v.includes.map((item) => text(item, "", 200)).filter(Boolean).slice(0, 30);
    if (list.length) out.includes = list;
  }
  if (Array.isArray(v.specs)) {
    const list = v.specs
      .map((item) => ({ label: text(item?.label, "", 80), value: text(item?.value, "", 200) }))
      .filter((item) => item.label && item.value)
      .slice(0, 30);
    if (list.length) out.specs = list;
  }
  return out;
};

/** Acepta lo que venga (el panel o la base) y devuelve algo seguro de usar. */
export function sanitizeSettings(input: unknown): StoreSettings {
  const raw = (input ?? {}) as Record<string, Record<string, unknown> | undefined>;
  const d = DEFAULT_SETTINGS;
  const shipping = raw.shipping ?? {};
  const promo = raw.promo ?? {};

  const out: StoreSettings = {
    shipping: {
      flatCents: int(shipping.flatCents, 0, 500_000, d.shipping.flatCents),
      freeFromCents: int(shipping.freeFromCents, 0, 50_000_000, d.shipping.freeFromCents),
      freeUntil: date(shipping.freeUntil, d.shipping.freeUntil),
    },
    promo: {
      endsAt: date(promo.endsAt, d.promo.endsAt),
      bannerEnabled: promo.bannerEnabled === undefined ? d.promo.bannerEnabled : Boolean(promo.bannerEnabled),
      bannerEs: text(promo.bannerEs, d.promo.bannerEs, 200),
      bannerEn: text(promo.bannerEn, d.promo.bannerEn, 200),
      popupEnabled: promo.popupEnabled === undefined ? d.promo.popupEnabled : Boolean(promo.popupEnabled),
      popupEs: copy(promo.popupEs, d.promo.popupEs),
      popupEn: copy(promo.popupEn, d.promo.popupEn),
    },
    products: {},
    coupons: d.coupons,
    mercadoLibre: { ...d.mercadoLibre },
    hero: { es: heroCopy(raw.hero?.es), en: heroCopy(raw.hero?.en) },
    buenFin: { enabled: raw.buenFin?.enabled === undefined ? d.buenFin.enabled : Boolean(raw.buenFin.enabled) },
    blackFriday: {
      enabled: raw.blackFriday?.enabled === undefined ? d.blackFriday.enabled : Boolean(raw.blackFriday.enabled),
      code:
        text(raw.blackFriday?.code, d.blackFriday.code).toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 24) ||
        d.blackFriday.code,
      percentOff: int(raw.blackFriday?.percentOff, 1, 90, d.blackFriday.percentOff),
      startsAt: date(raw.blackFriday?.startsAt, d.blackFriday.startsAt) ?? d.blackFriday.startsAt,
      endsAt: date(raw.blackFriday?.endsAt, d.blackFriday.endsAt) ?? d.blackFriday.endsAt,
    },
    // Ajustes guardados antes de que existiera appliesTo son la promo vieja (15% en la
    // 2ª unidad): se ignoran y toma la del código (10% en todo, acordada el 16 dic).
    secondUnit:
      raw.secondUnit && (raw.secondUnit.appliesTo === "all" || raw.secondUnit.appliesTo === "second")
        ? {
            enabled: raw.secondUnit.enabled === undefined ? d.secondUnit.enabled : Boolean(raw.secondUnit.enabled),
            appliesTo: raw.secondUnit.appliesTo as SecondUnitMode,
            percentOff: int(raw.secondUnit.percentOff, 1, 90, d.secondUnit.percentOff),
            startsAt: date(raw.secondUnit.startsAt, d.secondUnit.startsAt) ?? d.secondUnit.startsAt,
            endsAt: date(raw.secondUnit.endsAt, d.secondUnit.endsAt) ?? d.secondUnit.endsAt,
          }
        : { ...d.secondUnit },
    checkout: { short: raw.checkout?.short === undefined ? d.checkout.short : Boolean(raw.checkout.short) },
  };

  if (raw.mercadoLibre) {
    out.mercadoLibre = {};
    for (const product of products) {
      const link = text(raw.mercadoLibre[product.id], "", 600);
      if (isMercadoLibreUrl(link)) out.mercadoLibre[product.id] = link;
    }
  }

  if (Array.isArray(raw.coupons)) {
    const seen = new Set<string>();
    out.coupons = [];
    for (const item of raw.coupons as unknown as Array<Record<string, unknown>>) {
      const code = typeof item?.code === "string" ? item.code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 24) : "";
      if (!code || seen.has(code)) continue;
      seen.add(code);
      out.coupons.push({
        code,
        percentOff: int(item.percentOff, 1, 90, 5),
        endsAt: date(item.endsAt, null),
        enabled: item.enabled === undefined ? true : Boolean(item.enabled),
      });
      if (out.coupons.length >= 20) break;
    }
  }

  const items = (raw.products ?? {}) as Record<string, Record<string, unknown> | undefined>;
  for (const product of products) {
    const item = items[product.id];
    if (!item) continue;
    const entry: StoreSettings["products"][string] = {};
    if (item.priceCents !== undefined) entry.priceCents = int(item.priceCents, 0, 100_000_000, product.priceCents);
    if (item.compareAtCents !== undefined) {
      entry.compareAtCents = item.compareAtCents === null ? null : int(item.compareAtCents, 0, 100_000_000, 0) || null;
    }
    if (item.stock !== undefined) entry.stock = int(item.stock, 0, 100_000, product.stock);
    if (PRODUCT_STATUSES.includes(item.status as ProductStatus)) entry.status = item.status as ProductStatus;
    if (item.oversell) entry.oversell = true;
    if (item.costCents !== undefined) entry.costCents = int(item.costCents, 0, 100_000_000, 0);
    if (text(item.sku, "", 60)) entry.sku = text(item.sku, "", 60);
    if (item.weightKg === null) entry.weightKg = null;
    else if (Number(item.weightKg) > 0) entry.weightKg = Math.min(1000, Math.round(Number(item.weightKg) * 1000) / 1000);
    if (typeof item.dimensions === "string") entry.dimensions = text(item.dimensions, "", 80);
    if (Array.isArray(item.gallery)) {
      const gallery = [...new Set(item.gallery.filter(isProductImage))].slice(0, 20);
      if (gallery.length) entry.gallery = gallery;
    }
    const copies = (item.copy ?? {}) as Record<string, unknown>;
    const es = productCopy(copies.es);
    const en = productCopy(copies.en);
    if (Object.keys(es).length || Object.keys(en).length) entry.copy = { es, en };
    out.products[product.id] = entry;
  }
  return out;
}

/** Piezas que se pueden pedir de un producto agotado que se sigue vendiendo. */
const OVERSELL_STOCK = 99;

/** Lo que viaja al navegador: sin costos y sin textos, que ya van en la pagina. */
export function publicSettings(settings: StoreSettings): StoreSettings {
  return {
    ...settings,
    products: Object.fromEntries(
      Object.entries(settings.products).map(([id, item]) => {
        const visible = { ...item };
        delete visible.costCents;
        delete visible.copy;
        return [id, visible];
      }),
    ),
  };
}

/**
 * Pone los ajustes en `commerce` y `products`, que es de donde lee todo el
 * sitio. Siempre parte de los valores del codigo, asi que es idempotente y
 * quitar un ajuste en el panel lo devuelve a su valor original.
 */
export function applySettings(settings: StoreSettings) {
  commerce.shipping.flatCents = settings.shipping.flatCents;
  commerce.shipping.freeFromCents = settings.shipping.freeFromCents;
  commerce.shipping.freeUntil = settings.shipping.freeUntil;
  commerce.buenFin.enabled = settings.buenFin.enabled;
  Object.assign(commerce.blackFriday, settings.blackFriday);
  Object.assign(commerce.secondUnit, settings.secondUnit);

  commerce.coupons = settings.coupons
    .filter((coupon) => coupon.enabled)
    .map(({ code, percentOff, endsAt }) => ({ code, percentOff, endsAt }));

  for (const product of products) {
    product.mercadoLibreUrl = settings.mercadoLibre[product.id] ?? "";
    const base = BASE.products[product.id];
    const over = settings.products[product.id] ?? {};
    product.priceCents = over.priceCents ?? base.priceCents;
    const compareAt = over.compareAtCents === undefined ? base.compareAtCents : over.compareAtCents;
    // Un precio tachado menor al precio no es una oferta: no se muestra.
    product.compareAtCents = compareAt && compareAt > product.priceCents ? compareAt : null;
    const status = over.status ?? base.status;
    product.hidden = status === "draft";
    product.comingSoon = status === "soon";
    product.buyable = status === "active";
    // Sin venta no hay inventario: asi el carrito y el cobro lo rechazan solos.
    const stock = over.stock ?? base.stock;
    product.stock = status !== "active" ? 0 : stock <= 0 && over.oversell ? OVERSELL_STOCK : stock;
    product.sku = over.sku ?? base.sku;
    product.weightKg = over.weightKg === undefined ? base.weightKg : over.weightKg;
    product.dimensions = over.dimensions === undefined ? base.dimensions : over.dimensions || null;
    product.gallery = over.gallery ?? base.gallery;
    product.image = over.gallery?.[0] ?? base.image;
  }
}

/** Para el panel: lo que dice el codigo, sin ajustes. */
export const CODE_DEFAULTS = BASE;

/** true mientras la fecha no haya pasado (o no haya fecha). */
export const notExpired = (endsAt: string | null, now = Date.now()) =>
  endsAt === null || new Date(endsAt).getTime() > now;
