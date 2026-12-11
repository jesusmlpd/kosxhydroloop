"use client";

import { useEffect } from "react";
import { collectBehavior } from "@/lib/track";

/**
 * Medicion propia de lo que pasa en la ficha de producto: profundidad de scroll
 * y si la visita llego al boton de comprar. Cada hito cuenta una vez por carga
 * de pagina. Anonimo, sin cookies y sin romper la tienda si falla.
 */
export function BehaviorTracker() {
  useEffect(() => {
    collectBehavior("pdp_view");
    const sent = new Set<string>();
    const fire = (name: string) => {
      if (sent.has(name)) return;
      sent.add(name);
      collectBehavior(name);
    };

    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      if (max <= 0) return;
      const pct = (window.scrollY / max) * 100;
      for (const mark of [25, 50, 75]) if (pct >= mark) fire(`scroll_${mark}`);
      if (pct >= 97) fire("scroll_100");
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    let observer: IntersectionObserver | null = null;
    const anchor = document.getElementById("buy-anchor");
    if (anchor && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
          fire("buy_seen");
          observer?.disconnect();
        }
      });
      observer.observe(anchor);
    }
    return () => {
      window.removeEventListener("scroll", onScroll);
      observer?.disconnect();
    };
  }, []);
  return null;
}
