/**
 * Pestaña "Comportamiento" de Informes: foto del reporte de Microsoft Clarity
 * (mapas de clics y de scroll que la API de Clarity no entrega). Los números
 * se copian a mano del panel; para actualizar, cambia CLARITY y la fecha.
 */

import type { ClarityLive, ClarityRange } from "@/lib/clarity-live";
import { formatDay } from "@/lib/date-range";

type Row = { label: string; value: number; text?: string };

const CLARITY = {
  dateLabel: "11 nov – 10 dic 2026",
  takenOn: "10 dic 2026",
  projectUrl: "https://clarity.microsoft.com/projects/view/zjvp8wmorj/dashboard",
  kpis: [
    { label: "Sesiones", value: "1,726", hint: "93.9% usuarios nuevos" },
    { label: "Scroll promedio", value: "24.3%", hint: "de la página que ve cada visita", bad: true },
    { label: "Tiempo activo", value: "56 s", hint: "1.22 páginas por sesión" },
    { label: "Carga imagen principal (LCP)", value: "4.2 s", hint: "Google pide menos de 2.5 s", bad: true },
    { label: "Dentro de la app de Facebook", value: "68%", hint: "más 8% en la app de Instagram" },
    { label: "Sesiones con error JS", value: "8.4%", hint: "casi todas del navegador de Facebook" },
  ],
  // % de visitantes en celular que llega a cada profundidad de la página.
  scroll: [
    { depth: 10, manual: 29.6, inicio: 76.8 },
    { depth: 25, manual: 12.5, inicio: 55.1 },
    { depth: 50, manual: 2.5, inicio: 19.2 },
    { depth: 75, manual: 0.7, inicio: 8.6 },
  ],
  clicks: [
    { label: "Flecha de galería (siguiente)", value: 411 },
    { label: "Flecha de galería (anterior)", value: 287 },
    { label: "Precio", value: 18 },
    { label: "Opción WiFi", value: 11 },
    { label: "Comprar en Mercado Libre", value: 3 },
    { label: "Agregar al carrito", value: 3 },
  ],
  sources: [
    { label: "facebook.com", value: 893 },
    { label: "m.facebook.com", value: 252 },
    { label: "instagram.com", value: 130 },
    { label: "google", value: 106 },
  ],
  pages: [
    { label: "/es/products/hydroloop-manual", value: 1125 },
    { label: "/es/products", value: 243 },
    { label: "/es", value: 236 },
    { label: "/en", value: 118 },
    { label: "/es/products/hydroloop-wifi", value: 57 },
    { label: "/es/checkout", value: 19 },
  ],
  plan: [
    { area: "Botón de compra invisible al llegar", why: "70% se va en la primera pantalla del Manual; 3 toques a \"Agregar al carrito\"", action: "Barra de compra fija desde que carga, con precio, 2ª unidad -15% y 3 y 6 MSI", status: "Hecho" },
    { area: "Precio y beneficios muy abajo", why: "Precio a 1,076 px en un celular de 812", action: "Galería más baja en celular; nombre y precio justo debajo de la foto", status: "Siguiente" },
    { area: "Carga lenta", why: "LCP 4.2 s (4.8 s los últimos 3 días)", action: "Foto principal en prioridad y más ligera; retrasar YouTube, contador y widgets", status: "Siguiente" },
    { area: "Visitas de México en inglés", why: "118 visitas a /en, sobre todo desde la app de Facebook", action: "Español por defecto; revisar que los anuncios apunten a /es", status: "Siguiente" },
    { area: "Galería que no vende", why: "698 toques en las flechas", action: "2ª imagen: video funcionando; 3ª: instalación; 4ª: precio con MSI y garantía", status: "Necesita material" },
    { area: "Inicio sin salida clara", why: "El diagrama de \"cómo funciona\" es lo más tocado (36)", action: "Botón \"Ver precio\" junto al diagrama y al video", status: "Siguiente" },
    { area: "Errores en la app de Facebook", why: "8.4% de sesiones con error", action: "No rompen la compra; probar el checkout dentro de la app", status: "Vigilar" },
  ],
  angles: [
    ["El agua que tiras esperando", "La regadera corriendo fría mientras esperas. Cierre: con Hydroloop® el agua fría regresa a la tubería en vez de irse al drenaje."],
    ["Agua caliente al momento", "Botón, unos segundos, regadera caliente. Nada de \"ahorita sale\"."],
    ["El regalo de Navidad para la casa", "15% en la 2ª unidad + kit de regalo, 3 y 6 MSI. Una para tu casa y otra para tus papás."],
    ["Hecho en México", "Producto mexicano, garantía y atención por WhatsApp."],
  ],
  hooks: [
    "¿Cuánta agua tiras esperando a que salga caliente?",
    "Presioné un botón y la regadera salió caliente. Así funciona.",
    "POV: llega la familia en Navidad y nadie se baña con agua fría.",
    "El regalo que tu recibo de agua te va a agradecer.",
    "Esto es lo que más preguntan de Hydroloop®.",
  ],
  copy: {
    primary:
      "Deja de tirar agua esperando a que salga caliente. Hydroloop® regresa el agua fría a la tubería y te avisa cuando ya está lista. Esta Navidad: 15% en la segunda unidad, kit de regalo y hasta 6 meses sin intereses. Hecho en México.",
    headline: "Agua caliente sin desperdicio · 6 MSI",
    description: "2ª unidad -15% + kit de regalo",
  },
};

