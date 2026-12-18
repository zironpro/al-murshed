import type { Metadata } from "next";
import { ArrowUpRight, Briefcase, Clock, Mail, MapPin, Phone } from "lucide-react";
import { toLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getContent } from "@/i18n/get-content";
import { pageMetadata } from "@/lib/metadata";
import { SITE, whatsappLink } from "@/lib/site";
import PageHero from "@/components/ui/PageHero";
import { PillLink, SectionShell } from "@/components/ui/primitives";
import { WhatsAppIcon } from "@/components/ui/icons";
import { LogoMark } from "@/components/ui/Logo";
import Consultation from "@/components/sections/Consultation";
import ScrollReveals from "@/components/motion/ScrollReveals";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = toLocale((await params).lang);
  const [dict, content] = await Promise.all([getDictionary(lang), getContent(lang)]);
  return pageMetadata({ lang, path: "contact", ...content.contact.meta, brand: dict.brand.full });
}

export default async function ContactPage({ params }: Props) {
  const lang = toLocale((await params).lang);
  const [dict, content] = await Promise.all([getDictionary(lang), getContent(lang)]);
  const c = content.contact;

  const iconCls = "size-6 text-bronze transition-colors duration-500 group-hover:text-ivory";
  const cards = [
    { label: c.cards.call, value: SITE.phoneDisplay, href: SITE.phoneHref, icon: <Phone className={iconCls} strokeWidth={1.5} aria-hidden />, ltr: true },
    { label: c.cards.email, value: SITE.email, href: `mailto:${SITE.email}`, icon: <Mail className={iconCls} strokeWidth={1.5} aria-hidden />, ltr: true },
    { label: c.cards.whatsapp, value: dict.consult.whatsapp, href: whatsappLink(dict.consult.whatsappMessage), icon: <WhatsAppIcon className={iconCls} />, external: true },
    { label: c.cards.careers, value: SITE.careersEmail, href: `mailto:${SITE.careersEmail}`, icon: <Briefcase className={iconCls} strokeWidth={1.5} aria-hidden />, ltr: true },
  ];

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

        <SectionShell className="pb-16 lg:pb-24">
          <div className="grid gap-4 lg:grid-cols-12">
            {/* Direct channels */}
            <ul data-reveal="stagger" className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {cards.map(({ label, value, href, icon, ltr, external }) => (
                <li key={label} data-reveal-item>
                  <a
                    href={href}
                    {...(external && { target: "_blank", rel: "noopener noreferrer" })}
                    data-spotlight
                    className="group relative flex h-full min-h-[190px] flex-col rounded-[28px] border border-charcoal/[0.07] bg-white/55 p-7 transition-[background-color,border-color] duration-500 ease-lux hover:border-bronze hover:bg-bronze hover:text-ivory"
                  >
                    <span className="flex items-start justify-between">
                      {icon}
                      <ArrowUpRight className="size-5 text-charcoal/30 transition-colors duration-500 group-hover:text-ivory rtl:-scale-x-100" strokeWidth={1.6} aria-hidden />
                    </span>
                    <span className="mt-auto pt-8 text-[12px] font-semibold uppercase tracking-[0.2em] text-muted transition-colors duration-500 group-hover:text-ivory/70 rtl:text-[13px] rtl:tracking-normal">
                      {label}
                    </span>
                    <span className="mt-1.5 break-words text-[clamp(1.05rem,1.5vw,1.35rem)] font-semibold" dir={ltr ? "ltr" : undefined}>
                      {value}
                    </span>
                  </a>
                </li>
              ))}
            </ul>

            {/* Office + hours */}
            <div data-reveal="fade" className="relative flex flex-col overflow-hidden rounded-[32px] bg-charcoal p-8 text-ivory lg:col-span-5">
              <LogoMark className="pointer-events-none absolute -bottom-10 -end-8 h-[260px] w-auto text-gold opacity-[0.07]" />
              <div className="flex items-center gap-3 text-gold">
                <MapPin className="size-5" strokeWidth={1.5} aria-hidden />
                <h2 className="text-[12px] font-semibold uppercase tracking-[0.2em] rtl:text-[13px] rtl:tracking-normal">{c.cards.visit}</h2>
              </div>
              <address className="mt-5 text-[20px] font-semibold not-italic leading-snug">
                {dict.footer.address[0]}
                <br />
                {dict.footer.address[1]}
                <span className="mt-2 block text-[15px] font-normal text-ivory/60">{dict.footer.poBox}</span>
              </address>
              <PillLink href={SITE.mapUrl} target="_blank" rel="noopener noreferrer" variant="light" size="sm" arrow="up" className="mt-6 self-start">
                {c.map.cta}
              </PillLink>

              <div className="relative mt-10 border-t border-white/10 pt-8">
                <div className="flex items-center gap-3 text-gold">
                  <Clock className="size-5" strokeWidth={1.5} aria-hidden />
                  <h2 className="text-[12px] font-semibold uppercase tracking-[0.2em] rtl:text-[13px] rtl:tracking-normal">{c.hours.title}</h2>
                </div>
                <dl className="mt-5 space-y-3 text-[15px]">
                  {c.hours.rows.map((r) => (
                    <div key={r.days} className="flex items-baseline justify-between gap-6 border-b border-white/[0.07] pb-3">
                      <dt className="text-ivory/70">{r.days}</dt>
                      <dd className="font-semibold" dir="ltr">
                        {r.time}
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-4 text-[12.5px] text-ivory/60">{c.hours.note}</p>
              </div>
            </div>
          </div>
        </SectionShell>

        <Consultation dict={dict} />
      </main>
      <ScrollReveals />
    </>
  );
}
