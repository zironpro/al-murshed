import type { Metadata } from "next";
import { GraduationCap, Mail, Sprout, Users } from "lucide-react";
import { toLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getContent } from "@/i18n/get-content";
import { pageMetadata } from "@/lib/metadata";
import { SITE } from "@/lib/site";
import PageHero from "@/components/ui/PageHero";
import DisplayHeading from "@/components/ui/DisplayHeading";
import { Eyebrow, PillLink, SectionShell } from "@/components/ui/primitives";
import JoinUs from "@/components/sections/JoinUs";
import CopyEmail from "@/components/ui/CopyEmail";
import ScrollReveals from "@/components/motion/ScrollReveals";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = toLocale((await params).lang);
  const [dict, content] = await Promise.all([getDictionary(lang), getContent(lang)]);
  return pageMetadata({ lang, path: "join-us", ...content.join.meta, brand: dict.brand.full });
}

const whyIcons = [Users, GraduationCap, Sprout];

export default async function JoinPage({ params }: Props) {
  const lang = toLocale((await params).lang);
  const [dict, content] = await Promise.all([getDictionary(lang), getContent(lang)]);
  const c = content.join;

  return (
    <>
      <main id="main">
        <PageHero
          crumbs={[{ label: content.common.home, href: `/${lang}` }, { label: c.meta.title }]}
          crumbsLabel={content.common.breadcrumb}
          title={c.title}
          intro={c.intro}
          aside={
            <PillLink href={`mailto:${SITE.careersEmail}`} size="lg" arrow="up">
              {c.apply.cta}
            </PillLink>
          }
        />

        <JoinUs dict={dict} />

        {/* Why join */}
        <SectionShell className="py-20 lg:py-28">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Eyebrow>{c.why.eyebrow}</Eyebrow>
              <DisplayHeading
                lines={c.why.title}
                className="mt-6 text-[clamp(2.4rem,5vw,5rem)] font-bold uppercase leading-[1] tracking-[-0.03em] rtl:leading-[1.3]"
              />
            </div>
            <ul data-reveal="stagger" className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
              {c.why.items.map((w, i) => {
                const Icon = whyIcons[i];
                return (
                  <li key={w.title} data-reveal-item data-spotlight className="relative overflow-hidden rounded-[28px] border border-charcoal/[0.07] bg-white/55 p-7">
                    <Icon className="size-7 text-bronze" strokeWidth={1.4} aria-hidden />
                    <h3 className="mt-10 text-[20px] font-semibold uppercase tracking-[-0.01em]">{w.title}</h3>
                    <p className="mt-2 text-[14.5px] leading-relaxed text-muted">{w.text}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        </SectionShell>

        {/* Apply */}
        <section aria-labelledby="apply-title" className="relative px-3 py-6 sm:px-5 lg:py-10">
          <div className="relative mx-auto flex max-w-[1520px] flex-col items-start gap-8 overflow-hidden rounded-[36px] bg-bronze px-6 py-16 text-ivory sm:px-10 lg:flex-row lg:items-center lg:justify-between lg:rounded-[56px] lg:px-16 lg:py-20">
            <div aria-hidden="true" className="pointer-events-none absolute -end-32 -top-40 size-[560px] rounded-full bg-[radial-gradient(closest-side,rgb(255_255_255/0.18),transparent)]" />
            <div className="relative max-w-2xl">
              <h2 id="apply-title" className="text-[clamp(2rem,4vw,3.8rem)] font-bold uppercase leading-none rtl:leading-[1.4] tracking-[-0.03em]">
                {c.apply.title}
              </h2>
              <p className="mt-5 text-[17px] leading-relaxed text-ivory/80">{c.apply.text}</p>
            </div>
            <div className="relative flex flex-col items-start gap-3">
              <a
                href={`mailto:${SITE.careersEmail}`}
                className="inline-flex h-14 items-center gap-3 rounded-full bg-ivory px-7 text-[13px] font-semibold uppercase tracking-[0.12em] text-charcoal transition-colors hover:bg-charcoal hover:text-ivory rtl:tracking-normal"
              >
                <Mail className="size-4" strokeWidth={1.8} aria-hidden />
                <span dir="ltr">{SITE.careersEmail}</span>
              </a>
              {/* The address opens the mail app; if it does not, it can be copied */}
              <CopyEmail
                email={SITE.careersEmail}
                label={c.apply.copy}
                done={c.apply.copied}
                className="inline-flex items-center gap-2 rounded-full border border-ivory/40 px-5 py-2.5 text-[13px] font-semibold text-ivory transition-colors hover:bg-ivory hover:text-charcoal"
              />
              <p className="max-w-xs text-[13px] leading-relaxed text-ivory/75">{c.apply.note}</p>
            </div>
          </div>
        </section>
      </main>
      <ScrollReveals />
    </>
  );
}
