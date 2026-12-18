import type { Metadata } from "next";
import { toLocale, intlLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getContent } from "@/i18n/get-content";
import { pageMetadata } from "@/lib/metadata";
import { IMAGES, SITE } from "@/lib/site";
import PageHero from "@/components/ui/PageHero";
import { PillLink, SectionShell } from "@/components/ui/primitives";
import { LinkedInIcon } from "@/components/ui/icons";
import NewsList from "@/components/sections/NewsList";
import CtaBand from "@/components/sections/CtaBand";
import ScrollReveals from "@/components/motion/ScrollReveals";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = toLocale((await params).lang);
  const [dict, content] = await Promise.all([getDictionary(lang), getContent(lang)]);
  return pageMetadata({ lang, path: "news-room", ...content.news.meta, brand: dict.brand.full });
}

export default async function NewsPage({ params }: Props) {
  const lang = toLocale((await params).lang);
  const [dict, content] = await Promise.all([getDictionary(lang), getContent(lang)]);
  const c = content.news;
  const fmt = new Intl.DateTimeFormat(intlLocale[lang], { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dubai" });
  const articles = dict.insights.items.map((item, i) => ({
    ...item,
    dateLabel: fmt.format(new Date(`${item.date}T12:00:00+04:00`)),
    image: IMAGES.insights[i],
    type: c.types[i] ?? "articles",
  }));

  return (
    <>
      <main id="main">
        <PageHero
          crumbs={[{ label: content.common.home, href: `/${lang}` }, { label: c.meta.title }]}
          crumbsLabel={content.common.breadcrumb}
          title={c.title}
          intro={c.intro}
          aside={
            <PillLink href={SITE.socials.linkedin} target="_blank" rel="noopener noreferrer" variant="ghost" arrow="up">
              <span className="inline-flex items-center gap-2.5">
                <LinkedInIcon className="size-4" />
                {c.follow.cta}
              </span>
            </PillLink>
          }
        />

        <SectionShell id="news-room" className="pb-24 lg:pb-32">
          <NewsList articles={articles} filters={c.filters} label={c.filtersLabel} empty={c.empty} soon={c.soon} />
        </SectionShell>

        <CtaBand dict={dict} content={content} />
      </main>
      <ScrollReveals />
    </>
  );
}
