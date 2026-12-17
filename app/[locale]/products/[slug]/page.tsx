import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/add-to-cart";
import { BlackFridayPrice } from "@/components/black-friday";
import { NavidadPrice } from "@/components/navidad";
import { DeliveryEstimate } from "@/components/delivery-estimate";
import { FaqList } from "@/components/faq-list";
import { MercadoLibreButton } from "@/components/mercado-libre-button";
import { OfferCountdown } from "@/components/offer-countdown";
import { PaymentBadges } from "@/components/payment-badges";
import { ProductCard } from "@/components/product-card";
import { ProductGallery } from "@/components/product-gallery";
import { RecentlyViewed } from "@/components/recently-viewed";
import { Reveal } from "@/components/reveal";
import { ReviewsBlock } from "@/components/reviews-block";
import { SavingsCalculator } from "@/components/savings-calculator";
import { Stars } from "@/components/stars";
import { StickyBuyBar } from "@/components/sticky-buy-bar";
import { SoldBadge, StockBar, ViewersNow } from "@/components/social-proof";
import { StockBadge } from "@/components/stock-badge";
import { VariantSwitcher } from "@/components/variant-switcher";
import { BehaviorTracker } from "@/components/behavior-tracker";
import { ViewContent } from "@/components/view-content";
import { VideoEmbed } from "@/components/video-embed";
import { commerce, formatMoney, promoRemaining } from "@/lib/commerce";
import { getDict, type Dict } from "@/lib/dict";
import { fill, isLocale, locales, localePath } from "@/lib/i18n";
import { pageMeta } from "@/lib/metadata";
import { breadcrumbSchema, graph, productSchema } from "@/lib/schema";
import { reviewsAreReal, reviewsFor, summarize } from "@/lib/reviews";
import { WhatsappLink } from "@/components/whatsapp-link";
import { findProduct, products, site } from "@/lib/site";
import { loadStoreSettings } from "@/lib/store-settings-server";

type Params = Promise<{ locale: string; slug: string }>;

export function generateStaticParams() {
  return locales.flatMap((locale) => products.map((product) => ({ locale, slug: product.slug })));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const settings = await loadStoreSettings();
  const product = findProduct(slug);
  if (!product || product.hidden) return {};
  const dict = getDict(locale);
  const copy = dict.products.items[slug as keyof Dict["products"]["items"]];

  return pageMeta({
    locale,
    path: `/products/${slug}`,
    title: settings.products[product.id]?.copy?.[locale]?.seoTitle ?? copy.name,
    description: copy.metaDescription,
    image: `/og/${slug}.jpg`,
  });
}

