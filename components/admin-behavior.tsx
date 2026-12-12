import { HOME_BEHAVIOR, PDP_BEHAVIOR, BEHAVIOR_LABEL, SOURCES, SOURCE_LABEL, type BehaviorEvent, type BehaviorStats } from "@/lib/stats";

const pct = (n: number, d: number) => (d > 0 ? `${((n / d) * 100).toFixed(n / d < 0.1 ? 1 : 0)}%` : "—");

/**
 * Medicion propia de la ficha de producto, en numeros: que parte de la gente
 * baja, llega al boton de comprar o toca WhatsApp, en celular y escritorio y
 * segun de donde llega. Complementa a Clarity, que no entrega sus mapas como dato.
 */
export function BehaviorCard({ stats, since, until }: { stats: BehaviorStats; since: string; until: string }) {
  const total = (e: BehaviorEvent) => stats[e].m + stats[e].d;
  const views = total("pdp_view");

  if (!views) {
    return (
      <div className="card mt-8 p-6">
        <h2 className="text-[18px]">Comportamiento en la ficha de producto (medición propia)</h2>
        <p className="mt-2 text-[14px] text-ink-2">
          Aún no hay datos en este rango ({since} a {until}). La medición empieza el día que se publica este cambio y se llena sola.
        </p>
      </div>
    );
  }

  const sources = SOURCES.filter((s) => stats.pdp_view.sources[s] > 0);
  return (
    <div className="card mt-8 p-6">
      <h2 className="text-[18px]">Comportamiento en la ficha de producto (medición propia)</h2>
      <p className="mt-1 text-[13.5px] text-ink-2">
        {since} a {until}, hoy incluido. Anónimo y sin cookies. Cada visita cuenta una vez por hito.
      </p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[520px] text-left text-[14px]">
          <thead className="text-[12px] uppercase tracking-wide text-ink-2">
            <tr>
              <th className="py-2 pr-3">Qué hizo la visita</th>
              <th className="px-3 text-right">Total</th>
              <th className="px-3 text-right">% de la ficha</th>
              <th className="px-3 text-right">Celular</th>
              <th className="pl-3 text-right">Escritorio</th>
            </tr>
          </thead>
          <tbody>
            {PDP_BEHAVIOR.map((event) => (
              <tr key={event} className="border-t border-line">
                <td className="py-2 pr-3">{BEHAVIOR_LABEL[event]}</td>
                <td className="px-3 text-right tabular-nums">{total(event).toLocaleString("es-MX")}</td>
                <td className="px-3 text-right tabular-nums">{event === "pdp_view" ? "100%" : pct(total(event), views)}</td>
                <td className="px-3 text-right tabular-nums">
                  {event === "pdp_view" ? stats[event].m.toLocaleString("es-MX") : pct(stats[event].m, stats.pdp_view.m)}
                </td>
                <td className="pl-3 text-right tabular-nums">
                  {event === "pdp_view" ? stats[event].d.toLocaleString("es-MX") : pct(stats[event].d, stats.pdp_view.d)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <HomeTable stats={stats} />
      <h3 className="mt-6 text-[15px]">Por fuente de la visita</h3>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[520px] text-left text-[14px]">
          <thead className="text-[12px] uppercase tracking-wide text-ink-2">
            <tr>
              <th className="py-2 pr-3">Fuente</th>
              <th className="px-3 text-right">Fichas</th>
              <th className="px-3 text-right">Bajan al 50%</th>
              <th className="px-3 text-right">Ven el botón</th>
              <th className="pl-3 text-right">Tocan WhatsApp</th>
            </tr>
          </thead>
          <tbody>
            {sources.map((s) => {
              const v = stats.pdp_view.sources[s];
              return (
                <tr key={s} className="border-t border-line">
                  <td className="py-2 pr-3">{SOURCE_LABEL[s]}</td>
                  <td className="px-3 text-right tabular-nums">{v.toLocaleString("es-MX")}</td>
                  <td className="px-3 text-right tabular-nums">{pct(stats.scroll_50.sources[s], v)}</td>
                  <td className="px-3 text-right tabular-nums">{pct(stats.buy_seen.sources[s], v)}</td>
                  <td className="pl-3 text-right tabular-nums">{pct(stats.wa_click.sources[s], v)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Portada: qué parte de quien abre el inicio toca Comprar o WhatsApp en el hero. */
function HomeTable({ stats }: { stats: BehaviorStats }) {
  const total = (e: BehaviorEvent) => stats[e].m + stats[e].d;
  const views = total("home_view");
  if (!views) return null;
  const sources = SOURCES.filter((s) => stats.home_view.sources[s] > 0);
  return (
    <>
      <h3 className="mt-6 text-[15px]">Portada (botones del inicio)</h3>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[520px] text-left text-[14px]">
          <thead className="text-[12px] uppercase tracking-wide text-ink-2">
            <tr>
              <th className="py-2 pr-3">Qué hizo la visita</th>
              <th className="px-3 text-right">Total</th>
              <th className="px-3 text-right">% del inicio</th>
              <th className="px-3 text-right">Celular</th>
              <th className="pl-3 text-right">Escritorio</th>
            </tr>
          </thead>
          <tbody>
            {HOME_BEHAVIOR.map((event) => (
              <tr key={event} className="border-t border-line">
                <td className="py-2 pr-3">{BEHAVIOR_LABEL[event]}</td>
                <td className="px-3 text-right tabular-nums">{total(event).toLocaleString("es-MX")}</td>
                <td className="px-3 text-right tabular-nums">{event === "home_view" ? "100%" : pct(total(event), views)}</td>
                <td className="px-3 text-right tabular-nums">
                  {event === "home_view" ? stats[event].m.toLocaleString("es-MX") : pct(stats[event].m, stats.home_view.m)}
                </td>
                <td className="pl-3 text-right tabular-nums">
                  {event === "home_view" ? stats[event].d.toLocaleString("es-MX") : pct(stats[event].d, stats.home_view.d)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {sources.length ? (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[420px] text-left text-[14px]">
            <thead className="text-[12px] uppercase tracking-wide text-ink-2">
              <tr>
                <th className="py-2 pr-3">Fuente</th>
                <th className="px-3 text-right">Visitas al inicio</th>
                <th className="px-3 text-right">Tocan Comprar</th>
                <th className="pl-3 text-right">Tocan WhatsApp</th>
              </tr>
            </thead>
            <tbody>
              {sources.map((s) => {
                const v = stats.home_view.sources[s];
                return (
                  <tr key={s} className="border-t border-line">
                    <td className="py-2 pr-3">{SOURCE_LABEL[s]}</td>
                    <td className="px-3 text-right tabular-nums">{v.toLocaleString("es-MX")}</td>
                    <td className="px-3 text-right tabular-nums">{pct(stats.hero_buy_click.sources[s], v)}</td>
                    <td className="pl-3 text-right tabular-nums">{pct(stats.hero_wa_click.sources[s], v)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}
    </>
  );
}
