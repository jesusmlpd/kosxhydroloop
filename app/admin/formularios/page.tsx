import type { Metadata } from "next";
import Link from "next/link";
import { CalculatorView } from "@/components/admin-calculator";
import { FormDelete } from "@/components/admin-form-delete";
import { loadOrders } from "@/lib/admin-data";
import { AdminLogin, AdminShell, NoAccess } from "@/components/admin-shell";
import { adminAccess } from "@/lib/admin-access";
import { PANEL_TZ } from "@/lib/date-range";
import { kvAvailable } from "@/lib/kv";
import { listClicks, listForms, listWaVisits, type ContactClick, type VisitContext, type WaVisit } from "@/lib/web-forms";

export const metadata: Metadata = {
  title: "Formularios Web | Hydroloop®",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const when = (ms: number) =>
  new Intl.DateTimeFormat("es-MX", { dateStyle: "medium", timeStyle: "short", timeZone: PANEL_TZ }).format(new Date(ms));

const BUTTON: Record<string, string> = {
  fab: "Botón flotante",
  hero: "Portada",
  pdp: "Ficha de producto",
  contacto: "Página de contacto",
  footer: "Pie de página",
  redes: "Redes (pie)",
};
const buttonLabel = (origin: string) => BUTTON[origin] ?? origin;

const TABS = [
  { id: "mensajes", label: "Contacto" },
  { id: "pura-agua", label: "PURA AGUA" },
  { id: "whatsapp", label: "WhatsApp" },
  { id: "clics", label: "Llamadas y clics" },
  { id: "calculadora", label: "Calculadora de ahorro" },
] as const;
type Tab = (typeof TABS)[number]["id"];

function Origin({ context }: { context: VisitContext }) {
  const campaign = [context.campaign, context.content].filter(Boolean).join(" · ");
  return (
    <>
      <p>
        {context.source}
        {context.device ? <span className="text-ink-3"> · {context.device === "m" ? "celular" : "escritorio"}</span> : null}
      </p>
      {campaign ? <p className="text-[12.5px] text-ink-3">{campaign}</p> : null}
    </>
  );
}

/** Fuera del componente: la regla de pureza de React no acepta Date.now() en el render. */
const sevenDaysAgo = () => Date.now() - 7 * 24 * 3600 * 1000;

function countBy<T>(rows: T[], key: (row: T) => string) {
  const map = new Map<string, number>();
  for (const row of rows) map.set(key(row), (map.get(key(row)) ?? 0) + 1);
  return [...map.entries()].sort((a, b) => b[1] - a[1]);
}

export default async function AdminFormsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; tab?: string; q?: string; desde?: string; hasta?: string; seg?: string }>;
}) {
  const params = await searchParams;
  const { error, tab, q } = params;
  const access = await adminAccess("clientes");
  if (access === "login") return <AdminLogin error={Boolean(error)} next="/admin/formularios" />;
  if (access === "denied") return <NoAccess />;

  const view: Tab = TABS.some((t) => t.id === tab) ? (tab as Tab) : "mensajes";
  const query = (q ?? "").trim().toLowerCase().slice(0, 80);
  const [forms, visits, clicks] = await Promise.all([
    listForms(500).catch(() => []),
    listWaVisits(1000).catch(() => []),
    listClicks(2000).catch(() => []),
  ]);

  const contact = forms.filter((f) => f.kind === "contacto");
  const subs = forms.filter((f) => f.kind === "pura-agua");
  const matchForm = (text: string) => !query || text.toLowerCase().includes(query);
  const shownContact = contact.filter((f) => matchForm(`${f.name} ${f.email} ${f.phone} ${f.message}`)).slice(0, 200);
  const shownSubs = subs.filter((f) => matchForm(`${f.name} ${f.email}`)).slice(0, 200);
  const shownVisits = visits
    .filter((v) => !query || `${v.code} ${v.context.source} ${v.context.campaign} ${v.context.content}`.toLowerCase().includes(query))
    .slice(0, 200);

  const shownClicks = clicks
    .filter((c) => !query || `${c.label} ${c.target} ${c.ref} ${c.context.source} ${c.context.campaign}`.toLowerCase().includes(query))
    .slice(0, 300);

  const weekAgo = sevenDaysAgo();
  const stats = [
    { label: "Mensajes de contacto", value: contact.length },
    { label: "Suscripciones PURA AGUA", value: subs.length },
    { label: "Visitas que tocaron WhatsApp", value: visits.length },
    { label: "Llamadas y clics a distribuidores", value: clicks.filter((c) => c.kind === "llamada" || c.kind === "distribuidor").length },
    { label: "Contactos en los últimos 7 días", value: visits.filter((v) => v.last >= weekAgo).length + clicks.filter((c) => c.at >= weekAgo).length },
  ];

  return (
    <AdminShell active="/admin/formularios" title="Formularios Web">
      <p className="mt-3 max-w-2xl text-[14.5px] text-ink-2">
        Todo lo que llega desde el sitio: el formulario de contacto, las suscripciones a PURA AGUA y cada visita que tocó
        WhatsApp, llamó o abrió el sitio de un distribuidor. Los formularios también llegan por correo; aquí quedan
        guardados aunque el correo falle.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((stat) => (
          <div key={stat.label} className="card p-5">
            <p className="text-[12.5px] font-semibold text-ink-2">{stat.label}</p>
            <p className="mt-1.5 font-display text-[26px] font-bold tabular-nums">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        {TABS.map((t) => (
          <Link
            key={t.id}
            href={`/admin/formularios?tab=${t.id}`}
            className={`rounded-full px-4 py-2 text-[13.5px] font-semibold ${view === t.id ? "bg-invert text-invert-fg" : "bg-surface text-ink-2"}`}
          >
            {t.label}
          </Link>
        ))}
        <form className="ml-auto flex gap-2" action="/admin/formularios">
          <input type="hidden" name="tab" value={view} />
          <input
            name="q"
            defaultValue={q ?? ""}
            placeholder={
              view === "whatsapp"
                ? "Buscar código (ej. H7K2Q) o campaña"
                : view === "clics"
                  ? "Buscar distribuidor, número o código"
                  : "Buscar nombre, correo o texto"
            }
            className="field w-72 py-2"
          />
          <button className="btn btn-ghost btn-sm">Buscar</button>
        </form>
      </div>

      {!kvAvailable() ? (
        <p className="card mt-4 p-6 text-[14px] text-ink-2">Conecta la base de datos para guardar formularios y clics.</p>
      ) : view === "whatsapp" ? (
        <WhatsappView visits={visits} shown={shownVisits} searching={Boolean(query)} />
      ) : view === "calculadora" ? (
        <CalculatorView orders={(await loadOrders().catch(() => null)) ?? []} search={params} />
      ) : view === "clics" ? (
        <ClicksView clicks={clicks} shown={shownClicks} searching={Boolean(query)} />
      ) : (
        <div className="card mt-4 overflow-x-auto">
          {(view === "mensajes" ? shownContact : shownSubs).length === 0 ? (
            <p className="p-6 text-[14px] text-ink-2">
              {query ? "Nada coincide con la búsqueda." : "Todavía no hay registros. Se guardan a partir de esta versión del sitio."}
            </p>
          ) : (
            <table className="w-full text-left text-[14px]">
              <thead className="border-b border-line text-[12px] uppercase tracking-[0.06em] text-ink-3">
                <tr>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Persona</th>
                  {view === "mensajes" ? <th className="px-4 py-3">Mensaje</th> : null}
                  <th className="px-4 py-3">De dónde llegó</th>
                  <th className="px-4 py-3">Correo</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line align-top">
                {(view === "mensajes" ? shownContact : shownSubs).map((form) => (
                  <tr key={form.id}>
                    <td className="whitespace-nowrap px-4 py-3">{when(form.at)}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold">{form.name || form.email}</p>
                      <p className="text-[12.5px] text-ink-3">
                        <a href={`mailto:${form.email}`} className="underline-offset-2 hover:underline">
                          {form.email}
                        </a>
                        {form.phone ? ` · ${form.phone}` : ""}
                      </p>
                    </td>
                    {view === "mensajes" ? (
                      <td className="max-w-[420px] px-4 py-3">
                        {form.type ? <p className="text-[12.5px] font-semibold text-ink-2">{form.type}</p> : null}
                        <p className="whitespace-pre-line">{form.message}</p>
                      </td>
                    ) : null}
                    <td className="px-4 py-3">
                      <Origin context={form.context} />
                      {form.context.page ? <p className="text-[12.5px] text-ink-3">{form.context.page}</p> : null}
                    </td>
                    <td className="px-4 py-3">
                      {form.emailed ? (
                        <span className="text-[#0f7a5f]">Enviado</span>
                      ) : (
                        <span className="font-semibold text-[#a1332f]">No salió</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <FormDelete id={form.id} label={form.email} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </AdminShell>
  );
}

function WhatsappView({ visits, shown, searching }: { visits: WaVisit[]; shown: WaVisit[]; searching: boolean }) {
  const bySource = countBy(visits, (v) => v.context.source);
  const byButton = countBy(
    visits.flatMap((v) => [...new Set(v.clicks.map((c) => c.origin))].map((origin) => ({ origin }))),
    (row) => row.origin,
  );
  const byCampaign = countBy(
    visits.filter((v) => v.context.campaign),
    (v) => v.context.campaign,
  ).slice(0, 8);

  return (
    <>
      <p className="mt-4 max-w-3xl text-[13px] text-ink-3">
        Cada visita lleva un código al final del mensaje de WhatsApp, por ejemplo{" "}
        <span className="font-mono">(web-home · ref H7K2Q)</span>. Cuando llegue un chat, busca ese código aquí para ver de
        qué anuncio, página y botón vino. Un clic no garantiza que la persona haya mandado el mensaje; el código en el chat sí.
      </p>

      {!searching && visits.length > 0 ? (
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          {[
            { title: "Por fuente", rows: bySource },
            { title: "Por botón", rows: byButton.map(([k, n]) => [buttonLabel(k), n] as [string, number]) },
            { title: "Por campaña", rows: byCampaign },
          ].map((block) => (
            <div key={block.title} className="card p-5">
              <p className="text-[12.5px] font-semibold uppercase tracking-[0.06em] text-ink-3">{block.title}</p>
              {block.rows.length === 0 ? (
                <p className="mt-2 text-[13.5px] text-ink-3">Sin datos de campaña todavía.</p>
              ) : (
                <ul className="mt-2 space-y-1.5 text-[14px]">
                  {block.rows.map(([label, n]) => (
                    <li key={label} className="flex justify-between gap-3">
                      <span className="truncate">{label}</span>
                      <span className="font-semibold tabular-nums">{n}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      ) : null}

      <div className="card mt-4 overflow-x-auto">
        {shown.length === 0 ? (
          <p className="p-6 text-[14px] text-ink-2">
            {searching ? "Ningún código coincide. Revisa que esté bien escrito (5 letras y números)." : "Todavía no hay clics registrados."}
          </p>
        ) : (
          <table className="w-full text-left text-[14px]">
            <thead className="border-b border-line text-[12px] uppercase tracking-[0.06em] text-ink-3">
              <tr>
                <th className="px-4 py-3">Código</th>
                <th className="px-4 py-3">Último clic</th>
                <th className="px-4 py-3">De dónde llegó</th>
                <th className="px-4 py-3">Botón y página</th>
                <th className="px-4 py-3 text-right">Clics</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line align-top">
              {shown.map((visit) => {
                const last = visit.clicks[visit.clicks.length - 1];
                return (
                  <tr key={visit.code}>
                    <td className="px-4 py-3 font-mono font-semibold">{visit.code}</td>
                    <td className="whitespace-nowrap px-4 py-3">{when(visit.last)}</td>
                    <td className="px-4 py-3">
                      <Origin context={visit.context} />
                    </td>
                    <td className="px-4 py-3">
                      {last ? (
                        <>
                          <p>{buttonLabel(last.origin)}</p>
                          <p className="text-[12.5px] text-ink-3">{last.page || "—"}</p>
                        </>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">{visit.clicks.length}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}

const KIND: Record<string, string> = {
  llamada: "Llamada",
  correo: "Correo",
  "mercado-libre": "Mercado Libre",
  distribuidor: "Sitio de distribuidor",
  externo: "Otro enlace",
};

function ClicksView({ clicks, shown, searching }: { clicks: ContactClick[]; shown: ContactClick[]; searching: boolean }) {
  const byKind = countBy(clicks, (c) => KIND[c.kind] ?? c.kind);
  const byLabel = countBy(
    clicks.filter((c) => c.kind === "llamada" || c.kind === "distribuidor"),
    (c) => c.label || c.target,
  ).slice(0, 10);
  const bySource = countBy(clicks, (c) => c.context.source);

  return (
    <>
      <p className="mt-4 max-w-3xl text-[13px] text-ink-3">
        Cada clic que sale del sitio hacia un contacto: llamadas, correos, Mercado Libre y sitios de distribuidores. Úsalo
        para preguntarle a cada distribuidor por las ventas que llegaron desde la web. También se mandan a Google Analytics
        (eventos click_to_call, click_email, click_outbound y generate_lead). El código une los clics de una misma visita con
        su WhatsApp.
      </p>

      {!searching && clicks.length > 0 ? (
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          {[
            { title: "Por tipo", rows: byKind },
            { title: "Distribuidores más contactados", rows: byLabel },
            { title: "Por fuente", rows: bySource },
          ].map((block) => (
            <div key={block.title} className="card p-5">
              <p className="text-[12.5px] font-semibold uppercase tracking-[0.06em] text-ink-3">{block.title}</p>
              {block.rows.length === 0 ? (
                <p className="mt-2 text-[13.5px] text-ink-3">Sin datos todavía.</p>
              ) : (
                <ul className="mt-2 space-y-1.5 text-[14px]">
                  {block.rows.map(([label, n]) => (
                    <li key={label} className="flex justify-between gap-3">
                      <span className="truncate">{label}</span>
                      <span className="font-semibold tabular-nums">{n}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      ) : null}

      <div className="card mt-4 overflow-x-auto">
        {shown.length === 0 ? (
          <p className="p-6 text-[14px] text-ink-2">{searching ? "Nada coincide con la búsqueda." : "Todavía no hay clics registrados."}</p>
        ) : (
          <table className="w-full text-left text-[14px]">
            <thead className="border-b border-line text-[12px] uppercase tracking-[0.06em] text-ink-3">
              <tr>
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Tipo</th>
                <th className="px-4 py-3">A quién</th>
                <th className="px-4 py-3">De dónde llegó</th>
                <th className="px-4 py-3">Página</th>
                <th className="px-4 py-3">Código</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line align-top">
              {shown.map((click) => (
                <tr key={click.id}>
                  <td className="whitespace-nowrap px-4 py-3">{when(click.at)}</td>
                  <td className="px-4 py-3">{KIND[click.kind] ?? click.kind}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold">{click.label || click.target}</p>
                    {click.label && click.target ? <p className="text-[12.5px] text-ink-3">{click.target}</p> : null}
                  </td>
                  <td className="px-4 py-3">
                    <Origin context={click.context} />
                  </td>
                  <td className="px-4 py-3 text-ink-2">{click.context.page || "—"}</td>
                  <td className="px-4 py-3 font-mono">{click.ref || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
