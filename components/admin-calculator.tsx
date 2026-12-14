/**
 * Pestaña "Calculadora de ahorro" de Clientes: metricas de la calculadora de
 * hydroloop.com.mx y la lista de prospectos ordenada por prioridad.
 * Componente de servidor; los datos llegan desde la hoja de Google (Apps Script).
 */
import Link from "next/link";
import { AutoRefresh } from "@/components/admin-auto-refresh";
import { DateRange } from "@/components/admin-date-range";
import { KpiStrip, type Kpi } from "@/components/admin-kpis";
import type { AdminOrder } from "@/lib/admin-data";
import {
  SEGMENTS,
  buildCalcReport,
  buildProspects,
  filterProspects,
  loadCalculator,
  type Bucket,
  type Segment,
} from "@/lib/calculator";
import { PANEL_TZ, addDay, buildPresets, dayFromMs, formatDayShort, resolveRange, todayInPanel } from "@/lib/date-range";

const int = (n: number) => Math.round(n).toLocaleString("es-MX");
const one = (n: number) => n.toLocaleString("es-MX", { maximumFractionDigits: 1 });
const when = (ms: number) =>
  new Intl.DateTimeFormat("es-MX", { dateStyle: "medium", timeStyle: "short", timeZone: PANEL_TZ }).format(new Date(ms));
const ago = (ms: number, now: number) => {
  const minutes = Math.max(0, Math.round((now - ms) / 60000));
  if (minutes < 1) return "hace menos de un minuto";
  if (minutes < 60) return `hace ${minutes} min`;
  const hours = Math.round(minutes / 60);
  return hours < 48 ? `hace ${hours} h` : `hace ${Math.round(hours / 24)} días`;
};

/** Fuera del componente: la regla de pureza de React no acepta Date.now() en el render. */
const currentTime = () => Date.now();

