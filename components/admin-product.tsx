"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { STATUS_LABEL } from "@/components/admin-product-status";
import { RichEditor } from "@/components/admin-rich-editor";
import { formatMoney } from "@/lib/commerce";
import {
  isMercadoLibreUrl,
  PRODUCT_STATUSES,
  type ProductCopy,
  type ProductOverride,
  type ProductStatus,
} from "@/lib/store-settings";

type Locale = "es" | "en";
type Spec = { label: string; value: string };

/** Textos tal como se editan: las listas van una por renglon. */
export type CopyForm = {
  name: string;
  tagline: string;
  bodyHtml: string;
  ideal: string;
  includes: string;
  specs: Spec[];
  seoTitle: string;
  metaDescription: string;
  longTitle: string;
  longText: string;
};

type Base = {
  priceCents: number;
  compareAtCents: number | null;
  stock: number;
  status: ProductStatus;
  sku: string;
  weightKg: number | null;
  dimensions: string | null;
  gallery: string[];
};

type Form = {
  price: string;
  compareAt: string;
  cost: string;
  stock: string;
  oversell: boolean;
  status: ProductStatus;
  sku: string;
  weight: string;
  dimensions: string;
  gallery: string[];
  mercadoLibre: string;
  copy: Record<Locale, CopyForm>;
};

const pesos = (cents: number | null | undefined) => (cents ? String(cents / 100) : "");
const toCents = (value: string) => Math.round(Number(value.replace(/[$,\s]/g, "")) * 100);
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const lines = (value: string) => value.split("\n").map((line) => line.trim()).filter(Boolean);

function copyForm(base: CopyForm, saved: ProductCopy = {}): CopyForm {
  const { includes, ...rest } = saved;
  return { ...base, seoTitle: saved.name ?? base.seoTitle, ...rest, includes: includes?.join("\n") ?? base.includes };
}

/** Solo lo distinto al texto de fabrica: asi un cambio futuro en el codigo se sigue viendo. */
function copyPayload(form: CopyForm, base: CopyForm): ProductCopy {
  const out: ProductCopy = {};
  for (const key of ["name", "tagline", "bodyHtml", "ideal", "metaDescription", "longTitle", "longText"] as const) {
    const value = form[key].trim();
    if (value && value !== base[key]) out[key] = value;
  }
  // El titulo para Google sigue al nombre mientras nadie lo cambie.
  if (form.seoTitle.trim() && form.seoTitle.trim() !== form.name.trim()) out.seoTitle = form.seoTitle.trim();
  const includes = lines(form.includes);
  if (includes.length && !same(includes, lines(base.includes))) out.includes = includes;
  const specs = form.specs.filter((spec) => spec.label.trim() && spec.value.trim());
  if (specs.length && !same(specs, base.specs)) out.specs = specs;
  return out;
}

/** Reduce la foto en el navegador: pesa menos en la tienda y cabe en la base. */
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  for (const [side, quality] of [[1600, 0.86], [1400, 0.78], [1100, 0.7]] as const) {
    const scale = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext("2d") as CanvasRenderingContext2D;
    const encode = (type: string) => new Promise<Blob | null>((done) => canvas.toBlob(done, type, quality));
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    let blob = await encode("image/webp");
    if (blob?.type !== "image/webp") {
      // Safari no genera WebP: JPEG, con fondo blanco porque no guarda transparencia.
      context.globalCompositeOperation = "destination-over";
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      blob = await encode("image/jpeg");
    }
    if (blob && blob.size <= 690_000) return blob;
  }
  throw new Error("too_big");
}

const ERRORS: Record<string, string> = {
  no_database: "Conecta la base de datos para guardar.",
  no_price: "Ponle precio al producto antes de dejarlo activo.",
  bad_link: "Revisa el enlace de Mercado Libre.",
};

