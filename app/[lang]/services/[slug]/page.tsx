import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Phone } from "lucide-react";
import { toLocale, type Locale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n/get-dictionary";
import { getContent } from "@/i18n/get-content";
import en from "@/i18n/dictionaries/en";
import { pageMetadata } from "@/lib/metadata";
import { serviceHref } from "@/lib/routes";
import { servicePages, type ServicePage } from "@/lib/services";
import { SITE, SITE_URL, whatsappLink } from "@/lib/site";
import PageHero from "@/components/ui/PageHero";
import { PillLink, SectionShell } from "@/components/ui/primitives";
import { practiceIcons, WhatsAppIcon } from "@/components/ui/icons";
import CtaBand from "@/components/sections/CtaBand";
import ScrollReveals from "@/components/motion/ScrollReveals";

type Props = { params: Promise<{ lang: string; slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return servicePages(en).map((p) => ({ slug: p.slug }));
}

/**
 * The service page, its group and up to three related pages: the next ones in the same group,
 * or, for a group that is a single page (notary), the first pages of the group before it.
 */
function findService(dict: Dictionary, slug: string) {
  const pages = servicePages(dict);
  const item = pages.find((p) => p.slug === slug);
  if (!item) return null;
  const groups = dict.practice.groups;
  const same = pages.filter((p) => p.group.id === item.group.id);
  const index = same.indexOf(item);
  let related = [...same.slice(index + 1), ...same.slice(0, index)];
  if (!related.length) {
    const before = groups[(groups.indexOf(item.group) + groups.length - 1) % groups.length];
    related = pages.filter((p) => p.group.id === before.id);
  }
  return { group: item.group, item, related: related.slice(0, 3) };
}

async function load(params: Props["params"]) {
  const { lang: raw, slug } = await params;
  const lang: Locale = toLocale(raw);
  const [dict, content] = await Promise.all([getDictionary(lang), getContent(lang)]);
  const found = findService(dict, slug);
  const copy = content.service.items[slug];
  if (!found || !copy) notFound();
  return { lang, dict, content, copy, ...found };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, dict, item, copy } = await load(params);
  return pageMetadata({ lang, path: `services/${item.slug}`, title: item.title, description: copy.summary, brand: dict.brand.full });
}

export default async function ServicePage({ params }: Props) {
  const { lang, dict, content, copy, group, item, related } = await load(params);
  const s = content.service;
  const Icon = practiceIcons[item.slug];
  const words = item.title.split(" ");
  const title = [[...words.slice(0, -1), `*${words.at(-1)}*`]];
  // The client's service names run from two words to ten: scale the hero title to the name.
  const titleSize =
    item.title.length > 44
      ? "text-[clamp(2rem,3.7vw,3.8rem)]"
      : item.title.length > 24
        ? "text-[clamp(2.3rem,5.3vw,5.4rem)]"
        : "text-[clamp(2.5rem,7vw,7rem)]";
  // Scope: the page's own list, or for a single-page group (notary) the group's entries, each an anchor.
  const scope = group.page
    ? group.items.map((i) => ({ id: i.slug, text: i.title, line: i.line }))
    : copy.scope.map((text) => ({ id: undefined, text, line: "" }));
  const label = "text-[11.5px] font-semibold uppercase tracking-[0.22em] text-bronze rtl:text-[13px] rtl:tracking-normal";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: item.title,
    serviceType: item.title,
    description: copy.summary,
    url: `${SITE_URL}${serviceHref(lang, item.slug)}`,
    areaServed: { "@type": "Country", name: "United Arab Emirates" },
    provider: { "@type": "LegalService", "@id": `${SITE_URL}/#legalservice`, name: dict.brand.full, telephone: "+97126447891" },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <main id="main">
        <PageHero
          crumbs={[
            { label: content.common.home, href: `/${lang}` },
            { label: content.services.meta.title, href: `/${lang}/services` },
            { label: item.title },
          ]}
          crumbsLabel={content.common.breadcrumb}
          eyebrow={group.page ? content.services.meta.title : group.title}
          title={title}
          titleClassName={titleSize}
          intro={item.line}
          aside={
            <div className="flex flex-wrap items-center gap-3">
              <PillLink href="#contact" data-book data-practice={item.slug} size="lg">
                {s.aside.book}
              </PillLink>
              <PillLink href={SITE.phoneHref} variant="ghost" arrow={false}>
                <span className="inline-flex items-center gap-2.5">
                  <Phone className="size-4" strokeWidth={1.7} aria-hidden />
                  <span dir="ltr">{SITE.phoneDisplay}</span>
                </span>
              </PillLink>
            </div>
          }
        />

        <SectionShell className="pb-24 pt-6 lg:pb-32">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              {/* Overview */}
              <section aria-labelledby="overview-title">
                <h2 id="overview-title" className={label}>
                  {s.overview}
                </h2>
                <p data-reveal="fade" className="mt-6 text-[clamp(1.35rem,2.1vw,1.9rem)] font-medium leading-[1.4] tracking-[-0.01em] rtl:leading-[1.7]">
                  {copy.overview[0]}
                </p>
                {copy.overview.slice(1).map((p) => (
                  <p key={p} data-reveal="fade" className="mt-6 text-[17px] leading-relaxed text-muted">
                    {p}
                  </p>
                ))}
              </section>

              {/* Scope */}
              <section aria-labelledby="scope-title" className="mt-16 lg:mt-20">
                <h2 id="scope-title" className={label}>
                  {s.scope}
                </h2>
                <ol data-reveal="stagger" className="mt-6 border-t border-charcoal/10">
                  {scope.map((point, i) => (
                    // The id sits on the <li>, which never moves; the reveal animates its content. A link to
                    // /services/notary#<entry> then lands exactly below the header.
                    <li key={point.text} id={point.id} className="border-b border-charcoal/10">
                      <div data-reveal-item className="flex items-baseline gap-5 py-5">
                        <span className="w-7 shrink-0 text-[12px] font-semibold tracking-[0.14em] text-bronze" dir="ltr">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span>
                          <span className="block text-[clamp(1.05rem,1.4vw,1.25rem)] font-medium leading-snug">{point.text}</span>
                          {point.line ? <span className="mt-1 block text-[14.5px] leading-relaxed text-muted">{point.line}</span> : null}
                        </span>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>

              {/* Approach */}
              <section aria-labelledby="approach-title" className="mt-16 lg:mt-20">
                <h2 id="approach-title" className={label}>
                  {s.approach.title}
                </h2>
                <ol data-reveal="stagger" className="mt-6 grid gap-3 sm:grid-cols-2">
                  {s.approach.steps.map((step, i) => (
                    <li key={step.title} data-reveal-item className="rounded-[26px] border border-charcoal/[0.07] bg-white/55 p-6">
                      <span className="grid size-9 place-items-center rounded-full bg-bronze text-[13px] font-semibold text-ivory" dir="ltr">
                        {i + 1}
                      </span>
                      <h3 className="mt-5 text-[18px] font-semibold">{step.title}</h3>
                      <p className="mt-1.5 text-[14.5px] leading-relaxed text-muted">{step.text}</p>
                    </li>
                  ))}
                </ol>
              </section>
            </div>

            {/* Sticky consultation card */}
            <aside className="lg:col-span-4 lg:col-start-9">
              <div className="rounded-[32px] bg-charcoal p-8 text-ivory lg:sticky lg:top-28">
                <span className="grid size-14 place-items-center rounded-full border border-white/15 text-gold">
                  {Icon ? <Icon className="size-6" strokeWidth={1.4} aria-hidden /> : null}
                </span>
                <p className="mt-8 text-[22px] font-semibold leading-snug">{s.aside.title}</p>
                <p className="mt-3 text-[15px] leading-relaxed text-ivory/65">{s.aside.text}</p>
                <div className="mt-8 flex flex-col gap-3">
                  <PillLink href="#contact" data-book data-practice={item.slug} className="w-full">
                    {s.aside.book}
                  </PillLink>
                  <PillLink href={SITE.phoneHref} variant="light" arrow={false} className="w-full">
                    <span className="inline-flex items-center gap-2.5">
                      <Phone className="size-4" strokeWidth={1.7} aria-hidden />
                      <span dir="ltr">{SITE.phoneDisplay}</span>
                    </span>
                  </PillLink>
                  <PillLink
                    href={whatsappLink(`${dict.consult.whatsappMessage} (${item.title})`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="light"
                    arrow={false}
                    className="w-full"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <WhatsAppIcon className="size-[18px]" />
                      {content.common.whatsapp}
                    </span>
                  </PillLink>
                </div>
                <div className="mt-8 border-t border-white/10 pt-6">
                  <p className="text-[14px] text-ivory/60">{s.assess.title}</p>
                  <Link href={`/${lang}/services#assessment`} className="mt-2 inline-flex items-center gap-2 text-[14px] font-semibold text-gold underline-offset-4 hover:underline">
                    {s.assess.cta}
                    <ArrowRight className="size-4 rtl:-scale-x-100" strokeWidth={1.8} aria-hidden />
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </SectionShell>

        <RelatedServices lang={lang} dict={dict} title={s.related} allLabel={content.common.allServices} items={related} />
        <CtaBand dict={dict} content={content} service={item.slug} />
      </main>
      <ScrollReveals />
    </>
  );
}

function RelatedServices({
  lang,
  dict,
  title,
  allLabel,
  items,
}: {
  lang: Locale;
  dict: Dictionary;
  title: string;
  allLabel: string;
  items: ServicePage[];
}) {
  return (
    <SectionShell className="pb-20 lg:pb-28">
      <div className="flex flex-wrap items-end justify-between gap-6 border-t border-charcoal/10 pt-14">
        <h2 className="text-[clamp(1.8rem,3.4vw,3.2rem)] font-bold uppercase leading-none rtl:leading-[1.4] tracking-[-0.02em]">{title}</h2>
        <PillLink href={`/${lang}/services`} variant="ghost" size="sm">
          {allLabel}
        </PillLink>
      </div>
      <ul data-reveal="stagger" className="mt-10 grid gap-4 md:grid-cols-3">
        {items.map((r) => {
          const Icon = practiceIcons[r.slug];
          return (
            <li key={r.slug} data-reveal-item>
              <Link
                href={serviceHref(lang, r.slug)}
                data-cursor={dict.cursor.view}
                data-spotlight
                className="group relative flex h-full min-h-[220px] flex-col rounded-[28px] border border-charcoal/[0.07] bg-white/55 p-7 transition-[translate,background-color,border-color] duration-500 ease-lux hover:-translate-y-1.5 hover:border-bronze hover:bg-bronze"
              >
                <span className="grid size-12 place-items-center rounded-full border border-bronze/25 text-bronze transition-colors duration-500 group-hover:border-ivory/30 group-hover:text-ivory">
                  {Icon ? <Icon className="size-5" strokeWidth={1.5} aria-hidden /> : null}
                </span>
                <h3 className="mt-auto pt-10 text-[19px] font-semibold leading-snug transition-colors duration-500 group-hover:text-ivory">{r.title}</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-muted transition-colors duration-500 group-hover:text-ivory/75">{r.line}</p>
              </Link>
            </li>
          );
        })}
      </ul>
    </SectionShell>
  );
}