const fmt = (n: number) => n.toLocaleString("es-MX");

type RangeProps = { since: string; until: string; requested: number; orders: number | null; data: ClarityRange };

export function ClarityReport({
  orders,
  live,
  range,
  picker,
}: {
  orders: number | null;
  live: ClarityLive;
  range: RangeProps;
  picker: React.ReactNode;
}) {
  const sessions = 1726;
  const conversion = orders !== null ? (orders / sessions) * 100 : null;

  return (
    <div className="mt-6 space-y-6">
      <div className="card p-6">
        <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-teal">
          Microsoft Clarity · {CLARITY.dateLabel}
        </p>
        <h2 className="mt-2 font-display text-[22px] font-bold leading-tight">
          La gente sí llega por los anuncios. Se va antes de ver el botón de compra.
        </h2>
        <p className="mt-2 max-w-3xl text-[14.5px] text-ink-2">
          En el celular, 70 de cada 100 visitas al Hydroloop® Manual se van sin bajar al precio ni al botón.
          {conversion !== null
            ? ` Con ${orders} pedidos en Stripe en el mismo periodo, la conversión es de ${conversion.toFixed(2)}%.`
            : null}{" "}
          Foto tomada el {CLARITY.takenOn}.{" "}
          <a href={CLARITY.projectUrl} target="_blank" rel="noreferrer" className="font-semibold text-teal hover:underline">
            Abrir Clarity ↗
          </a>
        </p>
      </div>

      <div>{picker}</div>
      <RangeSection range={range} />

      <LiveSection live={live} />

      <h2 className="pt-2 font-display text-[18px] font-bold">Foto de 30 días ({CLARITY.dateLabel})</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CLARITY.kpis.map((k) => (
          <div key={k.label} className="card p-5">
            <p className="text-[12.5px] font-semibold text-ink-2">{k.label}</p>
            <p className={`mt-1 font-display text-[24px] font-bold tabular-nums ${k.bad ? "text-[#c2413a]" : ""}`}>{k.value}</p>
            <p className="mt-1 text-[12.5px] text-ink-3">{k.hint}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Qué tanto bajan en celular">
          <p className="mt-1 text-[13px] text-ink-2">% de visitantes que llega a cada punto de la página</p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-[14px]">
              <thead className="text-[12.5px] text-ink-2">
                <tr>
                  <th className="py-2 pr-3 font-semibold">Llegan al</th>
                  <th className="py-2 pr-3 font-semibold">Página del Manual</th>
                  <th className="py-2 font-semibold">Inicio</th>
                </tr>
              </thead>
              <tbody>
                {CLARITY.scroll.map((s) => (
                  <tr key={s.depth} className="border-t border-line">
                    <td className="py-2.5 pr-3 tabular-nums">{s.depth}% de la página</td>
                    <td className="py-2.5 pr-3"><Meter value={s.manual} /></td>
                    <td className="py-2.5"><Meter value={s.inicio} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[12.5px] text-ink-3">
            En el celular el precio queda a 1,076 px y “Agregar al carrito” a 1,555 px; la pantalla mide 812.
          </p>
        </Card>
        <Card title="En qué tocan en la página del Manual (celular)">
          <Bars rows={CLARITY.clicks} />
          <p className="mt-3 text-[12.5px] text-ink-3">Casi la mitad de los toques son para pasar fotos.</p>
        </Card>
        <Card title="Sesiones por fuente">
          <Bars rows={CLARITY.sources} />
        </Card>
        <Card title="Páginas más visitadas">
          <Bars rows={CLARITY.pages} />
          <p className="mt-3 text-[12.5px] text-ink-3">118 visitas cayeron en la versión en inglés.</p>
        </Card>
      </div>

      <Card title="Plan de acción, por impacto en ventas">
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[14px]">
            <thead className="text-[12.5px] text-ink-2">
              <tr>
                <th className="py-2 pr-3 font-semibold">#</th>
                <th className="py-2 pr-3 font-semibold">Qué arreglar</th>
                <th className="py-2 pr-3 font-semibold">Dato</th>
                <th className="py-2 pr-3 font-semibold">Acción</th>
                <th className="py-2 font-semibold">Estado</th>
              </tr>
            </thead>
            <tbody>
              {CLARITY.plan.map((p, i) => (
                <tr key={p.area} className="border-t border-line align-top">
                  <td className="py-3 pr-3 tabular-nums text-ink-3">{i + 1}</td>
                  <td className="py-3 pr-3 font-semibold">{p.area}</td>
                  <td className="py-3 pr-3 text-ink-2">{p.why}</td>
                  <td className="py-3 pr-3">{p.action}</td>
                  <td className="py-3">
                    <span
                      className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-[12px] font-semibold ${
                        p.status === "Hecho" ? "bg-[#e3f5ee] text-[#0f7a5f]" : "bg-mist text-ink-2"
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Ángulos para anuncios">
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-[14px]">
            {CLARITY.angles.map(([title, body]) => (
              <li key={title}>
                <b>{title}.</b> <span className="text-ink-2">{body}</span>
              </li>
            ))}
          </ol>
        </Card>
        <Card title="Ganchos para reels (primeros 3 segundos)">
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-[14px]">
            {CLARITY.hooks.map((h) => (
              <li key={h}>“{h}”</li>
            ))}
          </ol>
        </Card>
        <Card title="Textos listos para Meta">
          <dl className="mt-3 space-y-3 text-[14px]">
            <div><dt className="font-semibold">Texto principal</dt><dd className="mt-1 text-ink-2">{CLARITY.copy.primary}</dd></div>
            <div><dt className="font-semibold">Título</dt><dd className="mt-1 text-ink-2">{CLARITY.copy.headline}</dd></div>
            <div><dt className="font-semibold">Descripción</dt><dd className="mt-1 text-ink-2">{CLARITY.copy.description}</dd></div>
          </dl>
        </Card>
        <Card title="Reglas para el material">
          <ul className="mt-3 list-disc space-y-2 pl-5 text-[14px] text-ink-2">
            <li>Precio y “3 y 6 MSI” visibles en el anuncio: filtra curiosos y sube la conversión.</li>
            <li>Vertical 9:16 con texto en pantalla: casi todos lo ven sin sonido dentro de la app.</li>
            <li>Mandar a la página del Manual en español, no al inicio.</li>
            <li>Reusar los mejores reels como 2ª imagen de la galería.</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="card p-6">
      <h2 className="font-display text-[16px] font-bold">{title}</h2>
      {children}
    </div>
  );
}

function Meter({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-mist">
        <div className="h-full rounded-full bg-teal" style={{ width: `${value}%` }} />
      </div>
      <span className="tabular-nums">{value.toFixed(1)}%</span>
    </div>
  );
}

function Bars({ rows }: { rows: Row[] }) {
  const max = Math.max(...rows.map((row) => row.value), 1);
  return (
    <ul className="mt-4 space-y-3">
      {rows.map((row) => (
        <li key={row.label} className="text-[14px]">
          <div className="flex items-center justify-between gap-3">
            <span className="min-w-0 truncate">{row.label}</span>
            <span className="shrink-0 text-ink-2 tabular-nums">{row.text ?? fmt(row.value)}</span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-mist">
            <div className="h-full rounded-full bg-teal" style={{ width: `${Math.max(1.5, (row.value / max) * 100)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

const LIVE_REASON: Record<string, string> = {
  "sin-token": "Falta la variable CLARITY_API_TOKEN en Vercel.",
  limite: "Clarity llegó al límite de 10 consultas del día. Vuelve a intentar mañana.",
  "token-invalido": "Clarity rechazó el token. Genera uno nuevo en Clarity → Configuración → Exportación de datos.",
  error: "Clarity no respondió. Se vuelve a intentar en unas horas.",
};

function LiveSection({ live }: { live: ClarityLive }) {
  if (!live.ok) {
    return (
      <div className="card p-6">
        <h2 className="font-display text-[16px] font-bold">En vivo: últimos 3 días</h2>
        <p className="mt-2 text-[14px] text-ink-2">{LIVE_REASON[live.reason]}</p>
      </div>
    );
  }
  const updated = new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "America/Mexico_City",
  }).format(new Date(live.fetchedAt));
  const stats: Array<[string, string | null]> = [
    ["Sesiones", live.sessions !== null ? fmt(live.sessions) : null],
    ["Páginas por sesión", live.pagesPerSession !== null ? live.pagesPerSession.toFixed(2) : null],
    ["Scroll promedio", live.scrollDepth !== null ? `${live.scrollDepth.toFixed(1)}%` : null],
    ["Tiempo activo", live.activeTime !== null ? `${Math.round(live.activeTime)} s` : null],
  ];
  return (
    <div className="card p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-[16px] font-bold">En vivo: últimos {live.days} días</h2>
        <p className="text-[12.5px] text-ink-3">Consultado {updated} · se actualiza cada 6 horas</p>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label}>
            <p className="text-[12.5px] font-semibold text-ink-2">{label}</p>
            <p className="mt-1 font-display text-[22px] font-bold tabular-nums">{value ?? "Sin dato"}</p>
          </div>
        ))}
      </div>
      <Details clicks={live.clicks} pages={live.pages} referrers={live.referrers} />
    </div>
  );
}

function RangeSection({ range }: { range: RangeProps }) {
  const { data } = range;
  const title = range.since === range.until ? formatDay(range.since) : `${formatDay(range.since)} – ${formatDay(range.until)}`;
  if (!data.days.length) {
    return (
      <div className="card p-6">
        <h2 className="font-display text-[16px] font-bold">{title}</h2>
        <p className="mt-2 max-w-2xl text-[14px] text-ink-2">
          Todavía no hay días guardados en este rango. Clarity solo entrega los últimos 3 días, así que la tienda guarda
          una copia cada noche a las 00:10 a partir del 10 de diciembre de 2026. Cada mañana aparece el día anterior y el
          selector va sumando días.
        </p>
      </div>
    );
  }
  const conversion = range.orders !== null && data.sessions ? (range.orders / data.sessions) * 100 : null;
  const stats: Array<[string, string | null]> = [
    ["Sesiones", data.sessions !== null ? fmt(data.sessions) : null],
    ["Pedidos (Stripe)", range.orders !== null ? fmt(range.orders) : null],
    ["Conversión", conversion !== null ? `${conversion.toFixed(2)}%` : null],
    ["Scroll promedio", data.scrollDepth !== null ? `${data.scrollDepth.toFixed(1)}%` : null],
    ["Tiempo activo", data.activeTime !== null ? `${Math.round(data.activeTime)} s` : null],
    ["Páginas por sesión", data.pagesPerSession !== null ? data.pagesPerSession.toFixed(2) : null],
  ];
  return (
    <div className="card p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-[16px] font-bold">{title}</h2>
        <p className="text-[12.5px] text-ink-3">
          {data.days.length === range.requested
            ? `${data.days.length} ${data.days.length === 1 ? "día guardado" : "días guardados"}`
            : `${data.days.length} de ${range.requested} días con datos guardados`}
        </p>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {stats.map(([label, value]) => (
          <div key={label}>
            <p className="text-[12.5px] font-semibold text-ink-2">{label}</p>
            <p className="mt-1 font-display text-[22px] font-bold tabular-nums">{value ?? "Sin dato"}</p>
          </div>
        ))}
      </div>
      <Details clicks={data.clicks} pages={data.pages} referrers={data.referrers} />
    </div>
  );
}

function Details({
  clicks,
  pages,
  referrers,
}: {
  clicks: Array<{ label: string; pct: number | null; sessions: number | null }>;
  pages: Row[];
  referrers: Row[];
}) {
  if (!clicks.length && !pages.length && !referrers.length) return null;
  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-3">
      {clicks.length ? (
        <div>
          <h3 className="text-[14px] font-semibold">Señales de fricción</h3>
          <ul className="mt-3 space-y-2 text-[14px]">
            {clicks.map((c) => (
              <li key={c.label} className="flex justify-between gap-3">
                <span className="text-ink-2">{c.label}</span>
                <span className="tabular-nums">{c.pct !== null ? `${c.pct.toFixed(1)}% de sesiones` : fmt(c.sessions ?? 0)}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {pages.length ? (
        <div>
          <h3 className="text-[14px] font-semibold">Páginas más visitadas</h3>
          <Bars rows={pages.map((p) => ({ ...p, label: p.label.replace(/^https?:\/\/[^/]+/, "") || "/" }))} />
        </div>
      ) : null}
      {referrers.length ? (
        <div>
          <h3 className="text-[14px] font-semibold">De dónde llegan</h3>
          <Bars rows={referrers} />
        </div>
      ) : null}
    </div>
  );
}
