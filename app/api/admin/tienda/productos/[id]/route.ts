import { NextResponse } from "next/server";
import { apiAccess } from "@/lib/admin-access";
import { logAudit } from "@/lib/audit";
import { kvAvailable } from "@/lib/kv";
import { findProductById } from "@/lib/site";
import { CODE_DEFAULTS, isMercadoLibreUrl, sanitizeSettings } from "@/lib/store-settings";
import { PRODUCT_COPY_BASE, readStoreSettings, saveStoreSettings } from "@/lib/store-settings-server";

/** Guarda la ficha de un producto. Solo toca ese producto: lo demas se queda como esta. */
export const dynamic = "force-dynamic";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const access = await apiAccess("tienda");
  if (!("session" in access)) return NextResponse.json({ ok: false }, { status: access.status });
  if (!kvAvailable()) return NextResponse.json({ ok: false, error: "no_database" }, { status: 503 });

  const { id } = await params;
  const product = findProductById(id);
  if (!product) return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  const body = (await request.json().catch(() => null)) as { product?: Record<string, unknown>; mercadoLibre?: unknown } | null;
  if (!body?.product || typeof body.product !== "object") {
    return NextResponse.json({ ok: false, error: "bad_body" }, { status: 400 });
  }

  const link = typeof body.mercadoLibre === "string" ? body.mercadoLibre.trim() : "";
  if (link && !isMercadoLibreUrl(link)) return NextResponse.json({ ok: false, error: "bad_link" }, { status: 422 });

  const current = await readStoreSettings();
  const settings = sanitizeSettings({
    ...current,
    products: { ...current.products, [id]: body.product },
    mercadoLibre: { ...current.mercadoLibre, [id]: link },
  });
  const saved = settings.products[id] ?? {};
  const base = CODE_DEFAULTS.products[id];
  // Publicar sin precio lo regalaria: se detiene aqui aunque el panel ya lo avise.
  if ((saved.status ?? base.status) === "active" && (saved.priceCents ?? base.priceCents) <= 0) {
    return NextResponse.json({ ok: false, error: "no_price" }, { status: 422 });
  }

  try {
    await saveStoreSettings(settings);
    await logAudit(access.session.email, "Editó un producto", saved.copy?.es?.name ?? PRODUCT_COPY_BASE.es[product.slug].name);
  } catch (error) {
    console.error("[productos] no se pudo guardar", error);
    return NextResponse.json({ ok: false, error: "save_failed" }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
