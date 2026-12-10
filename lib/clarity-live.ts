
/**
 * Datos en vivo de Microsoft Clarity (API de exportación de datos).
 * La API solo da los últimos 1 a 3 días y permite 10 llamadas al día por
 * proyecto, así que la respuesta se guarda 6 horas: como máximo 4 llamadas
 * al día aunque el panel se abra muchas veces.
 *
 * La documentación solo publica el formato de "Traffic"; el resto se lee de
 * forma tolerante (nombres de métrica normalizados y campos con alternativas)
 * para que un cambio de formato deje la tarjeta vacía en vez de romper.
 */

const ENDPOINT = "https://www.clarity.ms/export-data/api/v1/project-live-insights";
const REVALIDATE_SECONDS = 6 * 60 * 60;

export type ClarityLive =
  | { ok: false; reason: "sin-token" | "limite" | "token-invalido" | "error" }
  | {
      ok: true;
      days: number;
      fetchedAt: string;
      sessions: number | null;
      botSessions: number | null;
      pagesPerSession: number | null;
      scrollDepth: number | null;
      activeTime: number | null;
      totalTime: number | null;
      clicks: Array<{ label: string; pct: number | null; sessions: number | null }>;
      pages: Array<{ label: string; value: number }>;
      referrers: Array<{ label: string; value: number }>;
    };

type Metric = { metricName?: string; information?: Array<Record<string, unknown>> };

const norm = (s: string | undefined) => (s ?? "").toLowerCase().replace(/[^a-z]/g, "");
const num = (v: unknown): number | null => {
  const n = typeof v === "number" ? v : typeof v === "string" ? Number(v) : NaN;
  return Number.isFinite(n) ? n : null;
};
const pick = (row: Record<string, unknown> | undefined, keys: string[]) => {
  if (!row) return null;
  for (const k of keys) {
    const hit = Object.keys(row).find((key) => key.toLowerCase() === k.toLowerCase());
    if (hit) {
      const n = num(row[hit]);
      if (n !== null) return n;
    }
  }
  return null;
};
const text = (row: Record<string, unknown>, keys: string[]) => {
  for (const k of keys) {
    const hit = Object.keys(row).find((key) => key.toLowerCase() === k.toLowerCase());
    if (hit && typeof row[hit] === "string" && row[hit]) return row[hit] as string;
  }
  return null;
};

const CLICK_METRICS: Array<[string, string]> = [
  ["deadclickcount", "Clics muertos"],
  ["rageclickcount", "Clics de frustración"],
  ["quickbackclick", "Regresos rápidos"],
  ["excessivescroll", "Scroll excesivo"],
  ["scripterrorcount", "Errores de JavaScript"],
  ["errorclickcount", "Clics con error"],
];

type Summary = Omit<Extract<ClarityLive, { ok: true }>, "ok" | "days" | "fetchedAt">;
type Failure = Extract<ClarityLive, { ok: false }>;

async function request(days: 1 | 2 | 3, live: boolean): Promise<Metric[] | Failure> {
  const token = process.env.CLARITY_API_TOKEN;
  if (!token) return { ok: false, reason: "sin-token" };
  try {
    const res = await fetch(`${ENDPOINT}?numOfDays=${days}`, {
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      ...(live
        ? { next: { revalidate: REVALIDATE_SECONDS, tags: ["clarity-live"] } }
        : { cache: "no-store" as const }),
    });
    if (res.status === 429) return { ok: false, reason: "limite" };
    if (res.status === 401 || res.status === 403) return { ok: false, reason: "token-invalido" };
    if (!res.ok) return { ok: false, reason: "error" };
    const json = (await res.json()) as unknown;
    return Array.isArray(json) ? (json as Metric[]) : [];
  } catch {
    return { ok: false, reason: "error" };
  }
}

function parse(data: Metric[], top: number): Summary {
  const find = (name: string) => data.find((m) => norm(m.metricName) === name)?.information ?? [];
  const first = (name: string) => find(name)[0];

  const traffic = first("traffic");
  const engagement = first("engagementtime");

  const clicks = CLICK_METRICS.map(([key, label]) => {
    const row = first(key);
    return {
      label,
      pct: pick(row, ["sessionsWithMetricPercentage", "percentage"]),
      sessions: pick(row, ["subTotal", "sessionsCount", "count"]),
    };
  }).filter((c) => c.pct !== null || c.sessions !== null);

  const list = (name: string, labelKeys: string[]) =>
    find(name)
      .map((row) => ({
        label: text(row, labelKeys) ?? "",
        value: pick(row, ["visitsCount", "sessionsCount", "count", "subTotal"]) ?? 0,
      }))
      .filter((r) => r.label && r.value > 0)
      .sort((a, b) => b.value - a.value)
      .slice(0, top);

  return {
    sessions: pick(traffic, ["totalSessionCount"]),
    botSessions: pick(traffic, ["totalBotSessionCount"]),
    pagesPerSession: pick(traffic, ["PagesPerSessionPercentage", "pagesPerSession"]),
    scrollDepth: pick(first("scrolldepth"), ["averageScrollDepth", "scrollDepth"]),
    activeTime: pick(engagement, ["activeTime"]),
    totalTime: pick(engagement, ["totalTime"]),
    clicks,
    pages: list("popularpages", ["url", "name", "page"]),
    referrers: list("referrerurl", ["name", "url", "referrer", "referrerUrl"]),
  };
}

