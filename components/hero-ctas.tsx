"use client";

import Link from "next/link";
import { useEffect } from "react";
import { WhatsappLink } from "@/components/whatsapp-link";
import { collectBehavior } from "@/lib/track";

/**
 * Los dos caminos de la portada: Comprar (principal) y WhatsApp (secundario).
 * Cada clic cuenta en la medición propia (hero_buy_click / hero_wa_click),
 * por dispositivo y fuente, para compararlo contra el scroll de la ficha.
 */
export function HeroCtas({
  buyHref,
  buyLabel,
  waLabel,
  waText,
}: {
  buyHref: string;
  buyLabel: string;
  waLabel: string;
  waText: string;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <Link
        href={buyHref}
        onClick={() => collectBehavior("hero_buy_click")}
        className="btn w-full bg-aqua text-[#04141b] shadow-[0_14px_44px_-10px_rgba(67,198,192,0.75)] hover:brightness-105 sm:w-auto"
      >
        {buyLabel}
      </Link>
      <div onClickCapture={() => collectBehavior("hero_wa_click")} className="w-full sm:w-auto">
        <WhatsappLink
          origin="hero"
          text={waText}
          className="btn w-full gap-2 border border-white/30 text-white hover:bg-white/10 sm:w-auto"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="text-[#25d366]">
            <path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5Zm4.2 11.7c-.2.6-1.2 1.1-1.7 1.1-.4.1-1 .1-1.6-.1a13 13 0 0 1-1.5-.6c-2.6-1.1-4.2-3.7-4.4-3.9-.1-.2-1-1.4-1-2.6 0-1.2.6-1.8.9-2 .2-.3.5-.3.7-.3h.5c.2 0 .4-.1.6.4l.8 2c.1.2.1.4 0 .6l-.3.5-.4.5c-.1.1-.3.3-.1.6.1.3.6 1 1.3 1.7.9.8 1.7 1.1 2 1.2.3.1.4.1.6-.1l.9-1c.2-.3.4-.2.7-.1l1.8.8c.3.2.5.2.5.4.1 0 .1.5-.3 1Z" />
          </svg>
          {waLabel}
        </WhatsappLink>
      </div>
    </div>
  );
}

/** Una visita al inicio por carga de página (home_view). */
export function HomeTracker() {
  useEffect(() => {
    collectBehavior("home_view");
  }, []);
  return null;
}
