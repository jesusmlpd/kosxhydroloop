/**
 * Medicion propia del embudo: contadores diarios en Redis, sin datos
 * personales. Las ventas no se miden aqui, salen de Stripe (lib/admin-data).
 *
 * Claves: st:{dia}:{evento} y st:{dia}:{evento}:{detalle}, donde dia es la
 * fecha del Centro de Mexico (YYYY-MM-DD).
 */
import { dayFromMs } from "@/lib/date-range";
import { kv, kvAvailable } from "@/lib/kv";

/** session = visita nueva; el resto es el embudo. */
export const EVENTS = ["session", "view_product", "add_to_cart", "checkout"] as const;
export type StatEvent = (typeof EVENTS)[number];

const TTL = 400 * 24 * 3600;
const slug = (value: unknown, max = 40) =>
  typeof value === "string" ? value.toLowerCase().replace(/[^a-z0-9_.-]/g, "").slice(0, max) : "";

/** Fuentes agrupadas: asi se pueden leer todas con un solo MGET, sin listar claves. */
export const SOURCES = ["directo", "meta", "google", "whatsapp", "tiktok", "correo", "otros"] as const;
export type Source = (typeof SOURCES)[number];
export const SOURCE_LABEL: Record<Source, string> = {
  directo: "Directo",
  meta: "Facebook e Instagram",
  google: "Google",
  whatsapp: "WhatsApp",
  tiktok: "TikTok",
  correo: "Correo",
  otros: "Otros sitios",
};

export function bucketSource(raw: unknown): Source {
  const value = slug(raw, 60);
  if (!value || value === "directo") return "directo";
  if (/facebook|instagram|^fb$|^ig$|meta|fbclid/.test(value)) return "meta";
  if (/google|goog|gclid|bing|duckduckgo/.test(value)) return "google";
  if (/whatsapp|wa\.me/.test(value)) return "whatsapp";
  if (/tiktok/.test(value)) return "tiktok";
  if (/recovery|email|correo|mail/.test(value)) return "correo";
  return "otros";
}

export async function recordEvent(input: { event: string; product?: unknown; source?: unknown; now?: number }) {
  if (!kvAvailable() || !EVENTS.includes(input.event as StatEvent)) return false;
  const day = dayFromMs(input.now ?? Date.now());
  const base = `st:${day}:${input.event}`;
  const writes = [kv.incr(base)];
  const product = slug(input.product);
  if (product && input.event !== "session") writes.push(kv.incr(`${base}:p:${product}`));
  // La fuente solo se cuenta al abrir la visita, para medir de donde llega la gente.
  if (input.event === "session") writes.push(kv.incr(`${base}:s:${bucketSource(input.source)}`));
  await Promise.all(writes);
  return true;
}

export type DayStats = { day: string } & Record<StatEvent, number>;

/** Totales por dia del rango (ambos incluidos, YYYY-MM-DD). */
export async function loadDailyStats(days: string[]): Promise<DayStats[]> {
  if (!kvAvailable() || !days.length) return days.map((day) => ({ day, session: 0, view_product: 0, add_to_cart: 0, checkout: 0 }));
  const keys = days.flatMap((day) => EVENTS.map((event) => `st:${day}:${event}`));
  const values = await kv.mget(keys);
  return days.map((day, i) => {
    const row = { day } as DayStats;
    EVENTS.forEach((event, j) => {
      row[event] = Number(values[i * EVENTS.length + j] ?? 0);
    });
    return row;
  });
}

/** Visitas por fuente en el rango. */
export async function loadSources(days: string[]): Promise<Array<{ source: Source; sessions: number }>> {
  const totals = SOURCES.map((source) => ({ source, sessions: 0 }));
  if (!kvAvailable() || !days.length) return totals;
  const keys = days.flatMap((day) => SOURCES.map((source) => `st:${day}:session:s:${source}`));
  const values = await kv.mget(keys);
  values.forEach((value, i) => {
    totals[i % SOURCES.length].sessions += Number(value ?? 0);
  });
  return totals.sort((a, b) => b.sessions - a.sessions);
}

/**
 * Comportamiento en la ficha de producto (lo que Clarity no entrega como dato):
 * visitas a la ficha, profundidad de scroll, si llego al boton de compra y clics
 * a WhatsApp y Mercado Libre. Cada evento se cuenta por dispositivo (m/d) y por
 * fuente, para comparar el trafico de anuncios contra el resto.
 *
 * Claves: st:{dia}:b:{evento}:v:{m|d} y st:{dia}:b:{evento}:s:{fuente}.
 */
/** Ficha de producto. */
export const PDP_BEHAVIOR = ["pdp_view", "scroll_25", "scroll_50", "scroll_75", "scroll_100", "buy_seen", "wa_click", "ml_click"] as const;
/** Portada: visitas al inicio y clics a los dos botones del hero. */
export const HOME_BEHAVIOR = ["home_view", "hero_buy_click", "hero_wa_click"] as const;
export const BEHAVIOR = [...PDP_BEHAVIOR, ...HOME_BEHAVIOR] as const;
export type BehaviorEvent = (typeof BEHAVIOR)[number];
export const BEHAVIOR_LABEL: Record<BehaviorEvent, string> = {
  pdp_view: "Abrieron la ficha de producto",
  scroll_25: "Bajaron al 25% de la página",
  scroll_50: "Bajaron al 50%",
  scroll_75: "Bajaron al 75%",
  scroll_100: "Llegaron al final",
  buy_seen: "Vieron el botón de comprar",
  wa_click: "Tocaron WhatsApp",
  ml_click: "Tocaron Mercado Libre",
  home_view: "Abrieron el inicio",
  hero_buy_click: "Tocaron Comprar en la portada",
  hero_wa_click: "Tocaron WhatsApp en la portada",
};
export const DEVICES = ["m", "d"] as const;
export type Device = (typeof DEVICES)[number];

export async function recordBehavior(input: { event: unknown; device: unknown; source: unknown }) {
  if (!kvAvailable() || !BEHAVIOR.includes(input.event as BehaviorEvent)) return false;
  const day = dayFromMs(Date.now());
  const base = `st:${day}:b:${input.event}`;
  const device: Device = input.device === "m" ? "m" : "d";
  await Promise.all([kv.incr(`${base}:v:${device}`), kv.incr(`${base}:s:${bucketSource(input.source)}`)]);
  return true;
}

export type BehaviorStats = Record<BehaviorEvent, { m: number; d: number; sources: Record<Source, number> }>;

export async function loadBehavior(days: string[]): Promise<BehaviorStats> {
  const empty = () => Object.fromEntries(SOURCES.map((s) => [s, 0])) as Record<Source, number>;
  const out = Object.fromEntries(BEHAVIOR.map((e) => [e, { m: 0, d: 0, sources: empty() }])) as BehaviorStats;
  if (!kvAvailable() || !days.length) return out;
  const keys: string[] = [];
  const slots: Array<(n: number) => void> = [];
  for (const day of days) {
    for (const event of BEHAVIOR) {
      for (const device of DEVICES) {
        keys.push(`st:${day}:b:${event}:v:${device}`);
        slots.push((n) => (out[event][device] += n));
      }
      for (const source of SOURCES) {
        keys.push(`st:${day}:b:${event}:s:${source}`);
        slots.push((n) => (out[event].sources[source] += n));
      }
    }
  }
  for (let i = 0; i < keys.length; i += 500) {
    const values = await kv.mget(keys.slice(i, i + 500));
    values.forEach((value, j) => slots[i + j](Number(value ?? 0)));
  }
  return out;
}

export { TTL as STATS_TTL };