export async function CalculatorView({
  orders,
  search,
}: {
  orders: AdminOrder[];
  search: { desde?: string; hasta?: string; seg?: string; q?: string };
}) {
  const data = await loadCalculator().catch(() => null);
  if (!data || data.rows.length === 0) return <Setup />;

  const now = currentTime();
  const today = todayInPanel();
  const firstDay = dayFromMs(data.rows[data.rows.length - 1].at);
  const { since, until } = resolveRange(search, {
    min: firstDay,
    max: today,
    defaultSince: [firstDay, addDay(today, -29)].sort().pop()!,
    defaultUntil: today,
  });
  const prospects = buildProspects(data.rows, orders, now);
  const report = buildCalcReport(data.rows, prospects, since, until);
  const segment: Segment = SEGMENTS.some((s) => s.id === search.seg) ? (search.seg as Segment) : "alta";
  const shown = filterProspects(prospects, segment, search.q ?? "", now);
  const base = `/admin/formularios?tab=calculadora&desde=${since}&hasta=${until}`;
  const updatedLabel = ago(data.syncedAt, now);

  const kpis: Kpi[] = [
    { label: "Cálculos", value: int(report.calcs.value), series: report.calcs.series, delta: report.calcs.delta },
    { label: "Personas nuevas", value: int(report.people.value), series: report.people.series, delta: report.people.delta, hint: "Primer cálculo dentro del rango" },
    {
      label: "Compraron en la tienda",
      value: int(report.bought.value),
      series: [],
      delta: report.bought.delta,
      hint: `${one(report.bought.rate)}% de las personas nuevas (por correo o teléfono)`,
    },
    { label: "Espera promedio", value: `${one(report.wait.value)} min`, series: report.wait.series, delta: report.wait.delta, hint: "Lo que tarda en salir el agua caliente" },
  ];

  return (
    <>
      <AutoRefresh seconds={60} />
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h2 className="font-display text-[20px] font-bold">Calculadora de ahorro</h2>
          <p className="mt-1 text-[14px] text-ink-2">
            Quien calculó cuánta agua tira en hydroloop.com.mx/calculadora. Se actualiza sola cuando la hoja recibe cálculos
            nuevos; esta página se refresca cada minuto.
          </p>
        </div>
        <DateRange
          action="/admin/formularios?tab=calculadora"
          since={since}
          until={until}
          min={firstDay}
          max={today}
          presets={buildPresets({ today, min: firstDay, lastDaysEnd: "today" })}
          updatedLabel={updatedLabel}
        />
      </div>

      <KpiStrip kpis={kpis} />

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Agua fría que tiran al año" value={`${int(report.litersYear)} L`} hint="Suma de las personas activas en el rango, según la calculadora" />
        <Stat label="Personas por hogar" value={one(report.avgPeople)} hint="Promedio de los cálculos" />
        <Stat label="Esperan 5 min o más" value={`${one(report.longWaitPct)}%`} hint="Los que más sienten el problema" />
        <Stat label="Calcularon más de una vez" value={`${one(report.repeatPct)}%`} hint="Señal de interés real" />
      </div>

      <div className="card mt-4 p-6">
        <div className="flex items-baseline justify-between gap-3">
          <p className="font-semibold">Cálculos por día</p>
          <p className="text-[12.5px] text-ink-3">{int(report.calcs.value)} en el rango</p>
        </div>
        <Columns values={report.daily} labels={report.days.map(formatDayShort)} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card title="¿Cuánto tarda el agua caliente?">
          <Bars rows={report.waitBuckets} />
        </Card>
        <Card title="Personas en la casa">
          <Bars rows={report.peopleBuckets} />
        </Card>
        <Card title="Prospectos activos por prioridad">
          <Bars rows={report.priorities} />
          <p className="mt-3 text-[12px] text-ink-3">Sin contar a quien ya compró.</p>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <Card title="Día de la semana">
          <Bars rows={report.weekday} />
        </Card>
        <Card title="Hora del día (hora de CDMX)">
          <Columns values={report.hours} labels={report.hours.map((_, h) => `${h}h`)} every={3} />
          <p className="mt-2 text-[12px] text-ink-3">Úsalo para programar anuncios y mensajes cuando más calculan.</p>
        </Card>
      </div>

      <div className="mt-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="font-display text-[18px] font-bold">Prospectos</h3>
          <p className="mt-1 max-w-2xl text-[13px] text-ink-3">
            Una persona por renglón, con su último cálculo. La prioridad suma espera larga, qué tan reciente es, si calculó más
            de una vez y el tamaño del hogar. Todos los periodos, no solo el rango.
          </p>
        </div>
        <Link
          prefetch={false}
          download
          href={`/api/admin/clientes/export?tipo=calculadora&seg=${segment}&q=${encodeURIComponent(search.q ?? "")}`}
          className="btn btn-ghost btn-sm"
        >
          Descargar CSV ({int(shown.length)})
        </Link>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {SEGMENTS.map((s) => {
          const count = filterProspects(prospects, s.id, "", now).length;
          return (
            <Link
              key={s.id}
              href={`${base}&seg=${s.id}`}
              className={`rounded-full px-3.5 py-1.5 text-[13px] font-semibold ${segment === s.id ? "bg-invert text-invert-fg" : "bg-surface text-ink-2"}`}
            >
              {s.label} <span className="tabular-nums opacity-70">{int(count)}</span>
            </Link>
          );
        })}
      </div>

      <div className="card mt-3 overflow-x-auto">
        {shown.length === 0 ? (
          <p className="p-6 text-[14px] text-ink-2">Nadie en este segmento.</p>
        ) : (
          <table className="w-full text-left text-[14px]">
            <thead className="border-b border-line text-[12px] uppercase tracking-[0.06em] text-ink-3">
              <tr>
                <th className="px-4 py-3">Persona</th>
                <th className="px-4 py-3">Prioridad</th>
                <th className="px-4 py-3 text-right">Espera</th>
                <th className="px-4 py-3 text-right">Personas</th>
                <th className="px-4 py-3 text-right">L al año</th>
                <th className="px-4 py-3 text-right">Veces</th>
                <th className="px-4 py-3">Último cálculo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {shown.slice(0, 150).map((p) => (
                <tr key={p.key}>
                  <td className="px-4 py-3">
                    <p className="font-semibold">{p.name || p.email || p.phone}</p>
                    <p className="text-[12.5px] text-ink-3">
                      {p.email}
                      {p.email && p.phone ? " · " : ""}
                      {p.phone ? (
                        <a className="underline-offset-2 hover:underline" href={`https://wa.me/52${p.phone.replace(/\D/g, "").slice(-10)}`} target="_blank" rel="noreferrer">
                          {p.phone}
                        </a>
                      ) : null}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    {p.bought ? (
                      <span className="rounded-full bg-[#e3f4ee] px-2.5 py-1 text-[12px] font-semibold text-[#0f7a5f]">Ya compró</span>
                    ) : (
                      <span
                        className={`rounded-full px-2.5 py-1 text-[12px] font-semibold ${
                          p.priority === "alta" ? "bg-[#fde8e6] text-[#a1332f]" : p.priority === "media" ? "bg-[#fff3d6] text-[#8a5a00]" : "bg-surface text-ink-3"
                        }`}
                      >
                        {p.priority === "alta" ? "Alta" : p.priority === "media" ? "Media" : "Baja"} · {p.score}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">{one(p.minutes)} min</td>
                  <td className="px-4 py-3 text-right tabular-nums">{p.people}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{int(p.litersYear)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{p.times}</td>
                  <td className="whitespace-nowrap px-4 py-3">{when(p.last)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {shown.length > 150 ? <p className="border-t border-line p-4 text-[13px] text-ink-3">Se muestran 150 de {int(shown.length)}; el CSV trae todos.</p> : null}
      </div>
      {data.sheetUrl ? (
        <p className="mt-3 text-[12.5px] text-ink-3">
          Fuente:{" "}
          <a className="underline" href={data.sheetUrl} target="_blank" rel="noreferrer">
            hoja de Google
          </a>{" "}
          · {int(data.rows.length)} cálculos · última sincronización {when(data.syncedAt)}
        </p>
      ) : null}
    </>
  );
}

function Setup() {
  return (
    <div className="card mt-6 max-w-3xl p-7">
      <h2 className="font-display text-[20px] font-bold">Calculadora de ahorro</h2>
      <p className="mt-2 text-[14.5px] text-ink-2">
        Todavía no llegan datos de la hoja. En cuanto el Apps Script de la hoja de la calculadora haga su primera
        sincronización, aquí aparecen las métricas y los prospectos.
      </p>
      <ol className="mt-4 list-decimal space-y-1.5 pl-5 text-[14px] text-ink-2">
        <li>En Vercel debe existir la variable CALCULADORA_SYNC_SECRET.</li>
        <li>En la hoja: Extensiones → Apps Script → Configuración del proyecto → Propiedades del script: PANEL_SECRET con el mismo valor.</li>
        <li>Ejecuta la función enviarAlPanel una vez.</li>
      </ol>
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="card p-5">
      <p className="text-[12.5px] font-semibold text-ink-2">{label}</p>
      <p className="mt-1.5 font-display text-[24px] font-bold tabular-nums">{value}</p>
      {hint ? <p className="mt-1 text-[12px] text-ink-3">{hint}</p> : null}
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="card p-6">
      <p className="font-semibold">{title}</p>
      {children}
    </div>
  );
}

function Bars({ rows }: { rows: Bucket[] }) {
  const max = Math.max(...rows.map((row) => row.value), 1);
  const total = rows.reduce((sum, row) => sum + row.value, 0) || 1;
  return (
    <ul className="mt-4 space-y-3">
      {rows.map((row) => (
        <li key={row.label} className="text-[14px]">
          <div className="flex items-center justify-between gap-3">
            <span className="min-w-0 truncate">{row.label}</span>
            <span className="shrink-0 text-ink-2 tabular-nums">
              {int(row.value)} <span className="text-ink-3">· {Math.round((row.value / total) * 100)}%</span>
            </span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-mist">
            <div className="h-full rounded-full bg-teal" style={{ width: `${(row.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Columnas simples en SVG; etiqueta una de cada `every` para que no se encimen. */
function Columns({ values, labels, every }: { values: number[]; labels: string[]; every?: number }) {
  const max = Math.max(...values, 1);
  const step = every ?? Math.max(1, Math.ceil(values.length / 10));
  return (
    <div className="mt-4">
      <div className="flex h-40 items-end gap-[3px]">
        {values.map((value, i) => (
          <div key={i} className="group relative flex h-full flex-1 items-end">
            <div
              className="w-full rounded-t-[3px] bg-teal/85 transition-colors group-hover:bg-teal"
              style={{ height: `${value ? Math.max(3, (value / max) * 100) : 0}%` }}
              title={`${labels[i]}: ${value}`}
            />
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex gap-[3px] text-[10.5px] text-ink-3">
        {labels.map((label, i) => (
          <span key={i} className="flex-1 overflow-visible whitespace-nowrap text-center">
            {i % step === 0 ? label : ""}
          </span>
        ))}
      </div>
    </div>
  );
}
