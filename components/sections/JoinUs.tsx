"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import DisplayHeading from "@/components/ui/DisplayHeading";
import { Eyebrow, SectionShell } from "@/components/ui/primitives";
import { IMAGES, SITE } from "@/lib/site";
import type { Dictionary } from "@/i18n/dictionaries/en";

/**
 * Careers. Wide screens: four panels where the active one expands to show the detail.
 * Below 1280px: stacked, always open. Menu links (/join-us#join-…) open the matching panel.
 */
export default function JoinUs({ dict }: { dict: Dictionary }) {
  const j = dict.joinUs;
  const [active, setActive] = useState(0);

  // Open the panel named in the URL (/join-us#join-graduates), on arrival and from menu links.
  useEffect(() => {
    const ids = j.items.map((item) => `join-${item.id}`);
    const open = (hash: string) => {
      const i = ids.indexOf(hash.split("#")[1] ?? "");
      if (i >= 0) setActive(i);
    };
    open(window.location.hash);
    const onClick = (e: MouseEvent) => {
      const href = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href*="#join-"]')?.getAttribute("href");
      if (href) open(href);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [j.items]);

  return (
    <SectionShell id="join-us" className="py-28 lg:py-36">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <Eyebrow>{j.eyebrow}</Eyebrow>
          <DisplayHeading
            lines={j.title}
            className="mt-6 text-[clamp(2.4rem,5.4vw,5.4rem)] font-bold uppercase leading-[1] tracking-[-0.03em] rtl:leading-[1.3]"
          />
        </div>
        <p data-reveal="fade" className="max-w-md text-[17px] leading-relaxed text-muted lg:col-span-5 lg:justify-self-end lg:text-end">
          {j.intro}
        </p>
      </div>

      <ul data-reveal="stagger" className="mt-14 flex flex-col gap-3 lg:mt-20 xl:h-[500px] xl:flex-row">
        {j.items.map((item, i) => {
          const open = active === i;
          return (
            <li
              key={item.id}
              id={`join-${item.id}`}
              data-reveal-item
              data-flashable
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              className={`relative isolate min-w-0 overflow-hidden rounded-[32px] bg-charcoal p-8 text-ivory transition-[flex-grow] duration-700 ease-lux xl:basis-0 xl:p-7 ${
                open ? "xl:grow-[2.2]" : "xl:grow"
              }`}
            >
              {/* Photo: a banner on small screens, the panel background (grey until opened) on wide ones */}
              <div aria-hidden="true" className="relative -mx-8 -mt-8 mb-7 h-48 overflow-hidden sm:h-60 xl:absolute xl:inset-0 xl:-z-10 xl:m-0 xl:h-auto">
                <Image
                  src={IMAGES.join[item.id]}
                  alt=""
                  fill
                  sizes="(min-width: 1280px) 46vw, 100vw"
                  className={`object-cover transition-[filter,scale] duration-700 ease-lux ${open ? "" : "xl:scale-105 xl:grayscale"}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/20 to-transparent xl:hidden" />
                <div
                  className={`absolute inset-0 hidden xl:block ${
                    open
                      ? "bg-[linear-gradient(to_top,rgb(30_30_30/0.97)_28%,rgb(30_30_30/0.6)_66%,rgb(30_30_30/0.3))]"
                      : "bg-charcoal/70"
                  }`}
                />
              </div>
              <div className="flex h-full flex-col">
                <span className="text-[13px] font-semibold tracking-[0.18em] text-gold">0{i + 1}</span>
                <h3 className="mt-4 text-[clamp(1.25rem,1.45vw,1.6rem)] font-semibold uppercase leading-[1.15] tracking-[-0.01em]">{item.title}</h3>
                <p className={`mt-2 text-[13.5px] font-medium ${open ? "text-gold" : "text-gold xl:text-ivory/75"}`}>{item.kicker}</p>

                {/* Fixed width so the text doesn't re-wrap while the panel grows */}
                <div
                  className={`mt-auto pt-8 transition-opacity duration-500 xl:w-[min(30vw,470px)] ${
                    open ? "opacity-100 xl:delay-200" : "xl:pointer-events-none xl:opacity-0"
                  }`}
                >
                  <p className="text-[15.5px] leading-relaxed text-ivory/75">{item.text}</p>
                  <ol className="mt-6 flex flex-wrap gap-2">
                    {item.steps.map((step, n) => (
                      <li key={step} className="rounded-full border border-white/15 px-3 py-1.5 text-[11.5px] text-ivory/80">
                        <span className="me-1.5 font-semibold text-gold">{n + 1}</span>
                        {step}
                      </li>
                    ))}
                  </ol>
                  <a
                    href={`mailto:${SITE.careersEmail}?subject=${encodeURIComponent(item.subject)}`}
                    className="group mt-7 inline-flex h-12 items-center gap-3 rounded-full bg-bronze px-6 text-[12.5px] font-semibold uppercase tracking-[0.14em] text-ivory transition-colors duration-300 hover:bg-bronze-hover"
                  >
                    {item.cta}
                    <ArrowRight className="size-4 transition-transform duration-500 ease-lux group-hover:translate-x-1 rtl:-scale-x-100" strokeWidth={1.8} aria-hidden />
                  </a>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </SectionShell>
  );
}
