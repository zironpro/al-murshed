import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import DisplayHeading from "@/components/ui/DisplayHeading";
import { Eyebrow } from "@/components/ui/primitives";
import { LogoWord } from "@/components/ui/Logo";
import { SITE_URL } from "@/lib/site";

export type Crumb = { label: string; href?: string };

/**
 * Inner-page header: breadcrumb, oversized title, intro and an optional aside.
 * Animates with the same CSS load keyframes as the home hero, so it never waits on JS.
 */
export default function PageHero({
  crumbs,
  crumbsLabel,
  eyebrow,
  title,
  intro,
  aside,
  titleClassName = "text-[clamp(2.7rem,8.6vw,8.4rem)]",
}: {
  crumbs: Crumb[];
  crumbsLabel: string;
  eyebrow?: ReactNode;
  title: string[][];
  intro: string;
  aside?: ReactNode;
  titleClassName?: string;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      ...(c.href && { item: `${SITE_URL}${c.href}` }),
    })),
  };
  const fade = (i: number) => ({ "data-hero-fade": "copy", style: { "--i": i } as CSSProperties });

  return (
    <section id="top" className="relative overflow-hidden px-5 pb-14 pt-32 sm:px-8 sm:pt-36 lg:px-12 lg:pb-20 lg:pt-44">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      {/* المرشد watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -end-[14%] top-20 w-[88vw] max-w-[1100px] select-none text-bronze opacity-[0.08] sm:top-16 lg:-end-[6%] lg:w-[62vw]"
      >
        <LogoWord lang="ar" outline className="h-auto w-full" />
      </div>

      <div className="relative mx-auto max-w-[1440px]">
        <nav aria-label={crumbsLabel} {...fade(0)}>
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] font-semibold uppercase tracking-[0.18em] text-muted rtl:text-[13px] rtl:tracking-normal">
            {crumbs.map((c, i) => (
              <li key={c.label} className="flex items-center gap-2">
                {i > 0 ? <ChevronRight className="size-3 text-bronze/60 rtl:-scale-x-100" strokeWidth={2} aria-hidden /> : null}
                {c.href && i < crumbs.length - 1 ? (
                  <Link href={c.href} className="transition-colors hover:text-bronze">
                    {c.label}
                  </Link>
                ) : (
                  <span aria-current={i === crumbs.length - 1 ? "page" : undefined} className="text-charcoal">
                    {c.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>

        {eyebrow ? (
          <div className="mt-8" {...fade(1)}>
            <Eyebrow>{eyebrow}</Eyebrow>
          </div>
        ) : null}

        <DisplayHeading
          as="h1"
          reveal="hero"
          lines={title}
          className={`mt-6 max-w-[16ch] font-bold uppercase leading-[0.95] tracking-[-0.035em] rtl:max-w-none rtl:leading-[1.3] ${titleClassName}`}
        />

        <div className="mt-10 grid gap-8 border-t border-charcoal/10 pt-8 lg:mt-14 lg:grid-cols-12 lg:items-start">
          <p {...fade(2)} className="max-w-xl text-[17px] leading-relaxed text-muted lg:col-span-6 lg:text-[19px]">
            {intro}
          </p>
          {aside ? (
            <div {...fade(3)} className="lg:col-span-6 lg:justify-self-end">
              {aside}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