/** Tarjeta "en vivo": últimos 1 a 3 días, con caché de 6 horas. */
export async function loadClarityLive(days: 1 | 2 | 3 = 3): Promise<ClarityLive> {
  const data = await request(days, true);
  if (!Array.isArray(data)) return data;
  return { ok: true, days, fetchedAt: new Date().toISOString(), ...parse(data, 6) };
}

// --- Historial diario --------------------------------------------------------
// La API no permite rangos de fechas. Un cron diario guarda las últimas 24 h
// como el día que acaba de terminar (hora de México) y el panel suma los días
// guardados para cualquier rango.

const dayKey = (day: string) => `hl:clarity:day:${day}`;
export const CLARITY_HISTORY_START_KEY = "hl:clarity:first-day";

export async function saveClarityDay(day: string) {
  const { kv, kvAvailable } = await import("@/lib/kv");
  if (!kvAvailable()) return { ok: false as const, reason: "sin-base" };
  const data = await request(1, false);
  if (!Array.isArray(data)) return data;
  const summary = { day, savedAt: new Date().toISOString(), ...parse(data, 25) };
  await kv.set(dayKey(day), JSON.stringify(summary));
  const first = await kv.get(CLARITY_HISTORY_START_KEY);
  if (!first || day < first) await kv.set(CLARITY_HISTORY_START_KEY, day);
  return { ok: true as const, day, sessions: summary.sessions };
}

export type ClarityRange = Summary & { days: string[]; firstDay: string | null };

export async function loadClarityRange(since: string, until: string, allDays: string[]): Promise<ClarityRange> {
  const { kv, kvAvailable } = await import("@/lib/kv");
  const empty: ClarityRange = {
    days: [], firstDay: null, sessions: null, botSessions: null, pagesPerSession: null,
    scrollDepth: null, activeTime: null, totalTime: null, clicks: [], pages: [], referrers: [],
  };
  if (!kvAvailable()) return empty;
  const [firstDay, ...raw] = await kv.mget([CLARITY_HISTORY_START_KEY, ...allDays.map(dayKey)]).catch(() => [null]);
  const rows = raw
    .map((r) => {
      try {
        return r ? (JSON.parse(r) as Summary & { day: string }) : null;
      } catch {
        return null;
      }
    })
    .filter((r): r is Summary & { day: string } => r !== null && r.day >= since && r.day <= until);
  if (!rows.length) return { ...empty, firstDay: firstDay ?? null };

  const total = (f: (r: Summary) => number | null) => {
    const vals = rows.map(f).filter((v): v is number => v !== null);
    return vals.length ? vals.reduce((a, b) => a + b, 0) : null;
  };
  // Promedios ponderados por sesiones de cada día.
  const weighted = (f: (r: Summary) => number | null) => {
    let sum = 0;
    let weight = 0;
    for (const r of rows) {
      const v = f(r);
      if (v === null) continue;
      const w = r.sessions ?? 1;
      sum += v * w;
      weight += w;
    }
    return weight ? sum / weight : null;
  };
  const merge = (lists: Array<Array<{ label: string; value: number }>>) => {
    const map = new Map<string, number>();
    for (const list of lists) for (const item of list) map.set(item.label, (map.get(item.label) ?? 0) + item.value);
    return [...map].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value).slice(0, 6);
  };
  const clicks = CLICK_METRICS.map(([, label]) => {
    const per = rows.map((r) => ({ r, c: r.clicks.find((c) => c.label === label) }));
    const pct = weighted((r) => per.find((p) => p.r === r)?.c?.pct ?? null);
    const sessions = total((r) => per.find((p) => p.r === r)?.c?.sessions ?? null);
    return { label, pct, sessions };
  }).filter((c) => c.pct !== null || c.sessions !== null);

  return {
    days: rows.map((r) => r.day).sort(),
    firstDay: firstDay ?? null,
    sessions: total((r) => r.sessions),
    botSessions: total((r) => r.botSessions),
    pagesPerSession: weighted((r) => r.pagesPerSession),
    scrollDepth: weighted((r) => r.scrollDepth),
    activeTime: weighted((r) => r.activeTime),
    totalTime: weighted((r) => r.totalTime),
    clicks,
    pages: merge(rows.map((r) => r.pages)),
    referrers: merge(rows.map((r) => r.referrers)),
  };
}
