"use client";

import { useRef } from "react";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { gsap, useGSAP, MQ, isRTL } from "@/lib/gsap";
import DisplayHeading from "@/components/ui/DisplayHeading";
import { Eyebrow } from "@/components/ui/primitives";
import { IMAGES } from "@/lib/site";
import type { Dictionary } from "@/i18n/dictionaries/en";

/** Section 6: pinned horizontal scroll on desktop, stacked cards on mobile. */
export default function WhyUs({ dict }: { dict: Dictionary }) {
  const root = useRef<HTMLElement>(null);
  const { why } = dict;

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const track = q("[data-track]")[0] as HTMLElement;
      const mm = gsap.matchMedia();

      mm.add(MQ.desktop, () => {
        const dir = isRTL() ? 1 : -1;
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.35,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
        tl.to(track, { x: () => dir * distance(), duration: 1 }, 0).fromTo(
          q("[data-progress]"),
          { scaleX: 0 },
          { scaleX: 1, duration: 1 },
          0,
        );

        // Outline numbers drift against the scroll, and each photo pans inside its card, for depth.
        q("[data-why-card]").forEach((card) => {
          gsap.fromTo(
            card.querySelector("[data-why-img]"),
            { xPercent: dir * 7 },
            {
              xPercent: -dir * 7,
              ease: "none",
              scrollTrigger: {
                trigger: card,
                containerAnimation: tl,
                start: dir < 0 ? "left right" : "right left",
                end: dir < 0 ? "right left" : "left right",
                scrub: true,
              },
            },
          );
          gsap.fromTo(
            card.querySelector("[data-why-num]"),
            { xPercent: -dir * 35 },
            {
              xPercent: 0,
              ease: "none",
              scrollTrigger: {
                trigger: card,
                containerAnimation: tl,
                start: dir < 0 ? "left right" : "right left",
                end: dir < 0 ? "left 35%" : "right 65%",
                scrub: true,
              },
            },
          );
        });
      });

      mm.add(MQ.mobile, () => {
        q("[data-why-card]").forEach((card) => {
          gsap.fromTo(
            card,
            { autoAlpha: 0, y: 50 },
            { autoAlpha: 1, y: 0, duration: 1, scrollTrigger: { trigger: card, start: "top 88%", once: true } },
          );
        });
      });
    },
    { scope: root },
  );

  return (
    <section id="why-us" ref={root} aria-labelledby="why-title" className="relative overflow-hidden">
      <div
        data-track
        className="flex flex-col gap-5 px-5 py-28 sm:px-8 lg:px-12 lg:motion-safe:h-[100svh] lg:motion-safe:w-max lg:motion-safe:flex-row lg:motion-safe:items-center lg:motion-safe:gap-7 lg:motion-safe:py-0"
      >
        <div className="max-w-xl lg:motion-safe:w-[38vw] lg:motion-safe:max-w-none lg:motion-safe:shrink-0 lg:motion-safe:pe-[5vw]">
          <Eyebrow>{why.eyebrow}</Eyebrow>
          <DisplayHeading
            id="why-title"
            lines={why.title}
            className="mt-6 text-[clamp(2.4rem,5.4vw,5.4rem)] font-bold uppercase leading-[1] tracking-[-0.03em] rtl:leading-[1.3]"
          />
          <p className="mt-6 max-w-md text-[17px] leading-relaxed text-muted">{why.intro}</p>
          <p className="mt-10 hidden items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-bronze lg:motion-safe:flex">
            {why.drag}
            <ArrowRight className="size-4 rtl:-scale-x-100" strokeWidth={1.6} aria-hidden />
          </p>
        </div>

        {why.items.map((item, i) => (
          <article
            key={item.title}
            data-why-card
            className="group relative isolate flex min-h-[460px] flex-col justify-between overflow-hidden rounded-[36px] bg-charcoal p-8 text-ivory sm:p-10 lg:p-12 lg:motion-safe:h-[66svh] lg:motion-safe:min-h-0 lg:motion-safe:w-[min(34vw,540px)] lg:motion-safe:shrink-0"
          >
            {/* photo (decorative; pans on desktop scroll) under a gradient that keeps the text readable */}
            <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
              <div data-why-img className="absolute inset-y-0 -inset-x-[9%]">
                <Image
                  src={IMAGES.why[i]}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 600px, 100vw"
                  className="object-cover transition-[scale] duration-[1400ms] ease-lux group-hover:scale-[1.05]"
                />
              </div>
              <div className="absolute inset-0 bg-[linear-gradient(to_top,rgb(30_30_30/0.96)_0%,rgb(30_30_30/0.72)_38%,rgb(30_30_30/0.18)_72%,rgb(30_30_30/0.35)_100%)]" />
            </div>
            <span
              data-why-num
              aria-hidden="true"
              className="block text-[clamp(6.5rem,11vw,11.5rem)] font-extrabold leading-[0.85] tracking-[-0.05em] text-transparent [-webkit-text-stroke:1.5px_rgb(204_162_95)]"
            >
              0{i + 1}
            </span>
            <div>
              <span className="mb-6 block h-px w-14 bg-gold/70" aria-hidden="true" />
              <h3 className="text-[clamp(1.4rem,2vw,1.9rem)] font-semibold uppercase leading-[1.15] tracking-[-0.01em]">
                {item.title}
              </h3>
              <p className="mt-4 max-w-sm text-[15.5px] leading-relaxed text-ivory/80">{item.text}</p>
            </div>
          </article>
        ))}
        <div aria-hidden="true" className="hidden lg:motion-safe:block lg:motion-safe:w-[6vw] lg:motion-safe:shrink-0" />
      </div>

      <div aria-hidden="true" className="absolute inset-x-12 bottom-10 hidden h-px bg-charcoal/10 lg:motion-safe:block">
        <span data-progress className="block h-full origin-left bg-bronze rtl:origin-right" />
      </div>
    </section>
  );
}
