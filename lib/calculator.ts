/**
 * Calculadora de ahorro (hydroloop.com.mx/calculadora.html).
 *
 * Los calculos llegan por correo (FormSubmit) a Gmail; un Apps Script en esa
 * cuenta los pasa a una hoja de Google y, en cada importacion, empuja todos
 * los renglones aqui (POST /api/calculadora/sync con CALCULADORA_SYNC_SECRET).
 * La hoja es la fuente; aqui se guarda la ultima copia completa para el panel.
 *
 * Los litros son los que da la calculadora: minutos que tarda en calentar x
 * flujo x banos por semana x personas. Es el agua fria que se va al drenaje.
 */
import { kv, kvAvailable } from "@/lib/kv";
import type { AdminOrder } from "@/lib/admin-data";
import { addDay, dayFromMs, spanDays } from "@/lib/date-range";

export type CalcRow = {
  at: number;
  name: string;
  email: string;
  phone: string;
  minutes: number;
  showers: number;
  people: number;
  litersWeek: number;
  litersYear: number;
};

const META = "calc:meta";
const chunkKey = (sync: string, part: number) => `calc:${sync}:${part}`;
/** Las copias viejas caducan solas; la vigente se renueva en cada sincronizacion. */
const CHUNK_TTL = 60 * 60 * 24 * 30;

type Meta = { sync: string; parts: number; total: number; syncedAt: number; sheetUrl: string };

const num = (value: unknown) => {
  const n = Number(String(value ?? "").replace(/[^\d.]/g, ""));
  return Number.isFinite(n) ? n : 0;
};
const text = (value: unknown, max: number) => String(value ?? "").trim().slice(0, max);

/** Renglon de la hoja: [fecha ISO, nombre, correo, telefono, minutos, banos/sem, personas, L/sem, L/ano]. */
export function parseRow(raw: unknown): CalcRow | null {
  if (!Array.isArray(raw)) return null;
  const at = Date.parse(String(raw[0]));
  if (!Number.isFinite(at)) return null;
  const email = text(raw[2], 160).toLowerCase();
  const phone = text(raw[3], 20).replace(/[^\d+]/g, "");
  if (!email && !phone) return null;
  return {
    at,
    name: text(raw[1], 120),
    email,
    phone,
    minutes: num(raw[4]),
    showers: num(raw[5]),
    people: num(raw[6]),
    litersWeek: num(raw[7]),
    litersYear: num(raw[8]),
  };
}

/**
 * Guarda una parte de la sincronizacion. Cuando llega la ultima, la copia nueva
 * pasa a ser la vigente (antes no: el panel nunca ve una copia a medias).
 */
export async function saveSyncPart(input: { sync: string; part: number; parts: number; rows: CalcRow[]; sheetUrl: string }) {
  await kv.set(chunkKey(input.sync, input.part), JSON.stringify(input.rows), CHUNK_TTL);
  if (input.part !== input.parts - 1) return { done: false };
  const keys = Array.from({ length: input.parts }, (_, i) => chunkKey(input.sync, i));
  const stored = await kv.mget(keys);
  if (stored.some((value) => value === null)) return { done: false, missing: true };
  const total = stored.reduce((sum, value) => sum + (JSON.parse(value as string) as CalcRow[]).length, 0);
  const meta: Meta = { sync: input.sync, parts: input.parts, total, syncedAt: Date.now(), sheetUrl: input.sheetUrl };
  await kv.set(META, JSON.stringify(meta));
  return { done: true, total };
}

export async function loadCalculator(): Promise<{ rows: CalcRow[]; syncedAt: number; sheetUrl: string } | null> {
  if (!kvAvailable()) return null;
  const raw = await kv.get(META);
  if (!raw) return null;
  const meta = JSON.parse(raw) as Meta;
  const stored = await kv.mget(Array.from({ length: meta.parts }, (_, i) => chunkKey(meta.sync, i)));
  const rows = stored.flatMap((value) => (value ? (JSON.parse(value) as CalcRow[]) : []));
  return { rows: rows.sort((a, b) => b.at - a.at), syncedAt: meta.syncedAt, sheetUrl: meta.sheetUrl };
}

