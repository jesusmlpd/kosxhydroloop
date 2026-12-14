import { NextResponse } from "next/server";
import { apiAccess } from "@/lib/admin-access";
import { loadOrders } from "@/lib/admin-data";
import { buildCustomers, itemsText, leadStatus, marketable, toCsv } from "@/lib/admin-customers";
import { logAudit } from "@/lib/audit";
import { listLeads } from "@/lib/leads";
import { dayFromMs } from "@/lib/date-range";
import { SEGMENTS, buildProspects, filterProspects, loadCalculator, type Segment } from "@/lib/calculator";

export const dynamic = "force-dynamic";

/** CSV de clientes o de leads. Los leads salen solo con consentimiento, salvo que se pida "todos". */
export async function GET(request: Request) {
  const access = await apiAccess("clientes");
  if (!("session" in access)) return NextResponse.json({ ok: false }, { status: access.status });

  const params = new URL(request.url).searchParams;
  const tipo = params.get("tipo") === "leads" ? "leads" : params.get("tipo") === "calculadora" ? "calculadora" : "clientes";
  let csv: string;
  if (tipo === "calculadora") {
    const data = await loadCalculator();
    const seg = SEGMENTS.some((s) => s.id === params.get("seg")) ? (params.get("seg") as Segment) : "todos";
    const now = Date.now();
    const list = filterProspects(buildProspects(data?.rows ?? [], (await loadOrders()) ?? [], now), seg, params.get("q") ?? "", now);
    csv = toCsv(
      ["Nombre", "Correo", "Teléfono", "Prioridad", "Puntaje", "Ya compró", "Minutos de espera", "Personas", "Baños por semana", "Litros al año", "Veces que calculó", "Primer cálculo", "Último cálculo"],
      list.map((p) => [p.name, p.email, p.phone, p.bought ? "" : p.priority, p.score, p.bought ? "Sí" : "No", p.minutes, p.people, p.showers, p.litersYear, p.times, dayFromMs(p.first), dayFromMs(p.last)]),
    );
  } else if (tipo === "clientes") {
    const customers = buildCustomers((await loadOrders()) ?? []);
    csv = toCsv(
      ["Correo", "Nombre", "Teléfono", "Ciudad", "Pedidos", "Total gastado (MXN)", "Última compra"],
      customers.map((c) => [c.email, c.name, c.phone, c.city, c.orders, (c.spentCents / 100).toFixed(2), dayFromMs(c.lastOrder * 1000)]),
    );
  } else {
    const all = params.get("alcance") === "todos";
    const leads = (await listLeads(5000)).filter((lead) => (all ? true : marketable(lead)));
    csv = toCsv(
      ["Correo", "Nombre", "Teléfono", "Estado", "Carrito", "Cupón", "Primera vez", "Última vez"],
      leads.map((l) => [l.email, l.name, l.phone, leadStatus(l), itemsText(l.items), l.coupon, dayFromMs(l.firstSeen), dayFromMs(l.lastSeen)]),
    );
  }
  await logAudit(access.session.email, "Exportó CSV", tipo === "calculadora" ? `calculadora (${params.get("seg") ?? "todos"})` : tipo === "leads" ? `leads (${params.get("alcance") === "todos" ? "todos" : "solo con consentimiento"})` : "clientes");
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="hydroloop-${tipo}-${dayFromMs(Date.now())}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
