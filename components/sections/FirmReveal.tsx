"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, type CSSProperties } from "react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { LogoMark } from "@/components/ui/Logo";
import { Eyebrow } from "@/components/ui/primitives";
import { IMAGES, SITE } from "@/lib/site";
import { intlLocale, type Locale } from "@/i18n/config";
import { serviceHref } from "@/lib/routes";
import { servicePages } from "@/lib/services";
import type { Dictionary } from "@/i18n/dictionaries/en";

// Desktop pin layout: two columns either side of the person in the photo, zig-zagged.
const COLUMN_X = [3, 8, 4, 10, 5, 9, 3, 8, 5];
const pinStyle = (i: number) => {
  const left = i % 2 === 0;
  const row = Math.floor(i / 2);
  return { "--t": `${(left ? 33 : 36) + row * 6.3}%`, "--x": `${COLUMN_X[row]}%` } as CSSProperties;
};

export default function FirmReveal({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  const root = useRef<HTMLElement>(null);
  const { firm } = dict;
  const services = servicePages(dict); // one pin per service page, with its short label
  const fmt = new Intl.NumberFormat(intlLocale[lang]);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const stage = q("[data-stage]")[0] as HTMLElement;
      const media = q("[data-media]")[0] as HTMLElement;
      const badge = q("[data-badge]")[0] as HTMLElement;
      const counters = q("[data-count]") as HTMLElement[];
      const mm = gsap.matchMedia();

      const runCounters = () => {
        counters.forEach((el, i) => {
          const target = Number(el.dataset.count);
          const obj = { v: 0 };
          gsap.to(obj, {
            v: target,
            duration: 2,
            delay: i * 0.12,
            ease: "power2.out",
            onUpdate: () => (el.textContent = fmt.format(Math.round(obj.v))),
          });
        });
      };

      mm.add({ desktop: MQ.desktop, mobile: MQ.mobile }, (ctx) => {
        const desktop = !!ctx.conditions?.desktop;
        const startR = () => badge.offsetWidth / 2 - 6;
        const endR = () => Math.hypot(window.innerWidth, window.innerHeight) / 2 + 40;
        counters.forEach((el) => (el.textContent = "0"));
        let counted = false;

        gsap.set(media, { clipPath: `circle(${startR()}px at 50% 50%)` });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: stage,
            start: "top top",
            end: desktop ? "+=210%" : "+=140%",
            pin: true,
            scrub: 0.4,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (!counted && self.progress > 0.46) {
                counted = true;
                runCounters();
              }
            },
          },
        });

        tl.fromTo(
          media,
          { clipPath: () => `circle(${startR()}px at 50% 50%)` },
          { clipPath: () => `circle(${endR()}px at 50% 50%)`, duration: 0.5, ease: "power2.inOut" },
          0,
        )
          .to(badge, { scale: 2.4, autoAlpha: 0, duration: 0.24, ease: "power2.in" }, 0)
          .to(q("[data-firm-intro]"), { autoAlpha: 0, scale: 0.94, duration: 0.3 }, 0)
          .fromTo(q("[data-media-img]"), { scale: 1.28 }, { scale: 1, duration: 0.75 }, 0)
          // focus pull: sharp while the circle opens, out of focus once the stats arrive
          .fromTo(q("[data-media-blur]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.16, ease: "power1.inOut" }, 0.38)
          .fromTo(q("[data-stat]"), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, stagger: 0.04, duration: 0.14 }, 0.44)
          .fromTo(q("[data-tag]"), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, stagger: 0.012, duration: 0.14 }, 0.48)
          .to(q("[data-tag]"), { y: (i: number) => (desktop ? (i % 2 === 0 ? -28 : -40) : 0), duration: 0.4 }, 0.72)
          .fromTo(q("[data-caption]"), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.14 }, 0.62)
          .to({}, { duration: 0.06 });
      });

      mm.add(MQ.reduce, () => {
        gsap.set(media, { clipPath: "none" });
        gsap.set(q("[data-media-blur]"), { autoAlpha: 1 });
        gsap.set(badge, { autoAlpha: 0 });
        gsap.set(q("[data-firm-intro]"), { autoAlpha: 0 });
      });
    },
    { scope: root },
  );

  return (
    <section id="the-firm" ref={root} aria-labelledby="firm-title" className="relative">
      <div data-stage className="relative h-[100svh] min-h-[600px] overflow-hidden">
        {/* Intro copy flanking the badge (covered as the circle expands) */}
        <div data-firm-intro className="absolute inset-0 flex flex-col items-center justify-center px-6">
          <Eyebrow className="absolute top-[14%]">{firm.eyebrow}</Eyebrow>
          <div className="grid w-full max-w-[1320px] items-center gap-[200px] text-center lg:grid-cols-[1fr_200px_1fr] lg:gap-14">
            <p className="mx-auto max-w-sm text-balance text-[clamp(1.25rem,2.3vw,2.1rem)] font-semibold uppercase leading-[1.12] tracking-[-0.01em] lg:me-0 lg:text-end">
              {firm.left}
            </p>
            <span className="hidden lg:block" />
            <p className="mx-auto max-w-sm text-balance text-[clamp(1.25rem,2.3vw,2.1rem)] font-semibold uppercase leading-[1.12] tracking-[-0.01em] text-muted lg:ms-0 lg:text-start">
              {firm.right}
            </p>
          </div>
          <span className="absolute bottom-[9%] text-[10px] font-semibold uppercase tracking-[0.3em] text-charcoal/50">
            {firm.hint}
          </span>
        </div>

        {/* Full-bleed photo, clipped to a circle that grows on scroll */}
        <div
          data-media
          className="absolute inset-0 z-10 bg-charcoal [clip-path:circle(70px_at_50%_50%)] will-change-[clip-path]"
        >
          <div data-media-img className="absolute inset-0">
            {/* object-top: on very wide screens the crop comes off the bottom (his hands), keeping his head clear of the stats.
                On screens narrower than 16:10 the photo fills the height, so it is wider than the viewport. */}
            <Image src={IMAGES.firmReveal.src} alt={firm.backdropAlt} fill sizes="(max-aspect-ratio: 8/5) 160vh, 100vw" quality={80} className="object-cover object-top" />
            {/* Out of focus behind the stats and services, so they read clearly */}
            <Image
              data-media-blur
              src={IMAGES.firmReveal.blur}
              alt=""
              fill
              sizes="(max-aspect-ratio: 8/5) 80vh, 50vw"
              quality={70}
              className="object-cover object-top"
            />
          </div>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(180deg,rgb(20_18_16/0.78)_0%,rgb(20_18_16/0.15)_38%,rgb(20_18_16/0.1)_62%,rgb(20_18_16/0.7)_100%)]"
          />

          {/* Stats (PLACEHOLDER figures, see README) */}
          <div className="absolute inset-x-0 top-[13svh] px-5 sm:top-[15svh] sm:px-8 lg:px-12">
            <h2 id="firm-title" className="sr-only">
              {firm.eyebrow}
            </h2>
            <dl className="mx-auto grid max-w-[1000px] grid-cols-3 gap-y-6 text-ivory">
              {firm.stats.map((s, i) => (
                <div
                  key={i}
                  data-stat
                  className="flex flex-col items-center border-s border-white/15 px-2 text-center first:border-s-0"
                >
                  <dt className="order-last mt-3 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-ivory/70 sm:text-[11px] rtl:text-[13px]">
                    {s.label}
                  </dt>
                  <dd className="text-[clamp(2.2rem,4.6vw,4.4rem)] font-semibold leading-none tracking-[-0.03em]" dir="ltr">
                    <span data-count={s.value}>{fmt.format(s.value)}</span>
                    <span className="text-gold">{s.suffix}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Every service as a floating glass pin */}
          <ul className="absolute inset-x-3 bottom-[15svh] top-[33svh] short-screen:bottom-[5svh] flex flex-wrap content-end justify-center gap-1 sm:gap-1.5 lg:inset-0 lg:block">
            {services.map((service, i) => (
              <li
                key={service.slug}
                data-tag
                style={pinStyle(i)}
                className={`lg:absolute lg:top-[var(--t)] ${i % 2 === 0 ? "lg:start-[var(--x)]" : "lg:end-[var(--x)]"}`}
              >
                <Link
                  href={serviceHref(lang, service.slug)}
                  data-tag-float
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-charcoal/55 px-2.5 py-1 text-[10.5px] sm:py-1.5 font-medium text-ivory transition-colors duration-300 hover:bg-bronze lg:gap-2 lg:px-3.5 lg:py-2 lg:text-[12.5px]"
                >
                  <span className="size-1 rounded-full bg-gold lg:size-1.5" aria-hidden="true" />
                  {service.short}
                </Link>
              </li>
            ))}
          </ul>

          <p
            data-caption
            className="absolute inset-x-0 bottom-[7svh] mx-auto max-w-md px-6 text-center text-[15px] leading-relaxed text-ivory/80 short-screen:hidden"
          >
            {firm.caption}
          </p>
        </div>

        {/* Centre badge */}
        <div
          data-badge
          className="absolute left-1/2 top-1/2 z-20 grid size-[150px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-ivory shadow-[0_30px_60px_-25px_rgb(30_30_30/0.45),inset_0_0_0_2px_var(--color-bronze),inset_0_0_0_8px_var(--color-ivory),inset_0_0_0_9px_rgb(140_98_30/0.35)] lg:size-[176px]"
        >
          <svg viewBox="0 0 120 120" className="absolute inset-0 size-full animate-[spin_30s_linear_infinite] text-bronze" aria-hidden="true">
            <defs>
              <path id="firm-ring" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
            </defs>
            <text className="fill-current text-[7.4px] font-semibold uppercase" direction="ltr" style={{ letterSpacing: "0.3em", direction: "ltr" }}>
              <textPath href="#firm-ring" textLength="272" lengthAdjust="spacing">
                {`${dict.brand.full}  •  ${dict.hero.badges[2].top} ${SITE.founded}  •  `}
              </textPath>
            </text>
          </svg>
          <LogoMark className="h-[58px] w-auto text-brand lg:h-[68px]" />
          <span className="sr-only">{firm.badgeAlt}</span>
        </div>
      </div>
    </section>
  );
}
