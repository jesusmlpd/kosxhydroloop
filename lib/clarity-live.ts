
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

export async function loadClarityLive(days: 1 | 2 | 3 = 3): Promise<ClarityLive> {
  const token = process.env.CLARITY_API_TOKEN;
  if (!token) return { ok: false, reason: "sin-token" };

  let data: Metric[];
  try {
    const res = await fetch(`${ENDPOINT}?numOfDays=${days}`, {
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      next: { revalidate: REVALIDATE_SECONDS, tags: ["clarity-live"] },
    });
    if (res.status === 429) return { ok: false, reason: "limite" };
    if (res.status === 401 || res.status === 403) return { ok: false, reason: "token-invalido" };
    if (!res.ok) return { ok: false, reason: "error" };
    const json = (await res.json()) as unknown;
    data = Array.isArray(json) ? (json as Metric[]) : [];
  } catch {
    return { ok: false, reason: "error" };
  }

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
      .slice(0, 6);

  return {
    ok: true,
    days,
    fetchedAt: new Date().toISOString(),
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