export default async function ProductPage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  const settings = await loadStoreSettings();
  if (!isLocale(locale)) notFound();
  const product = findProduct(slug);
  if (!product || product.hidden) notFound();

  const dict = getDict(locale);
  const copy = dict.products.items[slug as keyof Dict["products"]["items"]];
  // Descripcion con formato del panel; sin ella, el texto de fabrica.
  const bodyHtml = settings.products[product.id]?.copy?.[locale]?.bodyHtml;
  const manual = findProduct("hydroloop-manual");
  const wifi = findProduct("hydroloop-wifi");
  const productReviews = reviewsFor(product.id);
  const summary = summarize(productReviews);
  const related = products.filter((item) => item.id !== product.id && item.buyable).slice(0, 3);
  const freeShipping = formatMoney(commerce.shipping.freeFromCents, locale);

  return (
    <article>
      <BehaviorTracker />
      <ViewContent id={product.id} name={copy.name} priceCents={product.priceCents} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            graph([
              breadcrumbSchema([
                { name: site.name, url: `${site.url}/${locale}` },
                { name: dict.products.eyebrow, url: `${site.url}/${locale}/products` },
                { name: copy.name, url: `${site.url}/${locale}/products/${slug}` },
              ]),
              productSchema({
                name: copy.name,
                description: copy.body,
                sku: product.sku,
                priceCents: product.priceCents,
                currency: product.currency,
                available: product.stock > 0 && product.buyable,
                url: `${site.url}/${locale}/products/${slug}`,
                image: `${site.url}${product.image}`,
                // Sin resenas reales no se emite calificacion agregada: no se
                // le manda a Google una estrella que nadie dejo.
                rating:
                  reviewsAreReal && summary.count
                    ? { value: summary.average, count: summary.count }
                    : null,
              }),
            ]),
            // Los textos se editan en el panel: un "<" no debe poder cerrar el script.
          ).replace(/</g, "\\u003c"),
        }}
      />

      {/* Compra */}
      <section className="section pb-0">
        <div className="shell">
          <nav aria-label="breadcrumb" className="text-[13px] text-ink-3">
            <Link href={localePath(locale, "/products")} className="transition-colors hover:text-ink">
              {dict.products.backToProducts}
            </Link>
            <span className="mx-2">/</span>
            <span className="text-ink-2">{copy.name}</span>
          </nav>

          <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:items-start">
            {/* min-w-0: sin esto, el min-content de los thumbnails de la
                galeria (12 x 64px) impide que la columna encoja en movil y
                toda la pagina desborda a ~856px. */}
            <Reveal className="min-w-0">
              <ProductGallery images={product.gallery} alt={copy.name} dict={dict.products} />
            </Reveal>

            <Reveal delay={80} className="min-w-0">
              <div className="lg:sticky lg:top-[92px]">
                <div className="flex flex-wrap items-center gap-2">
                  {product.comingSoon ? (
                    <span className="inline-flex items-center rounded-full bg-mist px-2.5 py-1 text-[12px] font-semibold uppercase tracking-[0.1em] text-ink-3">
                      {dict.products.comingSoon}
                    </span>
                  ) : (
                    <StockBadge stock={product.stock} dict={dict.urgency} />
                  )}
                  {product.accessory ? (
                    <span className="inline-flex items-center rounded-full bg-foam px-2.5 py-1 text-[12px] font-semibold uppercase tracking-[0.1em] text-deep dark:bg-[#0d3a45] dark:text-aqua">
                      {dict.products.accessory}
                    </span>
                  ) : null}
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface py-0.5 pl-1 pr-2.5 text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-2">
                    <Image
                      src="/media/brand/hecho-en-mexico.png"
                      alt=""
                      width={110}
                      height={110}
                      className="h-6 w-6 object-contain dark:brightness-0 dark:invert"
                    />
                    {dict.products.madeInMx}
                  </span>
                </div>

                <h1 className="mt-3 text-[clamp(28px,4.2vw,44px)]">{copy.name}</h1>
                <p className="mt-2 text-[17px] text-ink-2">{copy.tagline}</p>

                {productReviews.length ? (
                  <a href="#opiniones" className="mt-4 flex items-center gap-2 text-[13px] text-ink-2">
                    <Stars rating={summary.average} size={15} />
                    <span className="font-semibold">{summary.average.toFixed(1)}</span>
                    <span className="text-ink-3">
                      {fill(dict.reviews.basedOn, { n: summary.count })}
                    </span>
                  </a>
                ) : null}

                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5">
                  <ViewersNow slug={product.slug} dict={dict.socialProof} />
                  <SoldBadge sold={product.soldMonthly} dict={dict.socialProof} />
                </div>

                {!product.comingSoon ? <VariantSwitcher current={slug} locale={locale} dict={dict} /> : null}

                {!product.comingSoon ? (
                  <>
                    <div className="mt-6 flex flex-wrap items-baseline gap-3">
                      <p className="font-display text-[34px] font-bold leading-none">
                        {formatMoney(product.priceCents, locale, product.currency)}
                      </p>
                      {product.compareAtCents ? (
                        <p className="text-[17px] text-ink-3 line-through">
                          {formatMoney(product.compareAtCents, locale, product.currency)}
                        </p>
                      ) : null}
                      <span className="text-[13px] text-ink-3">{dict.products.ivaIncluded}</span>
                    </div>
                    <p className="mt-1.5 text-[13.5px] text-ink-2">
                      {fill(dict.pdp.msi, {
                        monthly: formatMoney(Math.ceil(product.priceCents / commerce.msiMonths / 100) * 100, locale),
                      })}
                    </p>
                    <BlackFridayPrice priceCents={product.priceCents} locale={locale} dict={dict.blackFriday} />
                    <NavidadPrice priceCents={product.priceCents} accessory={product.accessory} locale={locale} dict={dict.navidad} />
                    {promoRemaining() !== null ? (
                      <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-foam px-3.5 py-1.5 text-[13.5px] font-semibold text-deep dark:bg-[#0d3a45] dark:text-aqua">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                          <path d="M20 12.5 12.5 20a2 2 0 0 1-2.8 0L4 14.3a2 2 0 0 1 0-2.8L11.5 4H18a2 2 0 0 1 2 2v6.5Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
                          <circle cx="15" cy="9" r="1.4" fill="currentColor" />
                        </svg>
                        {fill(dict.pdp.promoPrice, {
                          code: commerce.promo.code,
                          price: formatMoney(
                            Math.round(product.priceCents * (1 - commerce.promo.percentOff / 100)),
                            locale,
                          ),
                        })}
                      </p>
                    ) : null}

                    <div className="mt-2">
                      <OfferCountdown dict={dict.urgency} variant="inline" />
                    </div>
                    <StockBar stock={product.stock} dict={dict.socialProof} />

                    <ProductBody html={bodyHtml} text={copy.body} className="mt-5" />

                    <div className="mt-7" id="buy-anchor">
                      <AddToCart
                        product={product}
                        dict={dict}
                        locale={locale}
                        checkoutHref={localePath(locale, "/checkout")}
                      />
                      {product.mercadoLibreUrl ? (
                        <MercadoLibreButton
                          href={product.mercadoLibreUrl}
                          productId={product.id}
                          locale={locale}
                          className="mt-3"
                        />
                      ) : null}
                      {productReviews.length ? (
                        <a
                          href="#opiniones"
                          className="mt-3 inline-flex items-center gap-2 text-[14px] font-semibold text-teal hover:underline"
                        >
                          <Stars rating={summary.average} size={14} />
                          {fill(dict.products.readReviews, { n: summary.count })}
                        </a>
                      ) : null}

                      <div className="mt-5 space-y-2.5 rounded-2xl border border-line bg-surface-2 p-4">
                        <DeliveryEstimate locale={locale} dict={dict.pdp} />
                        <p className="flex items-center gap-2 text-[14px] text-ink-2">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0 text-teal">
                            <path d="M12 3.5 4.5 7v5.2c0 4.3 3 8 7.5 9.3 4.5-1.3 7.5-5 7.5-9.3V7L12 3.5Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
                            <path d="m8.6 12.2 2.5 2.5 4.6-4.6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                          <span>
                            {dict.pdp.risk}{" "}
                            <Link href={localePath(locale, "/legal/terminos")} className="font-semibold text-teal hover:underline">
                              {dict.pdp.riskLink}
                            </Link>
                          </span>
                        </p>
                      </div>

                      <WhatsappLink
                        origin="pdp"
                        text={fill(dict.pdp.waMessage, { product: copy.name })}
                        className="mt-3 inline-flex items-center gap-2 text-[14px] font-semibold text-[#1da851] hover:underline"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5Zm4.2 11.7c-.2.6-1.2 1.1-1.7 1.1-.4.1-1 .1-1.6-.1a13 13 0 0 1-1.5-.6c-2.6-1.1-4.2-3.7-4.4-3.9-.1-.2-1-1.4-1-2.6 0-1.2.6-1.8.9-2 .2-.3.5-.3.7-.3h.5c.2 0 .4-.1.6.4l.8 2c.1.2.1.4 0 .6l-.3.5-.4.5c-.1.1-.3.3-.1.6.1.3.6 1 1.3 1.7.9.8 1.7 1.1 2 1.2.3.1.4.1.6-.1l.9-1c.2-.3.4-.2.7-.1l1.8.8c.3.2.5.2.5.4.1 0 .1.5-.3 1Z" />
                        </svg>
                        {dict.pdp.waBuy}
                      </WhatsappLink>
                    </div>
                  </>
                ) : (
                  <>
                    <ProductBody html={bodyHtml} text={copy.body} className="mt-6" />
                    <Link href={localePath(locale, "/contact")} className="btn btn-primary mt-7">
                      {dict.products.notifyTitle}
                    </Link>
                  </>
                )}

                {/* Confianza pegada al boton, que es donde se decide la compra */}
                <ul className="mt-7 grid gap-2.5 border-t border-line pt-6 text-[14px] text-ink-2">
                  <li className="flex gap-2.5">
                    <Check />
                    {dict.trust.badges[1].title}: {dict.trust.badges[1].body}
                  </li>
                  <li className="flex gap-2.5">
                    <Check />
                    {commerce.shipping.flatCents <= 0
                      ? dict.announcement.freeAll
                      : locale === "en"
                        ? `Free shipping on orders over ${freeShipping}.`
                        : `Envío gratis en pedidos desde ${freeShipping}.`}
                  </li>
                  <li className="flex gap-2.5">
                    <Check />
                    {dict.trust.badges[3].body}
                  </li>
                </ul>

                <div className="mt-6 rounded-2xl border border-line bg-mist p-5">
                  <h2 className="eyebrow">{dict.trust.paymentsTitle}</h2>
                  <PaymentBadges className="mt-3" />
                </div>

                {(() => {
                  const top = [...productReviews]
                    .filter((review) => review.rating === 5)
                    .sort((a, b) => b.helpful - a.helpful)[0];
                  if (!top) return null;
                  return (
                    <figure className="mt-5 rounded-2xl border border-line bg-mist p-4">
                      <figcaption className="flex items-center justify-between gap-3">
                        <span className="eyebrow">{dict.pdp.topReview}</span>
                        <Stars rating={5} size={13} />
                      </figcaption>
                      <blockquote className="mt-2 text-[14.5px] italic leading-relaxed text-ink-2">
                        “{top.title}”. {top.body.split(". ")[0]}.
                      </blockquote>
                      <p className="mt-2 text-[12.5px] font-semibold text-ink-3">
                        {top.author} · {top.city}
                      </p>
                    </figure>
                  );
                })()}

                <p className="mt-4 text-[12px] text-ink-3">
                  {dict.products.sku}: {product.sku}
                  {product.weightKg ? ` · ${product.weightKg} kg` : null}
                  {product.dimensions ? ` · ${product.dimensions}` : null}
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Incluye, ideal y ficha */}
      <section className="section">
        <div className="shell grid gap-8 lg:grid-cols-3">
          <Reveal>
            <div className="card h-full p-7">
              <h2 className="eyebrow">{dict.products.includesTitle}</h2>
              <ul className="mt-4 space-y-2.5 text-[15px] text-ink-2">
                {copy.includes.map((item) => (
                  <li key={item} className="flex gap-2.5">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-aqua" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal delay={70}>
            <div className="card h-full p-7">
              <h2 className="eyebrow">{dict.products.specsTitle}</h2>
              <dl className="mt-4 divide-y divide-line">
                {copy.specs.map((spec) => (
                  <div key={spec.label} className="flex justify-between gap-6 py-2.5 text-[14px]">
                    <dt className="text-ink-3">{spec.label}</dt>
                    <dd className="text-right font-medium text-ink">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>

          <Reveal delay={140}>
            <div className="card h-full overflow-hidden">
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src="/media/diagrams/funcionamiento.webp"
                  alt={dict.how.diagramAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-cover"
                />
              </div>
              <div className="p-7">
                <h2 className="eyebrow">{dict.products.idealTitle}</h2>
                <p className="mt-3 text-[16px] text-ink-2">{copy.ideal}</p>
                <p className="mt-4 text-[14px] text-ink-3">{dict.how.note}</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Tutorial oficial de instalacion */}
      {!product.comingSoon ? (
        <section className="section pt-0">
          <div className="shell grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <Reveal>
              <VideoEmbed
                videoId="QsvtjfhKRAs"
                thumbnail="/media/video/instalacion.webp"
                title={dict.video.install.title}
                playLabel={dict.video.install.cta}
                consent={dict.video.consent}
              />
            </Reveal>
            <Reveal delay={80}>
              <p className="eyebrow">{dict.coverage.eyebrow}</p>
              <h2 className="mt-3 text-[clamp(24px,3.4vw,38px)]">{dict.video.install.title}</h2>
              <p className="lede mt-4">{dict.video.install.body}</p>
              <p className="mt-5 text-[14px] text-ink-2">{dict.trust.badges[3].body}</p>
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* Comparativa Manual vs WiFi, solo en los equipos */}
      {manual?.buyable && wifi?.buyable && (slug === manual.slug || slug === wifi.slug) ? (
        <section className="section pt-0">
          <div className="shell max-w-4xl">
            <Reveal>
              <p className="eyebrow">{dict.compare.eyebrow}</p>
              <h2 className="mt-3 text-[clamp(24px,3.4vw,38px)]">{dict.compare.title}</h2>
              <p className="lede mt-3">{dict.compare.body}</p>
            </Reveal>
            <Reveal delay={80}>
              <div className="mt-8 overflow-x-auto">
                <table className="w-full min-w-[560px] overflow-hidden rounded-2xl border border-line text-[14.5px]">
                  <thead>
                    <tr className="bg-mist text-left font-display">
                      <th className="px-5 py-3.5 font-semibold text-ink-3">{dict.compare.feature}</th>
                      <th className={`px-5 py-3.5 font-bold ${slug === "hydroloop-manual" ? "text-teal" : ""}`}>
                        Hydroloop® Manual
                      </th>
                      <th className={`px-5 py-3.5 font-bold ${slug === "hydroloop-wifi" ? "text-teal" : ""}`}>
                        Hydroloop® WiFi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line bg-surface">
                    {dict.compare.rows.map((row) => (
                      <tr key={row.label}>
                        <td className="px-5 py-3.5 text-ink-3">{row.label}</td>
                        <td className="px-5 py-3.5 text-ink-2">{row.manual}</td>
                        <td className="px-5 py-3.5 text-ink-2">{row.wifi}</td>
                      </tr>
                    ))}
                    <tr>
                      <td className="px-5 py-3.5 text-ink-3">{dict.products.price}</td>
                      <td className="px-5 py-3.5 font-display font-bold">
                        {formatMoney(manual.priceCents, locale)}
                      </td>
                      <td className="px-5 py-3.5 font-display font-bold">
                        {formatMoney(wifi.priceCents, locale)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <Link
                href={localePath(
                  locale,
                  `/products/${slug === "hydroloop-manual" ? "hydroloop-wifi" : "hydroloop-manual"}`,
                )}
                className="btn btn-ghost mt-5"
              >
                {dict.compare.cta}
              </Link>
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* Calculadora en el PDP: el argumento de compra en numeros */}
      {!product.accessory ? (
        <section className="section bg-mist">
          <div className="shell">
            <Reveal>
              <p className="eyebrow">{dict.savings.eyebrow}</p>
              <h2 className="mt-3 max-w-2xl text-[clamp(26px,3.8vw,42px)]">{dict.savings.title}</h2>
              <p className="lede mt-4 max-w-2xl">{dict.savings.body}</p>
            </Reveal>
            <div className="mt-9">
              <SavingsCalculator locale={locale} dict={dict} />
            </div>
          </div>
        </section>
      ) : null}

      {/* Opiniones */}
      {productReviews.length ? (
        <section className="section" id="opiniones">
          <div className="shell">
            <Reveal>
              <p className="eyebrow">{dict.reviews.eyebrow}</p>
              <h2 className="mt-3 max-w-2xl text-[clamp(26px,3.8vw,42px)]">{dict.reviews.title}</h2>
            </Reveal>
            <div className="mt-9">
              <ReviewsBlock reviews={productReviews} locale={locale} dict={dict} />
            </div>
          </div>
        </section>
      ) : null}

      {/* Preguntas */}
      <section className="section bg-mist">
        <div className="shell">
          <Reveal>
            <p className="eyebrow">{dict.faq.eyebrow}</p>
            <h2 className="mt-3 max-w-2xl text-[clamp(26px,3.8vw,42px)]">{dict.faq.title}</h2>
          </Reveal>
          <div className="mt-8">
            <FaqList items={dict.faq.items} />
          </div>
        </div>
      </section>

      {/* Texto largo del producto: el contenido que responde la pregunta
          completa, para lectores, buscadores y modelos de lenguaje */}
      <section className="section pt-0">
        <div className="shell max-w-3xl">
          <h2 className="text-[clamp(22px,3vw,32px)]">{copy.seo.title}</h2>
          <div className="mt-5 space-y-4">
            {copy.seo.paragraphs.map((paragraph) => (
              <p key={paragraph} className="text-[16px] leading-relaxed text-ink-2">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* Relacionados */}
      {related.length ? (
        <section className="section">
          <div className="shell">
            <h2 className="text-[clamp(22px,3vw,32px)]">{dict.products.all}</h2>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {related.map((item, index) => (
                <Reveal key={item.id} delay={index * 70}>
                  <ProductCard product={item} locale={locale} dict={dict} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}
      <RecentlyViewed current={slug} locale={locale} dict={dict} />

      <StickyBuyBar product={product} name={copy.name} locale={locale} dict={dict} />
      {/* Colchon para que la barra fija no tape el final de la pagina en movil */}
      <div aria-hidden="true" className="h-20 md:hidden" />
    </article>
  );
}

/** Descripcion del producto. El HTML del panel llega saneado por sanitizeSettings. */
function ProductBody({ html, text, className }: { html?: string; text: string; className: string }) {
  if (!html) return <p className={`${className} text-[16px] text-ink-2`}>{text}</p>;
  return <div className={`${className} rich-text text-[16px] text-ink-2`} dangerouslySetInnerHTML={{ __html: html }} />;
}

function Check() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="mt-0.5 shrink-0 text-teal"
    >
      <path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
