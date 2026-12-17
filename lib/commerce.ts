/**
 * Reglas de la tienda en un solo lugar: envio, impuestos, urgencia y cupones.
 *
 * Todo el dinero se maneja en centavos y como entero. Nunca en flotante, que
 * es como se acaban cobrando 1,299.9999999 pesos.
 *
 * PLACEHOLDER: los montos y las fechas son de arranque. Ver PLACEHOLDERS.md.
 */
export const commerce = {
  currency: "MXN" as const,

  /** En Mexico el precio de mostrador ya trae IVA, asi que no se suma aparte. */
  pricesIncludeTax: true,
  taxRate: 0.16,

  /**
   * Envio gratis a todo Mexico: flatCents en 0. El panel (/admin/tienda) puede
   * ponerle costo, un minimo para envio gratis o una fecha de envio gratis.
   */
  shipping: {
    flatCents: 0,
    freeFromCents: 0,
    freeUntil: null as string | null,
  },

  /**
   * Buen Fin 2026: con 1 o más equipos va un kit de instalación de regalo (se
   * empaca, no es una línea del carrito) y con 2 o más equipos, 10% de descuento
   * en los equipos. Solo dentro de la ventana de fechas y con el interruptor del
   * panel encendido.
   */
  buenFin: {
    enabled: true,
    startsAt: "2026-11-13T00:00:00-06:00",
    endsAt: "2026-11-17T23:59:59-06:00",
    minUnitsForDiscount: 2,
    percentOff: 10,
  },

  /** Meses sin intereses que se anuncian: hasta 6 (activado en Stripe el 10 dic 2026; antes solo 3). */
  msiMonths: 6,

  /**
   * Black Friday + Cyber Monday 2026: cupón que solo vale dentro de la ventana y
   * con el interruptor del panel encendido. Se edita en el panel.
   */
  blackFriday: {
    enabled: true,
    code: "BLACK10",
    percentOff: 10,
    startsAt: "2026-11-27T00:00:00-06:00",
    endsAt: "2026-11-30T23:59:59-06:00",
  },

  /**
   * Navidad 2026: descuento y kit de instalación de regalo por equipo. No se
   * suma a un cupón: se aplica el que más le convenga al cliente. Se edita en el panel.
   * appliesTo "all": desde 1 equipo, % en todos los equipos (junta del 16 dic).
   * appliesTo "second": con 2 o más, % solo en la segunda unidad (la más barata de cada par).
   */
  secondUnit: {
    enabled: true,
    appliesTo: "all" as SecondUnitMode,
    percentOff: 10,
    startsAt: "2026-12-10T00:00:00-06:00",
    endsAt: "2026-12-19T23:59:59-06:00",
  },

  /** Reserva del carrito. En minutos. Poner 0 la apaga. */
  reservation: {
    minutes: 15,
    /** false = al vencer solo avisa, no le borra el carrito a nadie. */
    clearOnExpire: false,
  },

  /** Promocion con fecha real de fin. Poner endsAt en null la apaga. */
  promo: {
    code: "AGUA10",
    percentOff: 10,
    endsAt: "2026-09-07T23:59:59-06:00" as string | null,
  },

  /** Debajo de este inventario se avisa que queda poco. */
  lowStockThreshold: 10,
  /** Debajo de este inventario se muestra la barra de disponibilidad. */
  stockBarThreshold: 15,

  /** Interruptores de cada mecanismo de urgencia. */
  urgency: {
    offerCountdown: true,
    cartReservation: true,
    lowStock: true,
    freeShippingBar: true,
    socialProof: true,
  },

  /**
   * Prueba social SIMULADA. Los "viendo ahora" y los avisos de compra son
   * cifras generadas, no telemetria real: el cliente lo pidio asi mientras
   * no exista analitica conectada. Cuando haya datos reales, este bloque es
   * el unico lugar que hay que recablear, o poner urgency.socialProof en
   * false y desaparece todo.
   */
  socialProof: {
    /** Rango de "personas viendo ahora" por producto. */
    viewersMin: 3,
    viewersMax: 9,
    /** Toasts de "alguien agrego al carrito": cadencia y tope por visita. */
    toastFirstMs: 12000,
    toastEveryMs: 28000,
    toastMaxPerSession: 4,
  },

  /** Cupones extra al de la promo. El de la promo entra solo. */
  coupons: [{ code: "BIENVENIDA5", percentOff: 5, endsAt: null }] as Array<{
    code: string;
    percentOff: number;
    endsAt: string | null;
  }>,
};

