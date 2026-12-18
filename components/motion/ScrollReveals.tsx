"use client";

import { gsap, ScrollTrigger, useGSAP, MQ, isRTL } from "@/lib/gsap";

/**
 * Declarative scroll reveals for server-rendered sections.
 *  - data-reveal="words"   → child [data-word] slide up out of a mask
 *  - data-reveal="fade"    → element fades up (optional data-delay)
 *  - data-reveal="stagger" → child [data-reveal-item] stagger in as they enter
 *
 * Mount once, AFTER all pinned sections, so trigger positions account for pin spacing.
 */
export default function ScrollReveals() {
  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add(MQ.motion, () => {
      gsap.utils.toArray<HTMLElement>('[data-reveal="words"]').forEach((el) => {
        const words = el.querySelectorAll("[data-word]");
        gsap.fromTo(
          words,
          // Arabic headings have a deeper mask (see DisplayHeading), so the words start further down.
          { yPercent: isRTL() ? 160 : 115 },
          {
            yPercent: 0,
            duration: 1.15,
            stagger: 0.075,
            ease: "power4.out",
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          },
        );
      });

      gsap.utils.toArray<HTMLElement>('[data-reveal="fade"]').forEach((el) => {
        gsap.fromTo(
          el,
          { autoAlpha: 0, y: 36 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 1.1,
            delay: Number(el.dataset.delay || 0),
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
          },
        );
      });

      gsap.utils.toArray<HTMLElement>('[data-reveal="stagger"]').forEach((group) => {
        const items = gsap.utils.toArray<HTMLElement>(group.querySelectorAll("[data-reveal-item]"));
        if (!items.length) return;
        gsap.set(items, { autoAlpha: 0, y: 48 });
        ScrollTrigger.batch(items, {
          start: "top 92%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              autoAlpha: 1,
              y: 0,
              duration: 1,
              stagger: 0.09,
              ease: "power3.out",
              overwrite: true,
              clearProps: "transform",
            }),
        });
      });
    });
  });

  return null;
}
