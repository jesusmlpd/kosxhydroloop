"use client";

import { useEffect } from "react";
import { trackOutboundClick } from "@/lib/track";

/**
 * Escucha todos los clics del sitio y registra los que salen hacia un contacto:
 * llamadas, correos, Mercado Libre y sitios de distribuidores. WhatsApp tiene su
 * propio registro (WhatsappLink). Un enlace puede afinar el registro con
 * data-track (tipo) y data-label (a quien).
 */
export function ClickTracker() {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      const anchor = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute("href") ?? "";
      let kind = anchor.dataset.track ?? "";
      let target = "";
      if (href.startsWith("tel:")) {
        kind ||= "llamada";
        target = href.slice(4);
      } else if (href.startsWith("mailto:")) {
        kind ||= "correo";
        target = href.slice(7).split("?")[0];
      } else {
        let url: URL;
        try {
          url = new URL(anchor.href);
        } catch {
          return;
        }
        if (url.origin === window.location.origin) return;
        if (/(^|\.)whatsapp\.com$|^wa\.me$/.test(url.hostname)) return;
        if (!/^https?:$/.test(url.protocol)) return;
        kind ||= /mercadolibre|meli\.la/.test(url.hostname) ? "mercado-libre" : "externo";
        target = url.hostname.replace(/^www\./, "");
      }
      const label = anchor.dataset.label ?? (anchor.textContent ?? "").replace(/\s+/g, " ").trim();
      trackOutboundClick({ kind, label, target });
    }
    document.addEventListener("click", onClick, { capture: true });
    // Clic con la rueda (abrir en otra pestana) tambien cuenta.
    const onAux = (event: MouseEvent) => event.button === 1 && onClick(event);
    document.addEventListener("auxclick", onAux, { capture: true });
    return () => {
      document.removeEventListener("click", onClick, { capture: true });
      document.removeEventListener("auxclick", onAux, { capture: true });
    };
  }, []);
  return null;
}