/* ------------------------------------------------------------------ */
/* Reporte                                                             */
/* ------------------------------------------------------------------ */

const lastTen = (phone: string) => phone.replace(/\D/g, "").slice(-10);
const personKey = (row: { email: string; phone: string }) => row.email || lastTen(row.phone);

export type Prospect = {
  key: string;
  name: string;
  email: string;
  phone: string;
  minutes: number;
  people: number;
  showers: number;
  litersYear: number;
  times: number;
  first: number;
  last: number;
  bought: boolean;
  score: number;
  priority: "alta" | "media" | "baja";
};

export const SEGMENTS = [
  { id: "todos", label: "Todos" },
  { id: "alta", label: "Prioridad alta" },
  { id: "recientes", label: "Últimos 14 días" },
  { id: "espera", label: "Esperan 5 min o más" },
  { id: "repiten", label: "Calcularon más de una vez" },
  { id: "compraron", label: "Ya compraron" },
] as const;
export type Segment = (typeof SEGMENTS)[number]["id"];

/** Que tan probable es que compre: espera larga, reciente, repite y hogar grande. */
function scoreOf(p: Omit<Prospect, "score" | "priority">, now: number) {
  const days = (now - p.last) / 86_400_000;
  const score =
    Math.min(40, p.minutes * 6) +
    (days <= 7 ? 30 : days <= 30 ? 20 : days <= 90 ? 10 : 0) +
    (p.times > 1 ? 15 : 0) +
    (p.people >= 4 ? 15 : p.people >= 3 ? 8 : 0);
  return Math.round(score);
}

/** Una persona por correo (o telefono), con su ultimo calculo y si ya compro. */
export function buildProspects(rows: CalcRow[], orders: AdminOrder[], now: number): Prospect[] {
  const buyers = new Map<string, number>();
  for (const order of orders) {
    if (!order.paid) continue;
    for (const key of [order.email?.toLowerCase(), lastTen(order.phone ?? "")]) {
      if (key) buyers.set(key, Math.max(buyers.get(key) ?? 0, order.created * 1000));
    }
  }
  const people = new Map<string, Omit<Prospect, "score" | "priority" | "bought">>();
  for (const row of [...rows].sort((a, b) => a.at - b.at)) {
    const key = personKey(row);
    const previous = people.get(key);
    people.set(key, {
      key,
      name: row.name || previous?.name || "",
      email: row.email || previous?.email || "",
      phone: row.phone || previous?.phone || "",
      minutes: row.minutes,
      people: row.people,
      showers: row.showers,
      litersYear: row.litersYear,
      times: (previous?.times ?? 0) + 1,
      first: previous?.first ?? row.at,
      last: row.at,
    });
  }
  return [...people.values()]
    .map((p) => {
      const boughtAt = Math.max(buyers.get(p.email) ?? 0, buyers.get(lastTen(p.phone)) ?? 0);
      const base = { ...p, bought: boughtAt > 0 };
      const score = base.bought ? 0 : scoreOf(base, now);
      return { ...base, score, priority: score >= 60 ? "alta" : score >= 35 ? "media" : "baja" } as Prospect;
    })
    .sort((a, b) => b.score - a.score || b.last - a.last);
}

export function filterProspects(list: Prospect[], segment: Segment, query: string, now: number) {
  const q = query.trim().toLowerCase();
  return list.filter((p) => {
    if (q && !`${p.name} ${p.email} ${p.phone}`.toLowerCase().includes(q)) return false;
    switch (segment) {
      case "alta":
        return p.priority === "alta";
      case "recientes":
        return !p.bought && now - p.last <= 14 * 86_400_000;
      case "espera":
        return !p.bought && p.minutes >= 5;
      case "repiten":
        return p.times > 1;
      case "compraron":
        return p.bought;
      default:
        return true;
    }
  });
}

export type Bucket = { label: string; value: number };

const bucketize = (values: number[], edges: Array<[string, (v: number) => boolean]>): Bucket[] =>
  edges.map(([label, test]) => ({ label, value: values.filter(test).length }));

