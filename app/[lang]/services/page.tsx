import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { toLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getContent } from "@/i18n/get-content";
import { pageMetadata } from "@/lib/metadata";
import { entryHref } from "@/lib/services";
import PageHero from "@/components/ui/PageHero";
import ServiceGroupPhoto from "@/components/ui/ServiceGroupPhoto";
import { PillLink, SectionShell } from "@/components/ui/primitives";
import { practiceIcons } from "@/components/ui/icons";
import CaseAssessment from "@/components/sections/CaseAssessment";
import CtaBand from "@/components/sections/CtaBand";
import ScrollReveals from "@/components/motion/ScrollReveals";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = toLocale((await params).lang);
  const [dict, content] = await Promise.all([getDictionary(lang), getContent(lang)]);
  return pageMetadata({ lang, path: "services", ...content.services.meta, brand: dict.brand.full });
}

export default async function ServicesPage({ params }: Props) {
  const lang = toLocale((await params).lang);
  const [dict, content] = await Promise.all([getDictionary(lang), getContent(lang)]);
  const c = content.services;
  const groups = dict.practice.groups;
  const total = groups.reduce((n, g) => n + g.items.length, 0);

  return (
    <>
      <main id="main">
        <PageHero
          crumbs={[{ label: content.common.home, href: `/${lang}` }, { label: c.meta.title }]}
          crumbsLabel={content.common.breadcrumb}
          title={c.title}
          intro={c.intro}
          aside={
            <div className="flex items-center gap-6">
              <p className="text-[clamp(3.4rem,6vw,5.6rem)] font-bold leading-none tracking-[-0.04em] text-bronze" dir="ltr">
                {total}
              </p>
              <p className="max-w-[12rem] text-[12px] font-semibold uppercase leading-relaxed tracking-[0.2em] text-muted rtl:text-[14px] rtl:tracking-normal">
                {c.count}
                <br />
                {groups.map((g) => g.title).join(" · ")}
              </p>
            </div>
          }
        />

        <SectionShell id="services" className="pb-20 lg:pb-28">
          <h2 className="sr-only">{c.indexLabel}</h2>
          {groups.map((group, gi) => (
            <div key={group.id} id={group.id} className="mt-10 grid scroll-mt-28 gap-8 first:mt-0 lg:mt-20 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-4">
                <div className="lg:sticky lg:top-32" data-reveal="fade">
                  <span className="text-[12px] font-semibold uppercase tracking-[0.22em] text-bronze rtl:tracking-normal">
                    0{gi + 1} — {group.items.length} {dict.practice.countLabel}
                  </span>
                  <h3 className="mt-4 text-[clamp(1.6rem,2.4vw,2.2rem)] font-semibold uppercase leading-[1.1] rtl:leading-[1.4] tracking-[-0.01em]">
                    {group.title}
                  </h3>
                  <p className="mt-4 max-w-sm text-[15.5px] leading-relaxed text-muted">{group.desc}</p>
                  <ServiceGroupPhoto id={group.id} index={gi} />
                </div>
              </div>

              <ul data-reveal="stagger" className="border-t border-charcoal/10 lg:col-span-8">
                {group.items.map((item, i) => {
                  const Icon = practiceIcons[item.slug];
                  return (
                    <li key={item.slug} data-reveal-item className="border-b border-charcoal/10">
                      <Link
                        href={entryHref(lang, group, item)}
                        data-cursor={dict.cursor.view}
                        className="group relative isolate flex items-center gap-5 overflow-hidden px-3 py-6 transition-colors duration-500 sm:gap-7 sm:px-5 sm:py-7"
                      >
                        {/* bronze sweep on hover */}
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 -z-10 origin-bottom scale-y-0 rounded-[22px] bg-bronze transition-transform duration-500 ease-lux group-hover:scale-y-100"
                        />
                        <span className="hidden w-8 shrink-0 text-[12px] font-semibold tracking-[0.16em] text-muted transition-colors duration-500 group-hover:text-ivory/70 sm:block" dir="ltr">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="grid size-12 shrink-0 place-items-center rounded-full border border-bronze/25 bg-white/50 text-bronze transition-colors duration-500 group-hover:border-ivory/30 group-hover:bg-ivory/10 group-hover:text-ivory">
                          {Icon ? <Icon className="size-5" strokeWidth={1.5} aria-hidden /> : null}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[clamp(1.15rem,1.7vw,1.5rem)] font-semibold leading-snug tracking-[-0.01em] transition-colors duration-500 group-hover:text-ivory">
                            {item.title}
                          </span>
                          <span className="mt-1 block text-[14.5px] leading-relaxed text-muted transition-colors duration-500 group-hover:text-ivory/75">
                            {item.line}
                          </span>
                        </span>
                        <span
                          aria-hidden="true"
                          className="grid size-11 shrink-0 place-items-center rounded-full border border-charcoal/10 transition-[transform,background-color,color,border-color] duration-500 ease-lux group-hover:-rotate-45 group-hover:border-ivory group-hover:bg-ivory group-hover:text-bronze rtl:group-hover:rotate-45"
                        >
                          <ArrowRight className="size-4 rtl:-scale-x-100" strokeWidth={1.7} />
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          <div data-reveal="fade" className="mt-16 flex flex-wrap items-center justify-between gap-6 rounded-[32px] border border-charcoal/10 bg-white/50 p-7 sm:p-9 lg:mt-24">
            <div>
              <p className="text-[clamp(1.3rem,2vw,1.8rem)] font-semibold leading-tight">{dict.nav.servicesHelp.title}</p>
              <p className="mt-2 max-w-xl text-[15.5px] text-muted">{dict.nav.servicesHelp.text}</p>
            </div>
            <PillLink href="#assessment">{dict.nav.servicesHelp.cta}</PillLink>
          </div>
        </SectionShell>

        <CaseAssessment dict={dict} lang={lang} />
        <CtaBand dict={dict} content={content} />
      </main>
      <ScrollReveals />
    </>
  );
}