export type SecondUnitMode = "all" | "second";

export function formatMoney(cents: number, locale: string, currency: string = commerce.currency) {
  return new Intl.NumberFormat(locale === "en" ? "en-US" : "es-MX", {
    style: "currency",
    currency,
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

export type CartLine = { id: string; qty: number };

export type PricedLine = {
  id: string;
  slug: string;
  qty: number;
  unitCents: number;
  compareAtCents: number | null;
  lineCents: number;
};

export type Totals = {
  lines: PricedLine[];
  itemCount: number;
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  freeShippingMissingCents: number;
  taxIncludedCents: number;
  totalCents: number;
  couponCode: string | null;
  /** Kits de instalación de regalo (Buen Fin): uno por equipo. 0 fuera de la promo. */
  giftKits: number;
};

/** Cupon valido, en mayusculas, o null. El de una promo vencida no cuenta. */
export function findCoupon(code: string | null | undefined, now: number) {
  if (!code) return null;
  const wanted = code.trim().toUpperCase();
  if (!wanted) return null;

  if (wanted === commerce.blackFriday.code) {
    return blackFridayLive(now) ? { code: wanted, percentOff: commerce.blackFriday.percentOff } : null;
  }

  const promoLive =
    commerce.promo.endsAt === null || new Date(commerce.promo.endsAt).getTime() > now;
  if (promoLive && wanted === commerce.promo.code) {
    return { code: commerce.promo.code, percentOff: commerce.promo.percentOff };
  }

  const found = commerce.coupons.find((coupon) => coupon.code === wanted);
  if (!found || (found.endsAt !== null && new Date(found.endsAt).getTime() <= now)) return null;
  return found;
}

/**
 * Unica fuente de la verdad para los totales. La usa el carrito en el
 * navegador y tambien el servidor antes de cobrar: el cliente manda ids y
 * cantidades, jamas precios.
 */
export function priceCart(
  lines: CartLine[],
  catalog: Array<{
    id: string;
    slug: string;
    priceCents: number;
    compareAtCents?: number | null;
    stock: number;
    accessory?: boolean;
  }>,
  options: { couponCode?: string | null; now?: number } = {},
): Totals {
  const now = options.now ?? Date.now();

  const priced: PricedLine[] = [];
  for (const line of lines) {
    const product = catalog.find((item) => item.id === line.id);
    if (!product) continue;
    // El tope es el inventario: nadie compra 40 piezas de algo que tiene 3.
    const qty = Math.max(0, Math.min(line.qty, product.stock));
    if (qty === 0) continue;
    priced.push({
      id: product.id,
      slug: product.slug,
      qty,
      unitCents: product.priceCents,
      compareAtCents: product.compareAtCents ?? null,
      lineCents: product.priceCents * qty,
    });
  }

  const subtotalCents = priced.reduce((sum, line) => sum + line.lineCents, 0);
  const coupon = findCoupon(options.couponCode, now);
  const couponDiscount = coupon ? Math.round((subtotalCents * coupon.percentOff) / 100) : 0;

  // Buen Fin: los equipos son lo que no es accesorio. El descuento no se suma al
  // del cupón: se aplica el que más le convenga al cliente.
  const isEquipment = (id: string) => catalog.find((item) => item.id === id)?.accessory !== true;
  const equipmentUnits = priced.filter((line) => isEquipment(line.id)).reduce((sum, line) => sum + line.qty, 0);
  const equipmentCents = priced.filter((line) => isEquipment(line.id)).reduce((sum, line) => sum + line.lineCents, 0);
  const promoLive = buenFinLive(now);
  const buenFinDiscount =
    promoLive && equipmentUnits >= commerce.buenFin.minUnitsForDiscount
      ? Math.round((equipmentCents * commerce.buenFin.percentOff) / 100)
      : 0;
  // Navidad: en "all", el % va en todos los equipos desde 1. En "second", con n
  // equipos la mitad (hacia abajo) de las unidades más baratas lleva el descuento.
  const christmasLive = secondUnitLive(now);
  let secondUnitDiscount = 0;
  if (christmasLive && commerce.secondUnit.appliesTo === "all" && equipmentUnits >= 1) {
    secondUnitDiscount = Math.round((equipmentCents * commerce.secondUnit.percentOff) / 100);
  } else if (christmasLive && equipmentUnits >= 2) {
    const unitPrices = priced
      .filter((line) => isEquipment(line.id))
      .flatMap((line) => Array.from({ length: line.qty }, () => line.unitCents))
      .sort((a, b) => a - b);
    const discounted = unitPrices.slice(0, Math.floor(unitPrices.length / 2));
    const base = discounted.reduce((sum, cents) => sum + cents, 0);
    secondUnitDiscount = Math.round((base * commerce.secondUnit.percentOff) / 100);
  }
  const bestPromo = Math.max(buenFinDiscount, secondUnitDiscount);
  const usePromo = bestPromo > couponDiscount;
  const useBuenFin = usePromo && buenFinDiscount >= secondUnitDiscount;
  const discountCents = usePromo ? bestPromo : couponDiscount;
  const giftKits = promoLive || christmasLive ? equipmentUnits : 0;
  const afterDiscount = subtotalCents - discountCents;

  const freeShippingPromo =
    commerce.shipping.freeUntil !== null && new Date(commerce.shipping.freeUntil).getTime() > now;
  const qualifies =
    commerce.shipping.flatCents <= 0 ||
    freeShippingPromo ||
    afterDiscount >= commerce.shipping.freeFromCents;
  const shippingCents = afterDiscount === 0 ? 0 : qualifies ? 0 : commerce.shipping.flatCents;
  const freeShippingMissingCents = qualifies
    ? 0
    : Math.max(0, commerce.shipping.freeFromCents - afterDiscount);

  const totalCents = afterDiscount + shippingCents;
  // El IVA ya viene dentro del precio, asi que se desglosa hacia atras.
  const taxIncludedCents = commerce.pricesIncludeTax
    ? Math.round(totalCents - totalCents / (1 + commerce.taxRate))
    : 0;

  return {
    lines: priced,
    itemCount: priced.reduce((sum, line) => sum + line.qty, 0),
    subtotalCents,
    discountCents,
    shippingCents,
    freeShippingMissingCents,
    taxIncludedCents,
    totalCents,
    couponCode: usePromo ? (useBuenFin ? "BUENFIN" : "NAVIDAD") : (coupon?.code ?? null),
    giftKits,
  };
}

/** true dentro de la ventana del Buen Fin y con el interruptor del panel encendido. */
export function buenFinLive(now = Date.now()) {
  const { enabled, startsAt, endsAt } = commerce.buenFin;
  return enabled && now >= new Date(startsAt).getTime() && now <= new Date(endsAt).getTime();
}

/** true mientras dure la promo de envio gratis sin minimo. */
export function freeShippingPromoLive(now = Date.now()) {
  return commerce.shipping.freeUntil !== null && new Date(commerce.shipping.freeUntil).getTime() > now;
}

/** Milisegundos que faltan para el fin de la promo, o null si no hay. */
export function promoRemaining(now = Date.now()) {
  if (!commerce.promo.endsAt) return null;
  const remaining = new Date(commerce.promo.endsAt).getTime() - now;
  return remaining > 0 ? remaining : null;
}

/** true dentro de la ventana de Black Friday y con el interruptor del panel encendido. */
export function blackFridayLive(now = Date.now()) {
  const { enabled, startsAt, endsAt } = commerce.blackFriday;
  return enabled && now >= new Date(startsAt).getTime() && now <= new Date(endsAt).getTime();
}

/** true dentro de la ventana de Navidad (segunda unidad + kit) y con el interruptor del panel encendido. */
export function secondUnitLive(now = Date.now()) {
  const { enabled, startsAt, endsAt } = commerce.secondUnit;
  return enabled && now >= new Date(startsAt).getTime() && now <= new Date(endsAt).getTime();
}
