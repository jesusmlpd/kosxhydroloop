import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminLogin, AdminShell, NoAccess } from "@/components/admin-shell";
import { ProductEditor, type CopyForm } from "@/components/admin-product";
import { adminAccess } from "@/lib/admin-access";
import { kvAvailable, kvConfigured } from "@/lib/kv";
import { listImages } from "@/lib/media";
import { textToHtml } from "@/lib/rich-text";
import { findProductById, products, site } from "@/lib/site";
import { CODE_DEFAULTS } from "@/lib/store-settings";
import { PRODUCT_COPY_BASE, readStoreSettings } from "@/lib/store-settings-server";

export const metadata: Metadata = {
  title: "Editar producto | Hydroloop®",
  robots: { index: false, follow: false },
};

// Siempre fresco: el formulario parte de lo que hay guardado en este momento.
export const dynamic = "force-dynamic";

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const access = await adminAccess("tienda");
  if (access === "login") return <AdminLogin error={Boolean(error)} next={`/admin/tienda/productos/${id}`} />;
  if (access === "denied") return <NoAccess />;
  const product = findProductById(id);
  if (!product) notFound();

  const settings = await readStoreSettings();
  const factory = (locale: "es" | "en"): CopyForm => {
    const copy = PRODUCT_COPY_BASE[locale][product.slug];
    return {
      name: copy.name,
      tagline: copy.tagline,
      bodyHtml: textToHtml(copy.body),
      ideal: copy.ideal,
      includes: copy.includes.join("\n"),
      specs: copy.specs,
      seoTitle: copy.name,
      metaDescription: copy.metaDescription,
      longTitle: copy.seo.title,
      longText: copy.seo.paragraphs.join("\n\n"),
    };
  };
  const base = CODE_DEFAULTS.products[id];
  const copyBase = { es: factory("es"), en: factory("en") };
  const uploaded = kvAvailable() ? await listImages().catch(() => []) : [];
  // Fotos que salieron de la galería el 18 dic: siguen a la mano por si se quieren regresar.
  const retired = ["equipo-3", "equipo-4", "equipo-5", "equipo-6", "laminador"].map((name) => `/media/gallery/${name}.webp`);
  const library = [...new Set([...uploaded, ...products.flatMap((item) => CODE_DEFAULTS.products[item.id].gallery), ...retired])];
  const title = settings.products[id]?.copy?.es?.name ?? copyBase.es.name;

  return (
    <AdminShell active={`/admin/tienda/productos/${id}`} title={title}>
      <Link href="/admin/tienda/productos" className="mt-2 inline-block text-[14px] font-semibold text-deep hover:underline">
        ‹ Todos los productos
      </Link>
      <ProductEditor
        id={id}
        slug={product.slug}
        siteUrl={site.url}
        base={base}
        copyBase={copyBase}
        saved={settings.products[id] ?? {}}
        mercadoLibre={settings.mercadoLibre[id] ?? ""}
        library={library}
        canSave={kvAvailable()}
        usingMemory={!kvConfigured()}
      />
    </AdminShell>
  );
}
