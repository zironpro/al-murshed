import type { Metadata } from "next";
import Image from "next/image";
import { toLocale, intlLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getContent } from "@/i18n/get-content";
import { pageMetadata } from "@/lib/metadata";
import { IMAGES } from "@/lib/site";
import PageHero from "@/components/ui/PageHero";
import DisplayHeading from "@/components/ui/DisplayHeading";
import { Eyebrow, PillLink, SectionShell } from "@/components/ui/primitives";
import WhyUs from "@/components/sections/WhyUs";
import Credentials from "@/components/sections/Credentials";
import Chairman from "@/components/sections/Chairman";
import Leadership from "@/components/sections/Leadership";
import TeamDirectory from "@/components/sections/TeamDirectory";
import CtaBand from "@/components/sections/CtaBand";
import ScrollReveals from "@/components/motion/ScrollReveals";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = toLocale((await params).lang);
  const [dict, content] = await Promise.all([getDictionary(lang), getContent(lang)]);
  return pageMetadata({ lang, path: "the-firm", ...content.firm.meta, brand: dict.brand.full });
}

export default async function FirmPage({ params }: Props) {
  const lang = toLocale((await params).lang);
  const [dict, content] = await Promise.all([getDictionary(lang), getContent(lang)]);
  const c = content.firm;
  const fmt = new Intl.NumberFormat(intlLocale[lang]);

  return (
    <>
      <main id="main">
        <PageHero
          crumbs={[{ label: content.common.home, href: `/${lang}` }, { label: c.meta.title }]}
          crumbsLabel={content.common.breadcrumb}
          title={c.title}
          intro={c.intro}
          aside={
            <PillLink href="#contact" data-book size="lg">
              {content.common.book}
            </PillLink>
          }
        />

        {/* Story */}
        <SectionShell id="story" className="py-20 lg:py-28">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-6">
              {/* Peeks into the first screen on most devices, so it loads eagerly and isn't faded in. */}
              <div className="relative aspect-[4/5] overflow-hidden rounded-[36px] bg-mist lg:sticky lg:top-28">
                <Image
                  src={IMAGES.firmStory.src}
                  alt={dict.firm.imageAlt}
                  fill
                  loading="eager"
                  fetchPriority="high"
                  sizes="(min-width: 1024px) 46vw, 92vw"
                  className="object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal/80 to-transparent p-7 pt-24 text-ivory">
                  <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-gold rtl:text-[13px] rtl:tracking-normal">
                    {dict.hero.eyebrow}
                  </p>
                </div>
              </div>
            </div>
            <div className="lg:col-span-6 lg:pt-6">
              <Eyebrow>{c.story.eyebrow}</Eyebrow>
              <p
                data-reveal="fade"
                className="mt-8 text-[clamp(1.8rem,3vw,2.9rem)] font-semibold leading-[1.12] tracking-[-0.02em] rtl:leading-[1.45]"
              >
                {c.story.lead}
              </p>
              <div data-reveal="fade" className="mt-8 space-y-5 text-[17px] leading-relaxed text-muted">
                {c.story.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              <dl data-reveal="stagger" className="mt-12 grid grid-cols-3 gap-px overflow-hidden rounded-[28px] bg-charcoal/10">
                {dict.firm.stats.map((s) => (
                  <div key={s.label} data-reveal-item className="flex flex-col bg-ivory p-4 sm:p-6">
                    <dt className="order-last mt-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted rtl:text-[13px] rtl:tracking-normal">
                      {s.label}
                    </dt>
                    <dd className="text-[clamp(2.2rem,3.6vw,3.4rem)] font-semibold leading-none tracking-[-0.03em]" dir="ltr">
                      {fmt.format(s.value)}
                      <span className="text-bronze">{s.suffix}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </SectionShell>

        {/* Values */}
        <SectionShell className="pb-12 pt-8 lg:pb-20">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <Eyebrow>{c.values.eyebrow}</Eyebrow>
              <DisplayHeading
                lines={c.values.title}
                className="mt-6 text-[clamp(2.4rem,5vw,5rem)] font-bold uppercase leading-[1] tracking-[-0.03em] rtl:leading-[1.3]"
              />
            </div>
          </div>
          <ol data-reveal="stagger" className="mt-14 grid gap-4 md:grid-cols-3 lg:mt-20">
            {c.values.items.map((v, i) => (
              <li
                key={v.title}
                data-reveal-item
                data-spotlight
                className="group relative isolate flex min-h-[320px] flex-col overflow-hidden rounded-[32px] bg-charcoal p-8 text-ivory lg:min-h-[420px] lg:p-10"
              >
                {/* A photo behind each value, darkened toward the text */}
                <Image
                  src={IMAGES.values[i]}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 32vw, 92vw"
                  className="-z-20 object-cover opacity-75 grayscale-[0.25] transition-[scale] duration-1000 ease-lux group-hover:scale-[1.04]"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(30_30_30/0.6)_0%,rgb(30_30_30/0.2)_34%,rgb(30_30_30/0.82)_68%,rgb(30_30_30/0.96)_100%)]"
                />
                <span className="text-[13px] font-semibold tracking-[0.18em] text-gold">0{i + 1}</span>
                <h3 className="mt-auto text-[clamp(1.8rem,2.6vw,2.6rem)] font-bold uppercase leading-none rtl:leading-[1.4] tracking-[-0.02em]">{v.title}</h3>
                <p className="mt-4 max-w-sm text-[15.5px] leading-relaxed text-ivory/70">{v.text}</p>
              </li>
            ))}
          </ol>
        </SectionShell>

        <Credentials dict={dict} lang={lang} />
        <WhyUs dict={dict} />
        <Chairman dict={dict} />
        <Leadership dict={dict} lang={lang} />
        <TeamDirectory dict={dict} lang={lang} />
        <CtaBand dict={dict} content={content} />
      </main>
      <ScrollReveals />
    </>
  );
}
