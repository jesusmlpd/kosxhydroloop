"use client";

import { useEffect, useState } from "react";
import { cart } from "@/lib/cart";
import { useNavidad } from "@/components/navidad";
import { formatMoney } from "@/lib/commerce";
import type { Dict } from "@/lib/dict";
import type { Locale } from "@/lib/i18n";
import type { Product } from "@/lib/site";

/**
 * Barra de compra fija en movil. Se ve siempre que el boton principal no esta
 * en pantalla, tambien al llegar: en Clarity, 7 de cada 10 visitas desde los
 * anuncios se iban sin bajar a "Agregar al carrito" (queda en la segunda
 * pantalla). Se esconde solo mientras el boton principal se ve.
 * En escritorio no existe: alla el panel de compra es sticky.
 */
export function StickyBuyBar({
  product,
  name,
  locale,
  dict,
}: {
  product: Product;
  name: string;
  locale: Locale;
  dict: Dict;
}) {
  const [visible, setVisible] = useState(false);
  const navidad = useNavidad();

  useEffect(() => {
    const anchor = document.getElementById("buy-anchor");

    // Doble senal a proposito: el IntersectionObserver es preciso, pero hay
    // contextos donde no dispara (paneles ocultos, webviews raras). El scroll
    // listener pasivo garantiza que la barra aparezca igual.
    const onScroll = () => {
      if (!anchor) {
        setVisible(window.scrollY > 480);
        return;
      }
      const rect = anchor.getBoundingClientRect();
      setVisible(rect.bottom < 0 || rect.top > window.innerHeight);
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    let observer: IntersectionObserver | null = null;
    if (anchor && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        ([entry]) => setVisible(!entry.isIntersecting),
        { threshold: 0 },
      );
      observer.observe(anchor);
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      observer?.disconnect();
    };
  }, []);

  if (product.stock <= 0 || !product.buyable) return null;

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md transition-transform duration-300 md:hidden ${
        visible ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-[14px] font-semibold">{name}</p>
          <p className="text-[15px] font-bold tabular-nums">
            {formatMoney(product.priceCents, locale, product.currency)}{" "}
            <span className="text-[11px] font-medium text-ink-3">{dict.products.ivaIncluded}</span>
          </p>
          <p className="text-[11.5px] font-semibold leading-tight text-[#0f7a5f] dark:text-[#5fd6b0]">
            {navidad.live && !product.accessory ? (navidad.all ? dict.navidad.allBarShort : dict.navidad.barShort).replace("{percent}", String(navidad.percentOff)) : dict.navidad.msiShort}
          </p>
        </div>
        <button
          type="button"
          onClick={() => cart.add(product.id, 1)}
          className="btn btn-primary shrink-0"
        >
          {dict.products.addToCart}
        </button>
      </div>
    </div>
  );
}