export function ProductEditor({
  id,
  slug,
  siteUrl,
  base,
  copyBase,
  saved,
  mercadoLibre,
  library,
  canSave,
  usingMemory,
}: {
  id: string;
  slug: string;
  siteUrl: string;
  base: Base;
  copyBase: Record<Locale, CopyForm>;
  saved: ProductOverride;
  mercadoLibre: string;
  /** Fotos que ya estan en el sitio, para elegir sin volver a subirlas. */
  library: string[];
  canSave: boolean;
  usingMemory: boolean;
}) {
  const router = useRouter();
  const [initial, setInitial] = useState<Form>(() => ({
    price: pesos(saved.priceCents ?? base.priceCents),
    compareAt: pesos(saved.compareAtCents === undefined ? base.compareAtCents : saved.compareAtCents),
    cost: pesos(saved.costCents),
    stock: String(saved.stock ?? base.stock),
    oversell: saved.oversell ?? false,
    status: saved.status ?? base.status,
    sku: saved.sku ?? base.sku,
    weight: String((saved.weightKg === undefined ? base.weightKg : saved.weightKg) ?? ""),
    dimensions: saved.dimensions ?? base.dimensions ?? "",
    gallery: saved.gallery ?? base.gallery,
    mercadoLibre,
    copy: { es: copyForm(copyBase.es, saved.copy?.es), en: copyForm(copyBase.en, saved.copy?.en) },
  }));
  const [form, setForm] = useState(initial);
  const [locale, setLocale] = useState<Locale>("es");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const dirty = useMemo(() => !same(form, initial), [form, initial]);
  const set = (patch: Partial<Form>) => {
    setNotice(null);
    setForm((current) => ({ ...current, ...patch }));
  };
  const copy = form.copy[locale];
  const setCopy = (patch: Partial<CopyForm>) => {
    setNotice(null);
    setForm((current) => {
      const before = current.copy[locale];
      const next = { ...before, ...patch };
      if (patch.name !== undefined && before.seoTitle === before.name) next.seoTitle = patch.name;
      return { ...current, copy: { ...current.copy, [locale]: next } };
    });
  };

  // Aviso del navegador si se cierra la pestaña con cambios sin guardar.
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const priceCents = toCents(form.price || "0");
  const compareCents = toCents(form.compareAt || "0");
  const costCents = toCents(form.cost || "0");
  const profit = priceCents - costCents;
  const live = form.status !== "draft";

  function problem(): string | null {
    if (!form.copy.es.name.trim() || !form.copy.en.name.trim()) return "El nombre no puede quedar vacío en ningún idioma.";
    if (form.status === "active" && !(priceCents > 0)) return ERRORS.no_price;
    if (compareCents && compareCents <= priceCents) return "El precio tachado debe ser mayor al precio de venta.";
    if (!/^\d+$/.test(form.stock.trim())) return "Las piezas disponibles deben ser un número entero, aunque sea 0.";
    if (!form.gallery.length) return "Deja al menos una foto.";
    if (form.mercadoLibre.trim() && !isMercadoLibreUrl(form.mercadoLibre.trim())) {
      return "El enlace de Mercado Libre debe empezar con https://meli.la/ o ser de mercadolibre.com.mx.";
    }
    return null;
  }

  async function save() {
    const issue = problem();
    if (issue) return setNotice({ ok: false, text: issue });
    setSaving(true);
    setNotice(null);
    const product: ProductOverride = {};
    if (priceCents !== base.priceCents) product.priceCents = priceCents;
    if ((compareCents || null) !== base.compareAtCents) product.compareAtCents = compareCents || null;
    if (costCents > 0) product.costCents = costCents;
    if (Number(form.stock) !== base.stock) product.stock = Number(form.stock);
    if (form.oversell) product.oversell = true;
    if (form.status !== base.status) product.status = form.status;
    if (form.sku.trim() && form.sku.trim() !== base.sku) product.sku = form.sku.trim();
    const weight = Number(form.weight) > 0 ? Number(form.weight) : null;
    if (weight !== base.weightKg) product.weightKg = weight;
    if (form.dimensions.trim() !== (base.dimensions ?? "")) product.dimensions = form.dimensions.trim();
    if (!same(form.gallery, base.gallery)) product.gallery = form.gallery;
    product.copy = { es: copyPayload(form.copy.es, copyBase.es), en: copyPayload(form.copy.en, copyBase.en) };
    try {
      const response = await fetch(`/api/admin/tienda/productos/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product, mercadoLibre: form.mercadoLibre.trim() }),
      });
      const data = (await response.json()) as { ok?: boolean; error?: string };
      if (response.ok && data.ok) {
        setInitial(form);
        setNotice({ ok: true, text: "Guardado. La tienda ya lo muestra." });
        router.refresh();
      } else {
        setNotice({ ok: false, text: ERRORS[data.error ?? ""] ?? "No se pudo guardar. Intenta de nuevo." });
      }
    } catch {
      setNotice({ ok: false, text: "No se pudo guardar. Revisa tu conexión." });
    } finally {
      setSaving(false);
    }
  }

  // Precio escrito a mano en la descripcion de Google que ya no coincide.
  const metaPrice = /\$\s?([\d,]+(?:\.\d+)?)/.exec(copy.metaDescription)?.[1];
  const staleMeta = metaPrice && toCents(metaPrice) !== priceCents;

  return (
    <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px] xl:items-start">
      <div className="min-w-0 space-y-6">
        {!canSave ? (
          <p className="card p-5 text-[14px] text-ink-2">Falta conectar la base de datos: puedes ver la ficha, pero no guardar.</p>
        ) : usingMemory ? (
          <p className="text-[13px] text-ink-3">Modo desarrollo: los cambios viven en memoria y se pierden al reiniciar.</p>
        ) : null}

        <Gallery images={form.gallery} library={library} disabled={!canSave} onChange={(gallery) => set({ gallery })} />

        <section className="card space-y-5 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[18px]">Textos</h2>
            <div role="group" aria-label="Idioma de los textos" className="flex gap-1 rounded-full bg-mist p-1">
              {(["es", "en"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={locale === value}
                  onClick={() => setLocale(value)}
                  className={`min-h-9 rounded-full px-4 text-[13px] font-semibold ${locale === value ? "bg-surface text-ink shadow-sm" : "text-ink-2"}`}
                >
                  {value === "es" ? "Español" : "Inglés"}
                </button>
              ))}
            </div>
          </div>
          <Field label="Nombre del producto" value={copy.name} max={90} onChange={(name) => setCopy({ name })} />
          <Field label="Frase corta" value={copy.tagline} max={140} onChange={(tagline) => setCopy({ tagline })} hint="Sale debajo del nombre y en las tarjetas." />
          <RichEditor key={locale} label="Descripción" value={copy.bodyHtml} onChange={(bodyHtml) => setCopy({ bodyHtml })} />
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="text-[18px]">Precio</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <Field label="Precio (MXN)" type="number" value={form.price} onChange={(price) => set({ price })} hint="Con IVA incluido." />
            <Field label="Precio tachado (MXN)" type="number" value={form.compareAt} onChange={(compareAt) => set({ compareAt })} hint="Vacío = no se muestra." />
            <Field label="Costo por pieza (MXN)" type="number" value={form.cost} onChange={(cost) => set({ cost })} hint="Solo lo ve el equipo." />
          </div>
          {costCents > 0 && priceCents > 0 ? (
            <p className="mt-4 text-[14px] text-ink-2">
              Ganancia <strong className="tabular-nums text-ink">{formatMoney(profit, "es")}</strong> por pieza, margen{" "}
              <strong className="tabular-nums text-ink">{Math.round((profit / priceCents) * 100)}%</strong>. Compara contra el precio con IVA, sin
              comisiones ni envío.
            </p>
          ) : null}
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="text-[18px]">Inventario y envío</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Piezas disponibles" type="number" value={form.stock} onChange={(stock) => set({ stock })} hint="No baja solo con cada venta: actualízalo aquí." />
            <Field label="SKU" value={form.sku} max={60} onChange={(sku) => set({ sku })} />
            <Field label="Peso (kg)" type="number" value={form.weight} onChange={(weight) => set({ weight })} />
            <Field label="Medidas" value={form.dimensions} max={80} onChange={(dimensions) => set({ dimensions })} />
          </div>
          <label className="mt-4 flex cursor-pointer items-center gap-3 text-[14px] font-medium">
            <input type="checkbox" checked={form.oversell} onChange={(event) => set({ oversell: event.target.checked })} className="h-5 w-5 accent-[#006781]" />
            Seguir vendiendo cuando se agote
          </label>
        </section>

        <section className="card space-y-5 p-5 sm:p-6">
          <div>
            <h2 className="text-[18px]">Detalles de la página</h2>
            <p className="mt-1 text-[13.5px] text-ink-3">
              Editando en {locale === "es" ? "español" : "inglés"}. Un texto que dejes vacío vuelve al original.
            </p>
          </div>
          <Field label="Ideal para" value={copy.ideal} max={300} onChange={(ideal) => setCopy({ ideal })} />
          <Area label="Qué incluye" rows={6} value={copy.includes} onChange={(includes) => setCopy({ includes })} hint="Una cosa por renglón." />
          <Specs specs={copy.specs} onChange={(specs) => setCopy({ specs })} />
          <Field label="Título del texto largo" value={copy.longTitle} max={140} onChange={(longTitle) => setCopy({ longTitle })} />
          <Area label="Texto largo" rows={8} value={copy.longText} max={8000} onChange={(longText) => setCopy({ longText })} hint="Va al final de la página. Deja un renglón vacío entre párrafos." />
        </section>

        <section className="card space-y-5 p-5 sm:p-6">
          <h2 className="text-[18px]">Cómo aparece en Google</h2>
          <div className="rounded-2xl border border-line p-4">
            <p className="truncate text-[12.5px] text-ink-3">{`${siteUrl}/${locale}/products/${slug}`}</p>
            <p className="mt-1 text-[18px] leading-snug text-[#1a0dab]">{copy.seoTitle || copy.name}</p>
            <p className="mt-1 line-clamp-2 text-[13.5px] text-ink-2">{copy.metaDescription}</p>
          </div>
          <Field label="Título" value={copy.seoTitle} max={90} onChange={(seoTitle) => setCopy({ seoTitle })} hint={`${copy.seoTitle.length} caracteres. Google suele cortar cerca de 60.`} />
          <Area label="Descripción para buscadores" rows={3} max={320} value={copy.metaDescription} onChange={(metaDescription) => setCopy({ metaDescription })} hint={`${copy.metaDescription.length} caracteres. Google suele cortar cerca de 160.`} />
          {staleMeta ? (
            <p className="text-[13px] font-medium text-[#8a4b00]">
              Esta descripción menciona ${metaPrice}, pero el precio es {formatMoney(priceCents, "es")}.
            </p>
          ) : null}
        </section>
      </div>

      <aside className="space-y-6 xl:sticky xl:top-6">
        <section className="card p-5">
          <label className="block">
            <span className="font-display text-[15px] font-semibold">Estado</span>
            <select value={form.status} onChange={(event) => set({ status: event.target.value as ProductStatus })} className="field mt-2.5">
              {PRODUCT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {STATUS_LABEL[status]}
                </option>
              ))}
            </select>
          </label>
          <p className="mt-2 text-[13px] text-ink-3">
            {form.status === "active"
              ? "Se ve y se puede comprar."
              : form.status === "soon"
                ? "Se ve, pero todavía no se puede comprar."
                : "No aparece en ningún lugar de la tienda."}
          </p>
          {initial.status !== "draft" && live ? (
            <a href={`/${locale}/products/${slug}`} target="_blank" rel="noreferrer" className="mt-4 inline-block text-[14px] font-semibold text-deep underline">
              Ver en la tienda ↗
            </a>
          ) : null}
        </section>
        <section className="card p-5">
          <h2 className="text-[15px]">Mercado Libre</h2>
          <div className="mt-3">
            <Field label="Enlace de la publicación" value={form.mercadoLibre} max={600} onChange={(link) => set({ mercadoLibre: link })} hint="Vacío = no se muestra el botón." />
          </div>
        </section>
      </aside>

      {dirty || notice ? (
        <div className="sticky bottom-4 z-30 xl:col-span-2">
          <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-invert px-5 py-3 text-invert-fg shadow-lg">
            <p role="status" className={`min-w-0 flex-1 text-[14px] font-medium ${notice && !notice.ok ? "text-[#ffb4ae]" : ""}`}>
              {notice?.text ?? "Cambios sin guardar"}
            </p>
            {dirty ? (
              <>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    setForm(initial);
                    setNotice(null);
                  }}
                  className="min-h-10 rounded-full px-4 text-[14px] font-semibold text-white/80 hover:text-white"
                >
                  Descartar
                </button>
                <button type="button" onClick={save} disabled={saving || !canSave} className="min-h-10 rounded-full bg-white px-5 text-[14px] font-semibold text-[#071b23] disabled:opacity-60">
                  {saving ? "Guardando…" : "Guardar"}
                </button>
              </>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Gallery({ images, library, disabled, onChange }: { images: string[]; library: string[]; disabled: boolean; onChange: (images: string[]) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const drag = useRef<number | null>(null);
  const [added, setAdded] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const move = (from: number, to: number) => {
    if (to < 0 || to >= images.length || from === to) return;
    const next = [...images];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
  };

  async function upload(files: File[]) {
    if (!files.length) return;
    setBusy(true);
    setError("");
    const done: string[] = [];
    const failed: string[] = [];
    for (const file of files) {
      try {
        const response = await fetch("/api/admin/tienda/media", { method: "POST", body: await shrink(file) });
        const data = (await response.json()) as { ok?: boolean; src?: string };
        if (!data.ok || !data.src) throw new Error("upload");
        done.push(data.src);
      } catch {
        failed.push(file.name);
      }
    }
    if (done.length) {
      setAdded((current) => [...done, ...current]);
      onChange([...new Set([...images, ...done])].slice(0, 20));
    }
    if (failed.length) setError(`No se pudo subir: ${failed.join(", ")}. Usa JPG, PNG o WebP.`);
    setBusy(false);
  }

  const available = [...new Set([...added, ...library])].filter((src) => !images.includes(src));
  const small = "grid h-8 w-8 place-items-center rounded-lg text-[15px] text-ink-2 hover:bg-mist disabled:opacity-30";

  return (
    <section className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-[18px]">Fotos</h2>
        <p className="text-[13px] text-ink-3">Arrastra para ordenar. La primera es la principal.</p>
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
        {images.map((src, index) => (
          <li
            key={src}
            draggable
            onDragStart={() => {
              drag.current = index;
            }}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              if (drag.current !== null) move(drag.current, index);
              drag.current = null;
            }}
            className="overflow-hidden rounded-2xl border border-line bg-surface"
          >
            <div className="relative aspect-square cursor-grab bg-white">
              <Image src={src} alt={`Foto ${index + 1}`} fill sizes="180px" draggable={false} className="object-contain p-2" />
              {index === 0 ? <span className="absolute left-2 top-2 rounded-full bg-invert px-2 py-0.5 text-[11px] font-semibold text-invert-fg">Principal</span> : null}
            </div>
            <div className="flex justify-between border-t border-line px-1 py-0.5">
              <button type="button" aria-label={`Mover foto ${index + 1} antes`} disabled={index === 0} onClick={() => move(index, index - 1)} className={small}>←</button>
              <button type="button" aria-label={`Mover foto ${index + 1} después`} disabled={index === images.length - 1} onClick={() => move(index, index + 1)} className={small}>→</button>
              <button type="button" aria-label={`Quitar foto ${index + 1}`} onClick={() => onChange(images.filter((_, i) => i !== index))} className={small}>×</button>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" disabled={busy || disabled} onClick={() => input.current?.click()} className="btn btn-ghost btn-sm">
          {busy ? "Subiendo…" : "Subir fotos"}
        </button>
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="btn btn-ghost btn-sm">
          Elegir de las que ya están
        </button>
        <input
          ref={input}
          type="file"
          aria-label="Subir fotos"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="hidden"
          onChange={(event) => {
            void upload([...(event.target.files ?? [])]);
            event.target.value = "";
          }}
        />
      </div>
      {error ? <p role="alert" className="mt-3 text-[13.5px] text-[#a1332f]">{error}</p> : null}
      {open ? (
        <div className="mt-4 border-t border-line pt-4">
          {available.length ? (
            <ul className="grid max-h-72 grid-cols-4 gap-2 overflow-y-auto sm:grid-cols-7">
              {available.map((src) => (
                <li key={src}>
                  <button type="button" aria-label={`Agregar ${src.split("/").at(-1)}`} onClick={() => onChange([...images, src].slice(0, 20))} className="relative block aspect-square w-full overflow-hidden rounded-xl border border-line bg-white hover:border-teal">
                    <Image src={src} alt="" fill sizes="90px" className="object-contain p-1" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[14px] text-ink-3">Este producto ya usa todas las fotos.</p>
          )}
        </div>
      ) : null}
    </section>
  );
}

function Specs({ specs, onChange }: { specs: Spec[]; onChange: (specs: Spec[]) => void }) {
  const set = (index: number, patch: Partial<Spec>) => onChange(specs.map((spec, i) => (i === index ? { ...spec, ...patch } : spec)));
  return (
    <div>
      <p className="text-[13px] font-medium text-ink-2">Ficha técnica</p>
      <ul className="mt-1.5 space-y-2">
        {specs.map((spec, index) => (
          <li key={index} className="flex items-center gap-2">
            <input aria-label={`Dato ${index + 1}`} value={spec.label} maxLength={80} onChange={(event) => set(index, { label: event.target.value })} className="field min-w-0 flex-1 !py-2" />
            <input aria-label={`Valor ${index + 1}`} value={spec.value} maxLength={200} onChange={(event) => set(index, { value: event.target.value })} className="field min-w-0 flex-[1.6] !py-2" />
            <button type="button" aria-label={`Quitar dato ${index + 1}`} onClick={() => onChange(specs.filter((_, i) => i !== index))} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-ink-2 hover:bg-mist">×</button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => onChange([...specs, { label: "", value: "" }])} className="mt-2 text-[13.5px] font-semibold text-deep hover:underline">
        + Agregar dato
      </button>
    </div>
  );
}

function Field({ label, value, onChange, hint, max, type = "text" }: { label: string; value: string; onChange: (value: string) => void; hint?: string; max?: number; type?: "text" | "number" }) {
  return (
    <label className="block">
      <span className="text-[13px] font-medium text-ink-2">{label}</span>
      <input type={type} min={type === "number" ? 0 : undefined} step={type === "number" ? "any" : undefined} value={value} maxLength={max} onChange={(event) => onChange(event.target.value)} className="field mt-1.5" />
      {hint ? <span className="mt-1 block text-[12px] text-ink-3">{hint}</span> : null}
    </label>
  );
}

function Area({ label, value, onChange, rows, hint, max }: { label: string; value: string; onChange: (value: string) => void; rows: number; hint?: string; max?: number }) {
  return (
    <label className="block">
      <span className="text-[13px] font-medium text-ink-2">{label}</span>
      <textarea rows={rows} maxLength={max} value={value} onChange={(event) => onChange(event.target.value)} className="field mt-1.5 resize-y" />
      {hint ? <span className="mt-1 block text-[12px] text-ink-3">{hint}</span> : null}
    </label>
  );
}
