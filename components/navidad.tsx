"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { pad, splitDuration, useNow } from "@/lib/clock";
import { commerce, formatMoney, secondUnitLive } from "@/lib/commerce";
import type { Dict } from "@/lib/dict";
import { fill, localePath, type Locale } from "@/lib/i18n";
import { buyableProducts } from "@/lib/site";

/**
 * Temática de Navidad: % de descuento (en todos los equipos o en la segunda
 * unidad), kit de regalo y 3 o 6 meses sin intereses. Todo sale de commerce.secondUnit (se edita en el panel):
 * fuera de las fechas o apagada, nada de esto se dibuja.
 */

const RED = "#d42b3c";
const GOLD = "#f5c451";

export function useNavidad() {
  const now = useNow();
  const { percentOff, endsAt, appliesTo } = commerce.secondUnit;
  const live = now > 0 && secondUnitLive(now);
  const msLeft = Math.max(0, new Date(endsAt).getTime() - now);
  const lastDay = live && msLeft <= 86_400_000;
  return { live, msLeft, lastDay, percentOff, endsAt, all: appliesTo === "all" };
}

/** Mensualidad a 6 meses del equipo más barato, redondeada hacia arriba al peso. */
function fromMonthly(locale: Locale) {
  const prices = buyableProducts().filter((product) => !product.accessory && !product.comingSoon).map((product) => product.priceCents);
  if (!prices.length) return null;
  return formatMoney(Math.ceil(Math.min(...prices) / commerce.msiMonths / 100) * 100, locale);
}

const endDay = (endsAt: string, locale: Locale) =>
  new Date(endsAt).toLocaleDateString(locale === "en" ? "en-US" : "es-MX", { day: "numeric", month: "long", timeZone: "America/Mexico_City" });

function Clock({ msLeft }: { msLeft: number }) {
  const { days, hours, minutes, seconds } = splitDuration(msLeft);
  return (
    <span className="flex items-center gap-1.5 text-center">
      {(
        [
          [days, "d"],
          [hours, "h"],
          [minutes, "m"],
          [seconds, "s"],
        ] as const
      ).map(([value, unit]) => (
        <span key={unit} className="min-w-[40px] rounded-lg border border-[#f5c451]/40 bg-black/35 px-1.5 py-1">
          <span className="block font-display text-[17px] font-bold tabular-nums leading-none text-[#f5c451]">{pad(value)}</span>
          <span className="text-[9px] uppercase text-white/60">{unit}</span>
        </span>
      ))}
    </span>
  );
}

/** Franja de luces de colores, arriba y abajo de la portada. */
function Lights() {
  return <div aria-hidden="true" className="h-2 bg-[repeating-linear-gradient(90deg,#d42b3c_0_22px,#f5c451_22px_44px,#1f8a5b_44px_66px)]" />;
}

/** Portada de la promo en el inicio, arriba de todo. */
export function NavidadHero({ locale, dict }: { locale: Locale; dict: Dict }) {
  const { live, msLeft, lastDay, percentOff, endsAt, all } = useNavidad();
  if (!live) return null;
  const text = dict.navidad;
  const monthly = fromMonthly(locale);

  // Compacta: una franja de ~150 px en escritorio para que la portada se vea sin bajar.
  return (
    <section aria-label={text.title} className="relative overflow-hidden bg-[radial-gradient(90%_140%_at_85%_10%,#1f6b45_0%,#0d3b27_45%,#06200f_100%)] text-white">
      <Lights />
      <div className="shell flex flex-col gap-4 py-5 md:flex-row md:items-center md:justify-between md:gap-8 md:py-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <p className="rounded-md px-2.5 py-0.5 font-display text-[11px] font-extrabold uppercase tracking-[0.16em] text-white" style={{ backgroundColor: RED }}>
              {lastDay ? text.lastDay : text.title}
            </p>
            <p className="font-display text-[clamp(26px,3.4vw,40px)] font-extrabold leading-none tracking-tight">
              <span style={{ color: GOLD }}>{percentOff}%</span> {text.offWord}
              <span className="ml-2 text-[clamp(16px,1.8vw,22px)] font-bold">{all ? text.allHeadline : text.headline}</span>
            </p>
          </div>
          <p className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[13.5px] text-white/85 md:text-[14.5px]">
            <span><span aria-hidden="true">🎁 </span>{text.kit}</span>
            <span>
              <span aria-hidden="true">💳 </span>
              <strong style={{ color: GOLD }}>{text.msi}</strong>
              {monthly ? ` · ${fill(text.msiFrom, { monthly })}` : ""}
            </span>
            <span><span aria-hidden="true">🚚 </span>{text.shipping}</span>
          </p>
          <p className="mt-1.5 hidden text-[11.5px] text-white/55 md:block">{fill(all ? text.allNote : text.note, { date: endDay(endsAt, locale) })}</p>
        </div>
        <div className="flex shrink-0 items-center gap-3 md:gap-4">
          <div>
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/60">{text.endsIn}</p>
            <Clock msLeft={msLeft} />
          </div>
          <Link href={localePath(locale, "/products")} className="btn self-end text-black hover:brightness-95" style={{ backgroundColor: GOLD }}>
            {text.cta}
          </Link>
        </div>
      </div>
      <Lights />
    </section>
  );
}

