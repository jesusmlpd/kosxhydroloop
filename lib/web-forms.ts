/**
 * Formularios Web: copia en la base de cada formulario del sitio (contacto y
 * PURA AGUA) y registro de los clics a WhatsApp con su codigo de referencia.
 *
 * Los formularios siguen llegando por correo (FormSubmit); esto es el respaldo
 * para que ningun mensaje se pierda si el correo falla o cae en spam.
 *
 * WhatsApp: cada visita recibe un codigo corto (por ejemplo "H7K2Q") que viaja
 * al final del mensaje precargado. Cuando llega el chat, se busca el codigo en
 * el panel y se ve de que anuncio, pagina y boton vino.
 */
import { randomUUID } from "crypto";
import { kv, kvAvailable } from "@/lib/kv";

const FORM_INDEX = "form:index";
const formKey = (id: string) => `form:${id}`;
const WA_INDEX = "wa:index";
const waKey = (code: string) => `wa:${code}`;

export const WA_CODE = /^[2-9A-HJ-NP-Z]{5}$/;

const clip = (value: unknown, max: number) => String(value ?? "").trim().slice(0, max);

/** De donde venia la visita (lo manda el navegador; se limpia aqui). */
export type VisitContext = {
  source: string;
  campaign: string;
  content: string;
  device: "m" | "d" | "";
  page: string;
};

export function cleanContext(raw: unknown): VisitContext {
  const value = (raw ?? {}) as Record<string, unknown>;
  const device = value.device === "m" || value.device === "d" ? value.device : "";
  return {
    source: clip(value.source, 30).replace(/[^\w.-]/g, "") || "directo",
    campaign: clip(value.campaign, 40),
    content: clip(value.content, 40),
    device,
    page: clip(value.page, 120).replace(/[?#].*$/, ""),
  };
}

export type WebForm = {
  id: string;
  kind: "contacto" | "pura-agua";
  at: number;
  name: string;
  email: string;
  phone: string;
  type: string;
  message: string;
  locale: string;
  /** Si el aviso por correo salio bien. */
  emailed: boolean;
  context: VisitContext;
};

export async function saveForm(input: Omit<WebForm, "id" | "at" | "emailed">): Promise<string | null> {
  if (!kvAvailable()) return null;
  const at = Date.now();
  const id = `${at.toString(36)}-${randomUUID().slice(0, 8)}`;
  const form: WebForm = {
    id,
    at,
    emailed: false,
    kind: input.kind,
    name: clip(input.name, 120),
    email: clip(input.email, 160).toLowerCase(),
    phone: clip(input.phone, 40),
    type: clip(input.type, 80),
    message: clip(input.message, 4000),
    locale: input.locale === "en" ? "en" : "es",
    context: input.context,
  };
  await kv.set(formKey(id), JSON.stringify(form));
  await kv.zadd(FORM_INDEX, at, id);
  return id;
}

export async function markEmailed(id: string | null) {
  if (!id) return;
  const raw = await kv.get(formKey(id));
  if (!raw) return;
  await kv.set(formKey(id), JSON.stringify({ ...(JSON.parse(raw) as WebForm), emailed: true }));
}

export async function listForms(limit = 300): Promise<WebForm[]> {
  if (!kvAvailable()) return [];
  const ids = await kv.zrevrange(FORM_INDEX, limit);
  const rows = await kv.mget(ids.map(formKey));
  return rows.flatMap((raw) => (raw ? [JSON.parse(raw) as WebForm] : []));
}

export async function deleteForm(id: string) {
  if (!/^[a-z0-9]+-[a-f0-9]{8}$/.test(id) || !kvAvailable()) return false;
  await kv.del(formKey(id));
  await kv.zrem(FORM_INDEX, id);
  return true;
}

export type WaClick = { at: number; origin: string; page: string };

export type WaVisit = {
  code: string;
  first: number;
  last: number;
  clicks: WaClick[];
  context: VisitContext;
};

/** Un clic a WhatsApp. Una visita conserva su codigo; los clics se acumulan (max 20). */
export async function recordWaClick(input: { code: string; origin: string; context: VisitContext }) {
  if (!kvAvailable() || !WA_CODE.test(input.code)) return;
  const at = Date.now();
  const raw = await kv.get(waKey(input.code));
  const previous = raw ? (JSON.parse(raw) as WaVisit) : null;
  const click: WaClick = { at, origin: clip(input.origin, 30), page: input.context.page };
  const visit: WaVisit = {
    code: input.code,
    first: previous?.first ?? at,
    last: at,
    clicks: [...(previous?.clicks ?? []), click].slice(-20),
    // La fuente y la campana son las del primer clic: es la que trajo a la persona.
    context: previous?.context ?? input.context,
  };
  await kv.set(waKey(input.code), JSON.stringify(visit));
  await kv.zadd(WA_INDEX, at, input.code);
}

export async function listWaVisits(limit = 500): Promise<WaVisit[]> {
  if (!kvAvailable()) return [];
  const codes = await kv.zrevrange(WA_INDEX, limit);
  const rows = await kv.mget(codes.map(waKey));
  return rows.flatMap((raw) => (raw ? [JSON.parse(raw) as WaVisit] : []));
}

/**
 * Clics de contacto fuera de WhatsApp: llamadas (tel:), correos (mailto:),
 * Mercado Libre y sitios de distribuidores. Sirven para preguntar a cada punto
 * de venta por las ventas que no pasan por la tienda.
 */
const CLICK_INDEX = "click:index";
const clickKey = (id: string) => `click:${id}`;

export const CLICK_KINDS = ["llamada", "correo", "mercado-libre", "distribuidor", "externo"] as const;
export type ClickKind = (typeof CLICK_KINDS)[number];

export type ContactClick = {
  id: string;
  at: number;
  kind: ClickKind;
  /** A quien: nombre del distribuidor o texto del enlace. */
  label: string;
  /** Numero, correo o dominio (sin rutas ni parametros). */
  target: string;
  /** Codigo de la visita, el mismo de WhatsApp: une todos los clics de una persona. */
  ref: string;
  context: VisitContext;
};

export async function recordClick(input: { kind: string; label: string; target: string; ref: string; context: VisitContext }) {
  if (!kvAvailable()) return;
  const kind = (CLICK_KINDS as readonly string[]).includes(input.kind) ? (input.kind as ClickKind) : "externo";
  const at = Date.now();
  const id = `${at.toString(36)}-${randomUUID().slice(0, 8)}`;
  const click: ContactClick = {
    id,
    at,
    kind,
    label: clip(input.label, 80),
    target: clip(input.target, 120),
    ref: WA_CODE.test(input.ref) ? input.ref : "",
    context: input.context,
  };
  await kv.set(clickKey(id), JSON.stringify(click));
  await kv.zadd(CLICK_INDEX, at, id);
}

export async function listClicks(limit = 1000): Promise<ContactClick[]> {
  if (!kvAvailable()) return [];
  const ids = await kv.zrevrange(CLICK_INDEX, limit);
  const rows = await kv.mget(ids.map(clickKey));
  return rows.flatMap((raw) => (raw ? [JSON.parse(raw) as ContactClick] : []));
}