const WEEKDAYS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const hourIn = (ms: number) =>
  Number(new Intl.DateTimeFormat("en-US", { hour: "numeric", hour12: false, timeZone: "America/Mexico_City" }).format(new Date(ms))) % 24;
const weekdayIn = (ms: number) => new Date(`${dayFromMs(ms)}T12:00:00Z`).getUTCDay();

export function buildCalcReport(rows: CalcRow[], prospects: Prospect[], since: string, until: string) {
  const inRange = (ms: number, from: string, to: string) => {
    const day = dayFromMs(ms);
    return day >= from && day <= to;
  };
  const span = spanDays(since, until);
  const prevUntil = addDay(since, -1);
  const prevSince = addDay(since, -span);

  const current = rows.filter((r) => inRange(r.at, since, until));
  const previous = rows.filter((r) => inRange(r.at, prevSince, prevUntil));
  const newPeople = prospects.filter((p) => inRange(p.first, since, until));
  const prevNewPeople = prospects.filter((p) => inRange(p.first, prevSince, prevUntil));
  const boughtNew = newPeople.filter((p) => p.bought);
  const prevBought = prevNewPeople.filter((p) => p.bought);

  const days: string[] = [];
  for (let d = since; d <= until; d = addDay(d)) days.push(d);
  const perDay = (list: CalcRow[], from: string) =>
    Array.from({ length: span }, (_, i) => {
      const day = addDay(from, i);
      return list.filter((r) => dayFromMs(r.at) === day).length;
    });
  const avg = (list: number[]) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0);
  const delta = (now: number, before: number) => (before > 0 ? ((now - before) / before) * 100 : null);

  const minutes = current.map((r) => r.minutes);
  const activePeople = prospects.filter((p) => inRange(p.last, since, until));

  return {
    days,
    daily: perDay(current, since),
    calcs: { value: current.length, delta: delta(current.length, previous.length), series: perDay(current, since) },
    people: {
      value: newPeople.length,
      delta: delta(newPeople.length, prevNewPeople.length),
      series: days.map((day) => newPeople.filter((p) => dayFromMs(p.first) === day).length),
    },
    bought: {
      value: boughtNew.length,
      rate: newPeople.length ? (boughtNew.length / newPeople.length) * 100 : 0,
      delta: delta(boughtNew.length, prevBought.length),
    },
    wait: { value: avg(minutes), delta: delta(avg(minutes), avg(previous.map((r) => r.minutes))), series: days.map((day) => avg(current.filter((r) => dayFromMs(r.at) === day).map((r) => r.minutes))) },
    litersYear: activePeople.reduce((sum, p) => sum + p.litersYear, 0),
    avgPeople: avg(current.map((r) => r.people)),
    longWaitPct: current.length ? (minutes.filter((m) => m >= 5).length / current.length) * 100 : 0,
    repeatPct: activePeople.length ? (activePeople.filter((p) => p.times > 1).length / activePeople.length) * 100 : 0,
    waitBuckets: bucketize(minutes, [
      ["1 min o menos", (m) => m <= 1],
      ["2 a 3 min", (m) => m > 1 && m <= 3],
      ["4 a 5 min", (m) => m > 3 && m <= 5],
      ["6 a 10 min", (m) => m > 5 && m <= 10],
      ["Más de 10 min", (m) => m > 10],
    ]),
    peopleBuckets: bucketize(current.map((r) => r.people), [
      ["1 a 2", (n) => n <= 2],
      ["3", (n) => n === 3],
      ["4", (n) => n === 4],
      ["5", (n) => n === 5],
      ["6 o más", (n) => n >= 6],
    ]),
    weekday: WEEKDAYS.map((label, i) => ({ label, value: current.filter((r) => weekdayIn(r.at) === i).length })),
    hours: Array.from({ length: 24 }, (_, h) => current.filter((r) => hourIn(r.at) === h).length),
    priorities: (["alta", "media", "baja"] as const).map((p) => ({
      label: p === "alta" ? "Alta" : p === "media" ? "Media" : "Baja",
      value: activePeople.filter((x) => !x.bought && x.priority === p).length,
    })),
  };
}
