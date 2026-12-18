import Image, { getImageProps } from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlackFridayHero } from "@/components/black-friday";
import { BuenFinStrip } from "@/components/buen-fin";
import { NavidadHero } from "@/components/navidad";
import { Counter } from "@/components/counter";
import { FaqList } from "@/components/faq-list";
import { HeroCtas, HomeTracker } from "@/components/hero-ctas";
import { Marquee } from "@/components/marquee";
import { ModelQuiz } from "@/components/model-quiz";
import { ProductCard } from "@/components/product-card";
import { PuraAgua } from "@/components/pura-agua";
import { Reveal } from "@/components/reveal";
import { ReviewsBlock } from "@/components/reviews-block";
import { Stars } from "@/components/stars";
import { VideoEmbed } from "@/components/video-embed";
import { SavingsCalculator } from "@/components/savings-calculator";
import { TrustBadges } from "@/components/trust-badges";
import { Bubbles } from "@/components/water/bubbles";
import { HowDiagram } from "@/components/water/how-diagram";
import { WaveBand } from "@/components/water/wave-band";
import { getDict } from "@/lib/dict";
import { fill, isLocale, localePath } from "@/lib/i18n";
import { pageMeta } from "@/lib/metadata";
import { faqSchema, graph } from "@/lib/schema";
import { reviews, summarize } from "@/lib/reviews";
import { formatMoney } from "@/lib/commerce";
import { buyableProducts, coverage, products } from "@/lib/site";
import { loadStoreSettings } from "@/lib/store-settings-server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDict(locale);
  return pageMeta({ locale, path: "/", ...dict.meta.home });
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const settings = await loadStoreSettings();
  if (!isLocale(locale)) notFound();
  const dict = getDict(locale);
  const proximos = products.filter((product) => product.comingSoon);
  const manual = products.find((product) => product.slug === "hydroloop-manual");
  const proof = summarize(reviews);
  // Hero: un solo <img> con dos recortes. El de celular lleva la prioridad.
  const { srcSet: heroDesktop } = getImageProps({
    src: "/media/photos/hero-regadera.webp",
    alt: "",
    width: 1000,
    height: 1069,
    sizes: "(min-width: 1180px) 520px, 45vw",
  }).props;
  const heroMobile = getImageProps({
    src: "/media/photos/hero-regadera-m.webp",
    alt: "",
    width: 1200,
    height: 720,
    sizes: "100vw",
    preload: true,
  }).props;

  return (
    <>
      {/* FAQ estructurado: mismo contenido visible abajo, legible para
          buscadores y para los modelos que responden preguntas. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            graph([
              faqSchema(dict.faq.items),
              {
                "@type": "WebPage",
                "@id": `https://kosxhydroloop.vercel.app/${locale}#webpage`,
                speakable: { "@type": "SpeakableSpecification", cssSelector: ["h1", "main p"] },
              },
            ]),
          ),
        }}
      />
      <BlackFridayHero locale={locale} dict={dict} />
      <NavidadHero locale={locale} dict={dict} />
      {/* ---------------------------------------------------------------
          Hero. Mismo mensaje que los anuncios ("Ya no esperes el agua
          caliente") y la foto del equipo donde de verdad va: debajo del
          lavabo. En celular la foto va primero y en la primera pantalla
          caben titular, precio con MSI y los dos botones. Una sola imagen
          con <picture> (recorte ancho en celular, vertical en escritorio)
          para que el LCP sea liviano y sin animaciones encima en celular.
          --------------------------------------------------------------- */}
      <HomeTracker />
      <section className="relative isolate overflow-hidden bg-deep-2 text-white">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(130%_100%_at_20%_0%,rgba(0,136,168,0.5)_0%,rgba(1,42,58,0.92)_55%,rgba(1,26,37,1)_100%)]"
        />
        <div aria-hidden="true" className="absolute inset-0 hidden md:block">
          <div className="caustics mix-blend-screen opacity-40" />
          <Bubbles />
        </div>

        <div className="shell relative grid items-center gap-7 pb-12 md:min-h-[620px] md:grid-cols-[1.05fr_0.95fr] md:gap-12 md:py-16">
          <figure className="relative -mx-5 md:order-2 md:mx-0">
            <div className="overflow-hidden md:rounded-3xl md:shadow-[0_30px_80px_-30px_rgba(0,0,0,0.6)]">
              <picture>
                <source media="(min-width: 768px)" srcSet={heroDesktop} sizes="(min-width: 1180px) 520px, 45vw" />
                <img
                  {...heroMobile}
                  alt={dict.hero.imageAlt}
                  className="block aspect-[5/3] h-auto w-full object-cover md:aspect-[1000/1069]"
                />
              </picture>
            </div>
            {/* El equipo encima de la foto: que se vea cómo es el producto. */}
            <Image
              src="/media/photos/hero-equipo.webp"
              alt={dict.hero.deviceAlt}
              width={560}
              height={609}
              sizes="(min-width: 768px) 210px, 112px"
              className="pointer-events-none absolute -bottom-6 right-4 z-10 h-auto w-[112px] drop-shadow-[0_22px_26px_rgba(0,0,0,0.6)] md:-bottom-10 md:-left-8 md:right-auto md:w-[210px]"
            />
            <figcaption className="absolute left-4 top-4 rounded-full bg-aqua px-3 py-1.5 text-[12px] font-semibold text-[#04141b] shadow-lg md:bottom-6 md:left-auto md:right-6 md:top-auto md:text-[13.5px]">
              {dict.hero.labelDevice}
            </figcaption>
          </figure>

          <div className="md:order-1">
            <p className="hidden items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 font-display text-[12px] font-semibold uppercase tracking-[0.16em] text-aqua md:inline-flex">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2.5c5 5.2 7.8 9 7.8 12.4a7.8 7.8 0 1 1-15.6 0C4.2 11.5 7 7.7 12 2.5Z" />
              </svg>
              {dict.hero.eyebrow}
            </p>
            <h1 className="text-[clamp(32px,5.2vw,60px)] leading-[1.05] text-white md:mt-6">
              {dict.hero.title}{" "}
              <span className="block bg-[linear-gradient(96deg,#8fe3dd,#43c6c0_45%,#9fd9ea)] bg-clip-text text-[0.62em] text-transparent md:mt-2">
                {dict.hero.titleAccent}
              </span>
            </h1>

            {manual ? (
              <p className="mt-4 text-[15px] text-white/85">
                <span className="font-display text-[22px] font-bold text-white">
                  {dict.hero.ctaPrimary} {formatMoney(manual.priceCents, locale, manual.currency)}
                </span>{" "}
                <span className="block text-[13.5px] text-aqua sm:inline">{dict.hero.msi}</span>
              </p>
            ) : null}

            <div className="mt-5">
              <HeroCtas
                buyHref={localePath(locale, "/products")}
                buyLabel={dict.nav.products}
                waLabel={dict.hero.ctaSecondary}
                waText={dict.hero.waText}
              />
              <a
                href="#como-funciona"
                className="mt-3 inline-block text-[13.5px] font-semibold text-white/70 underline-offset-4 hover:text-white hover:underline"
              >
                {dict.hero.howLink} ↓
              </a>
            </div>

            <p className="mt-6 max-w-xl text-[clamp(15px,1.7vw,18px)] leading-relaxed text-white/85">
              {dict.hero.body}
            </p>

            <ul className="mt-5 space-y-2.5">
              {dict.hero.chips.slice(0, 3).map((chip) => (
                <li key={chip} className="flex items-center gap-2.5 text-[14.5px] text-white/90">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-aqua/20 text-aqua">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  {chip}
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2">
              <Stars rating={proof.average} size={15} />
              <span className="text-[13.5px] font-medium text-white/85">
                {fill(dict.hero.proof, {
                  rating: proof.average.toLocaleString(locale === "en" ? "en-US" : "es-MX", {
                    minimumFractionDigits: 1,
                  }),
                  n: proof.count,
                })}
              </span>
              <span aria-hidden="true" className="h-4 w-px bg-white/25" />
              <span className="inline-flex items-center gap-2 rounded-full bg-white/95 py-1 pl-1 pr-3">
                <Image
                  src="/media/brand/hecho-en-mexico.png"
                  alt=""
                  width={110}
                  height={110}
                  className="h-7 w-7 rounded-full object-contain"
                />
                <span className="font-display text-[12px] font-bold uppercase tracking-[0.08em] text-[#0b2836]">
                  {dict.products.madeInMx}
                </span>
              </span>
            </div>
            <p className="mt-4 text-[12.5px] text-white/55">{dict.hero.note}</p>
          </div>
        </div>

        <WaveBand from="var(--bg)" to="transparent" height={90} className="relative" />
      </section>

      <Marquee items={dict.ticker} />

      {/* Buen Fin: las promos y la cuenta regresiva (se apaga solo al terminar) */}
      <BuenFinStrip locale={locale} dict={dict} settings={settings} />

      {/* Numeros con contador */}
      <section className="section pb-0">
        <div className="shell grid gap-8 md:grid-cols-4">
          {dict.stats.map((stat, index) => {
            const numeric = Number(stat.value.replace(/[^\d.]/g, ""));
            const suffix = stat.value.replace(/[\d.,]/g, "").trim();
            return (
              <Reveal key={stat.label} delay={index * 70}>
                <p className="font-display text-[clamp(30px,4.4vw,46px)] font-bold leading-none text-ink">
                  {Number.isFinite(numeric) && numeric > 0 ? (
                    <>
                      <Counter value={numeric} locale={locale} />
                      <span className="ml-1 text-[0.6em] text-ink-2">{suffix}</span>
                    </>
                  ) : (
                    stat.value
                  )}
                </p>
                <p className="mt-2 max-w-[22ch] text-[14px] text-ink-2">{stat.label}</p>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* El problema */}
      <section className="section bg-mist pt-0">
        <WaveBand from="var(--bg)" to="var(--bg-2)" height={80} />
        <div className="shell pt-14">
          <Reveal>
            <p className="eyebrow">{dict.problem.eyebrow}</p>
            <h2 className="mt-3 max-w-3xl text-[clamp(28px,4.4vw,48px)]">{dict.problem.title}</h2>
            <p className="lede mt-5 max-w-2xl">{dict.problem.body}</p>
          </Reveal>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {dict.problem.items.map((item, index) => (
              <Reveal key={item.title} delay={index * 70}>
                <article className="card h-full p-7">
                  <span className="font-display text-[13px] font-semibold text-ink-3">
                    0{index + 1}
                  </span>
                  <h3 className="mt-3 text-[20px]">{item.title}</h3>
                  <p className="mt-2 text-[15px] text-ink-2">{item.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Como funciona: replica animada del diagrama oficial */}
      <section className="section" id="como-funciona">
        <div className="shell">
          <Reveal>
            <p className="eyebrow">{dict.how.eyebrow}</p>
            <div className="mt-3 grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end">
              <h2 className="text-[clamp(28px,4.4vw,48px)]">{dict.how.title}</h2>
              <p className="text-[15.5px] leading-relaxed text-ink-2">{dict.how.body}</p>
            </div>
          </Reveal>

          <Reveal delay={100} className="mt-10">
            <HowDiagram dict={dict.how} />
          </Reveal>

          <Reveal delay={60}>
            <p className="mt-6 inline-flex items-start gap-2.5 rounded-xl border border-line bg-mist px-4 py-3 text-[14px] text-ink-2">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="mt-0.5 shrink-0 text-teal">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
                <path d="M12 8v.5M12 11v5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              {dict.how.note}
            </p>
          </Reveal>
        </div>
      </section>

      {/* Video oficial */}
      <section className="section bg-mist pt-0">
        <WaveBand from="var(--bg)" to="var(--bg-2)" height={80} />
        <div className="shell grid gap-10 pt-14 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <Reveal>
            <p className="eyebrow">Video</p>
            <h2 className="mt-3 text-[clamp(26px,3.8vw,42px)]">{dict.video.how.title}</h2>
            <p className="lede mt-4">{dict.video.how.body}</p>
            <Link href={localePath(locale, "/products")} className="btn btn-primary mt-7">
              {dict.hero.ctaPrimary}{" "}
              {manual ? formatMoney(manual.priceCents, locale, manual.currency) : null}
            </Link>
          </Reveal>
          <Reveal delay={100}>
            <VideoEmbed
              videoId="V_5UqiCPm4Y"
              thumbnail="/media/video/como-funciona.webp"
              title={dict.video.how.title}
              playLabel={dict.video.how.cta}
              consent={dict.video.consent}
            />
          </Reveal>
        </div>
      </section>

      {/* Modelos */}
      <section className="section">
        <div className="shell">
          <Reveal>
            <p className="eyebrow">{dict.models.eyebrow}</p>
            <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
              <h2 className="max-w-2xl text-[clamp(28px,4.4vw,48px)]">{dict.models.title}</h2>
              <Link href={localePath(locale, "/products")} className="btn btn-ghost">
                {dict.products.all}
              </Link>
            </div>
            <p className="lede mt-5 max-w-2xl">{dict.models.body}</p>
          </Reveal>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {buyableProducts()
              .filter((product) => !product.accessory)
              .map((product, index) => (
                <Reveal key={product.id} delay={index * 80}>
                  <ProductCard product={product} locale={locale} dict={dict} />
                </Reveal>
              ))}

            {proximos.map((soon) => {
              const soonCopy = dict.products.items[soon.slug as keyof typeof dict.products.items];
              return (
              <Reveal key={soon.id} delay={160}>
                <article className="card flex h-full flex-col overflow-hidden opacity-90">
                  <div className="relative aspect-[4/3] w-full bg-white">
                    <Image
                      src={soon.image}
                      alt={soonCopy.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-contain p-6"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <span className="inline-flex w-fit items-center rounded-full bg-mist px-2.5 py-1 text-[12px] font-semibold uppercase tracking-[0.1em] text-ink-3">
                      {dict.models.soonBadge}
                    </span>
                    <h3 className="mt-2 text-[20px]">
                      {soonCopy.name}
                    </h3>
                    <p className="mt-1 flex-1 text-[15px] text-ink-2">
                      {soonCopy.tagline}
                    </p>
                    <Link
                      href={localePath(locale, `/products/${soon.slug}`)}
                      className="btn btn-ghost mt-4"
                    >
                      {dict.products.cta}
                    </Link>
                  </div>
                </article>
              </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recomendador: la respuesta a "cual me toca" en 30 segundos */}
      <section className="section bg-mist pt-0">
        <WaveBand from="var(--bg)" to="var(--bg-2)" height={80} />
        <div className="shell pt-14">
          <Reveal className="text-center">
            <p className="eyebrow">{dict.quiz.eyebrow}</p>
            <h2 className="mx-auto mt-3 max-w-2xl text-[clamp(26px,3.8vw,42px)]">
              {dict.quiz.title}
            </h2>
            <p className="lede mx-auto mt-4 max-w-xl">{dict.quiz.body}</p>
          </Reveal>
          <Reveal delay={80} className="mt-9">
            <ModelQuiz locale={locale} dict={dict} />
          </Reveal>
        </div>
      </section>

      {/* Calculadora */}
      <section className="section relative overflow-hidden">
        <div className="shell">
          <Reveal>
            <p className="eyebrow">{dict.savings.eyebrow}</p>
            <h2 className="mt-3 max-w-2xl text-[clamp(28px,4.4vw,48px)]">{dict.savings.title}</h2>
            <p className="lede mt-5 max-w-2xl">{dict.savings.body}</p>
          </Reveal>
          <div className="mt-10">
            <SavingsCalculator locale={locale} dict={dict} />
          </div>
        </div>
      </section>

      {/* Opiniones */}
      <section className="section bg-mist pt-0">
        <WaveBand from="var(--bg)" to="var(--bg-2)" height={80} />
        <div className="shell pt-14">
          <Reveal>
            <p className="eyebrow">{dict.reviews.eyebrow}</p>
            <h2 className="mt-3 max-w-2xl text-[clamp(28px,4.4vw,48px)]">{dict.reviews.title}</h2>
          </Reveal>
          <div className="mt-10">
            <ReviewsBlock reviews={reviews} locale={locale} dict={dict} compact />
          </div>
        </div>
      </section>

      <TrustBadges dict={dict} />

      {/* Cobertura */}
      <section className="section bg-mist">
        <div className="shell grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <Reveal>
            <p className="eyebrow">{dict.coverage.eyebrow}</p>
            <h2 className="mt-3 text-[clamp(26px,3.8vw,42px)]">{dict.coverage.title}</h2>
            <p className="lede mt-5">{dict.coverage.body}</p>
            <Link href={localePath(locale, "/contact")} className="btn btn-primary mt-7">
              {dict.coverage.cta}
            </Link>
          </Reveal>

          <Reveal delay={100}>
            <div className="grid gap-4 sm:grid-cols-2">
              {coverage.map((zone) => (
                <div key={zone.zone} className="card p-6">
                  <h3 className="eyebrow">
                    {dict.coverage.zones[zone.zone as keyof typeof dict.coverage.zones]}
                  </h3>
                  <ul className="mt-3 space-y-1.5 text-[14px] text-ink-2">
                    {zone.cities.map((city) => (
                      <li key={city} className="flex gap-2">
                        <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-aqua" />
                        {city}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Newsletter PURA AGUA */}
      <section className="section">
        <div className="shell">
          <Reveal>
            <PuraAgua locale={locale} dict={dict} wide />
          </Reveal>
        </div>
      </section>

      {/* Preguntas */}
      <section className="section">
        <div className="shell">
          <Reveal>
            <p className="eyebrow">{dict.faq.eyebrow}</p>
            <h2 className="mt-3 max-w-2xl text-[clamp(28px,4.2vw,44px)]">{dict.faq.title}</h2>
          </Reveal>
          <div className="mt-8">
            <FaqList items={dict.faq.items} />
          </div>
        </div>
      </section>

      {/* Cierre */}
      <section className="relative overflow-hidden bg-deep-2 py-20 text-white">
        <div aria-hidden="true" className="caustics opacity-50 mix-blend-screen" />
        <Bubbles />
        <div className="shell relative text-center">
          <h2 className="mx-auto max-w-3xl text-[clamp(28px,4.6vw,52px)] text-white">
            {dict.blog.ctaBody}
          </h2>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href={localePath(locale, "/products")}
              className="btn bg-aqua text-[#04141b] hover:brightness-105"
            >
              {dict.hero.ctaPrimary}
            </Link>
            <Link
              href={localePath(locale, "/blog")}
              className="btn border border-white/35 text-white hover:bg-white/10"
            >
              {dict.nav.blog}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
