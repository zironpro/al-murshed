"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, SplitText, useGSAP, MQ } from "@/lib/gsap";
import { Eyebrow } from "@/components/ui/primitives";
import { LogoWord } from "@/components/ui/Logo";
import { IMAGES } from "@/lib/site";
import type { Dictionary } from "@/i18n/dictionaries/en";

/**
 * Section 7: the chairman's letter. The founder (backdrop removed) stands on a warm sand panel,
 * lit softly behind his head, in front of «المرشد» drawn in outline, with a quote badge on the
 * panel's corner. The letter sits beside him: the opening line set large, then the paragraphs
 * and his signature.
 */
export default function Chairman({ dict }: { dict: Dictionary }) {
  const root = useRef<HTMLElement>(null);
  const { chairman } = dict;
  const [lead, ...paragraphs] = chairman.message;

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const leadEl = q("[data-lead]")[0] as HTMLElement;
      const figure = q("[data-figure]")[0] as HTMLElement;
      const mm = gsap.matchMedia();

      mm.add(MQ.motion, () => {
        SplitText.create(leadEl, {
          type: "lines",
          mask: "lines",
          aria: "none", // lines only, so the text stays readable as-is
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 105,
              duration: 1.15,
              stagger: 0.11,
              ease: "power4.out",
              scrollTrigger: { trigger: leadEl, start: "top 80%", once: true },
            }),
        });

        // One reveal: the panel rises, «المرشد» is written in from right to left, he steps up into
        // place, then the quote badge lands.
        const tl = gsap.timeline({ scrollTrigger: { trigger: figure, start: "top 78%", once: true } });
        tl.fromTo(q("[data-panel]"), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "power3.inOut", clearProps: "clipPath" })
          .fromTo(q("[data-wordmark]"), { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "power2.inOut" }, 0.4)
          .fromTo(q("[data-cutout]"), { yPercent: 14, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 1.3, ease: "power3.out" }, 0.45)
          .fromTo(q("[data-badge]"), { scale: 0, rotate: -40 }, { scale: 1, rotate: 0, duration: 0.9, ease: "back.out(1.6)" }, 1.1);

        gsap.fromTo(
          q("[data-sign]"),
          { autoAlpha: 0, y: 24 },
          { autoAlpha: 1, y: 0, duration: 1, scrollTrigger: { trigger: q("[data-sign]")[0], start: "top 92%", once: true } },
        );
      });
    },
    { scope: root },
  );

  return (
    <section id="chairman" ref={root} aria-labelledby="chairman-title" className="relative overflow-x-clip px-5 py-24 sm:px-8 lg:px-12 lg:py-36">
      <figure className="mx-auto grid max-w-[1440px] gap-14 lg:grid-cols-12 lg:items-start lg:gap-20">
        <div className="lg:col-span-5">
          {/* Stays in view on desktop while the letter is read */}
          <div className="lg:sticky lg:top-28">
            <div data-figure className="relative mx-auto aspect-[4/5] w-full max-w-[min(480px,82vw)]">
              {/* Warm sand panel, lit softly behind his head */}
              <div
                data-panel
                className="absolute inset-0 overflow-hidden rounded-[28px] bg-[linear-gradient(180deg,#ece3d3_0%,#e2d4bb_55%,#d6c29e_100%)] shadow-[0_44px_80px_-48px_rgb(70_48_14/0.55)] sm:rounded-[36px]"
              >
                <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(58%_42%_at_50%_36%,rgb(255_255_255/0.5),transparent_72%)]" />

                {/* «المرشد» in outline, behind his head (client's request) */}
                <div data-wordmark aria-hidden="true" className="absolute inset-x-[5%] top-[7%] text-bronze/55">
                  <LogoWord lang="ar" outline className="h-auto w-full [stroke-width:3.2]" />
                </div>

                {/* The chairman, bottom-anchored */}
                <div data-cutout className="absolute inset-x-0 bottom-0 top-[8%]">
                  <Image
                    src={IMAGES.chairmanCutout.src}
                    alt={chairman.portraitAlt}
                    fill
                    sizes="(min-width: 1024px) 36vw, 88vw"
                    className="object-contain object-bottom drop-shadow-[0_18px_26px_rgb(70_48_14/0.3)]"
                  />
                </div>
              </div>

              {/* Quote badge on the panel's corner */}
              <span
                data-badge
                aria-hidden="true"
                className="absolute -bottom-8 end-[6%] grid size-[84px] place-items-center rounded-full bg-bronze text-ivory shadow-[0_20px_40px_-18px_rgb(140_98_30/0.8)] ring-[6px] ring-ivory lg:size-[100px]"
              >
                <svg viewBox="0 0 32 32" className="size-9 rtl:-scale-x-100" fill="currentColor">
                  <path d="M13.2 7.5C8 9.4 5 13.4 5 18.6c0 3.4 2 5.9 5 5.9 2.6 0 4.5-1.9 4.5-4.4 0-2.4-1.7-4.2-4-4.2-.4 0-.8 0-1.1.1.6-2.7 2.6-4.8 5.2-6.1l-1.4-2.4Zm12.6 0c-5.2 1.9-8.2 5.9-8.2 11.1 0 3.4 2 5.9 5 5.9 2.6 0 4.5-1.9 4.5-4.4 0-2.4-1.7-4.2-4-4.2-.4 0-.8 0-1.1.1.6-2.7 2.6-4.8 5.2-6.1l-1.4-2.4Z" />
                </svg>
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 lg:pt-6">
          <Eyebrow>{chairman.eyebrow}</Eyebrow>
          <h2 id="chairman-title" className="sr-only">
            {chairman.eyebrow}
          </h2>
          <blockquote className="mt-8">
            <p
              data-lead
              className="max-w-[30ch] text-[clamp(1.45rem,2.35vw,2.3rem)] font-medium leading-[1.32] tracking-[-0.015em] text-charcoal rtl:max-w-[34ch] rtl:leading-[1.7]"
            >
              {lead}
            </p>
            <div className="mt-9 max-w-[62ch] space-y-5 text-[17px] leading-relaxed text-ink/80 rtl:text-[18px] rtl:leading-[1.95]">
              {paragraphs.map((p, i) => (
                <p key={p} data-reveal="fade" className={i === paragraphs.length - 1 ? "font-medium text-charcoal" : undefined}>
                  {p}
                </p>
              ))}
            </div>
          </blockquote>
          <figcaption data-sign className="mt-10 flex items-center gap-5">
            <span className="h-px w-16 bg-bronze" aria-hidden="true" />
            <span>
              <span className="block text-[15px] font-semibold uppercase tracking-[0.18em] text-charcoal rtl:tracking-normal">{chairman.name}</span>
              <span className="mt-1 block text-[13px] text-muted">{chairman.role}</span>
            </span>
          </figcaption>
        </div>
      </figure>
    </section>
  );
}
