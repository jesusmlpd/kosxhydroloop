import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AdminLogin, AdminShell, NoAccess } from "@/components/admin-shell";
import { StatusPill } from "@/components/admin-product-status";
import { adminAccess } from "@/lib/admin-access";
import { formatMoney } from "@/lib/commerce";
import { products } from "@/lib/site";
import { CODE_DEFAULTS } from "@/lib/store-settings";
import { PRODUCT_COPY_BASE, readStoreSettings } from "@/lib/store-settings-server";

export const metadata: Metadata = {
  title: "Productos | Hydroloop®",
  robots: { index: false, follow: false },
};

// Siempre fresco: la lista muestra lo que hay guardado en este momento.
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const access = await adminAccess("tienda");
  if (access === "login") return <AdminLogin error={Boolean(error)} next="/admin/tienda/productos" />;
  if (access === "denied") return <NoAccess />;

  const settings = await readStoreSettings();
  return (
    <AdminShell active="/admin/tienda/productos" title="Productos">
      <p className="mt-3 max-w-2xl text-[14.5px] text-ink-2">
        Abre un producto para cambiar sus fotos, textos, precio, inventario y cómo aparece en Google.
      </p>
      <ul className="card mt-8 divide-y divide-line overflow-hidden">
        {products.map((product) => {
          const base = CODE_DEFAULTS.products[product.id];
          const over = settings.products[product.id] ?? {};
          const status = over.status ?? base.status;
          const stock = over.stock ?? base.stock;
          const price = over.priceCents ?? base.priceCents;
          return (
            <li key={product.id}>
              <Link href={`/admin/tienda/productos/${product.id}`} className="flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-mist sm:px-5">
                <span className="relative block h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-line bg-white">
                  <Image src={over.gallery?.[0] ?? base.image} alt="" fill sizes="56px" className="object-contain p-1" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display text-[15px] font-semibold">
                    {over.copy?.es?.name ?? PRODUCT_COPY_BASE.es[product.slug].name}
                  </span>
                  <span className={`mt-0.5 block text-[13px] ${status === "active" && stock === 0 ? "text-[#a1332f]" : "text-ink-3"}`}>
                    {status === "soon" ? "Sin inventario todavía" : `${stock} disponibles`}
                  </span>
                </span>
                <StatusPill status={status} />
                <span className="hidden w-24 text-right text-[14px] font-semibold tabular-nums sm:block">
                  {price > 0 ? formatMoney(price, "es") : "Sin precio"}
                </span>
                <span aria-hidden className="text-ink-3">›</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </AdminShell>
  );
}