/** Precio de la segunda unidad y los MSI, para tarjetas y página de producto. */
export function NavidadPrice({ priceCents, accessory, locale, dict }: { priceCents: number; accessory?: boolean; locale: Locale; dict: Dict["navidad"] }) {
  const { live, percentOff, all } = useNavidad();
  if (!live || accessory) return null;
  const second = priceCents - Math.round((priceCents * percentOff) / 100);
  return (
    <p className="mt-2 inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg bg-[#0d3b27] px-3 py-1.5 text-[13.5px] font-semibold text-white">
      <span className="rounded px-1.5 py-0.5 font-bold text-white" style={{ backgroundColor: RED }}>
        -{percentOff}%
      </span>
      {fill(all ? dict.allPrice : dict.price, { price: formatMoney(second, locale) })}
      <span style={{ color: GOLD }}>· {dict.msiShort}</span>
    </p>
  );
}

/** Burbuja flotante arriba de WhatsApp. No sale en el pago. */
export function NavidadBubble({ locale, dict }: { locale: Locale; dict: Dict }) {
  const pathname = usePathname() ?? "";
  const { live, percentOff, all, endsAt } = useNavidad();
  const [open, setOpen] = useState(false);
  if (!live || /\/(checkout|thank-you|order)(\/|$)/.test(pathname)) return null;
  const text = dict.navidad;

  return (
    // En la página de producto, arriba de la barra de compra fija del celular.
    <div className={`fixed right-4 z-40 flex flex-col items-end gap-3 ${/\/products\/[^/]+$/.test(pathname) ? "bottom-32 md:bottom-24" : "bottom-24"}`}>
      {open ? (
        <div role="dialog" aria-label={text.title} className="w-[300px] max-w-[calc(100vw-2rem)] rounded-3xl border border-[#f5c451]/40 bg-[#0d3b27] p-5 text-white shadow-[var(--shadow-lift)]">
          <div className="flex items-start justify-between gap-3">
            <p className="font-display text-[17px] font-bold leading-tight" style={{ color: GOLD }}>
              {text.title}
            </p>
            <button type="button" onClick={() => setOpen(false)} aria-label={text.close} className="text-white/60 hover:text-white">
              ✕
            </button>
          </div>
          <p className="mt-3 text-[14px] leading-snug">{fill(all ? text.allBubble : text.bubble, { percent: percentOff, date: endDay(endsAt, locale) })}</p>
          <Link href={localePath(locale, "/products")} onClick={() => setOpen(false)} className="btn mt-4 w-full text-black hover:brightness-95" style={{ backgroundColor: GOLD }}>
            {text.cta}
          </Link>
        </div>
      ) : null}
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={text.open}
        title={text.open}
        className="relative grid h-[68px] w-[68px] place-items-center rounded-full border-2 border-[#f5c451] bg-[#0d3b27] text-center shadow-[0_14px_40px_-10px_rgba(212,43,60,0.8)] transition-transform hover:scale-105 active:scale-95"
      >
        <span aria-hidden="true" className="absolute inset-0 rounded-full bg-[#d42b3c]/30 motion-safe:animate-ping" />
        <span className="relative font-display leading-none">
          <span className="block text-[19px] font-extrabold" style={{ color: GOLD }}>
            -{percentOff}%
          </span>
          <span className="block text-[9px] font-bold uppercase tracking-wider text-white">{text.bubbleTag}</span>
        </span>
      </button>
    </div>
  );
}

/** Contenido de la barra de anuncios durante la promo. */
export function NavidadBar({ dict }: { dict: Dict["navidad"] }) {
  const { msLeft, lastDay, percentOff, all } = useNavidad();
  const { days, hours, minutes, seconds } = splitDuration(msLeft);
  return (
    <span className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 py-1.5 font-semibold">
      <span className="font-display font-extrabold uppercase" style={{ color: GOLD }}>
        {lastDay ? dict.lastDay : dict.title}
      </span>
      <span>{fill(all ? dict.allBar : dict.bar, { percent: percentOff })}</span>
      <span className="tabular-nums" style={{ color: GOLD }}>
        {days > 0 ? `${days}d ` : null}
        {pad(hours)}:{pad(minutes)}:{pad(seconds)}
      </span>
    </span>
  );
}
