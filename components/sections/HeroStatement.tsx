"use client";

import { useEffect, useRef } from "react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { FrameSequence } from "@/lib/frame-sequence";
import statueFrames from "@/lib/statue-frames.json";
import DisplayHeading from "@/components/ui/DisplayHeading";
import Seal from "@/components/ui/Seal";
import { LogoMark, LogoWord } from "@/components/ui/Logo";
import { PillLink } from "@/components/ui/primitives";
import Magnetic from "@/components/motion/Magnetic";
import FlyPast from "@/components/motion/FlyPast";
import { IMAGES } from "@/lib/site";
import type { Dictionary } from "@/i18n/dictionaries/en";

/**
 * Sections 2 + 3: Hero and the pinned statue statement.
 *  Load:   headline words stagger up → statue rises (power3.out, 1.4s) → badges.
 *  Scroll (desktop): pinned; hero copy lifts away, statue turns, moves up + scales,
 *          the logo's Arabic calligraphy (المرشد) is revealed right-to-left behind it.
 *  Desktop hover: Lady Justice turns gently toward the cursor.
 *  Mobile: no pin; the calligraphy wipes in after the statue rises.
 *  Statue: the client's turntable render plays as a scroll-scrubbed image
 *          sequence on a <canvas> (see lib/frame-sequence.ts); the first frame
 *          is a next/image still so it paints instantly and for reduced motion.
 */
/** Resting angle of the statue (0 = front, 1 = profile); the still image matches it. */
const BASE = statueFrames.base;

export default function HeroStatement({ dict }: { dict: Dictionary }) {
  const root = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const seqRef = useRef<FrameSequence | null>(null);
  // Pose = resting angle + a little cursor-follow (fades out as you scroll) + the scroll-driven turn.
  const pose = useRef({ scroll: 0, hover: 0 });

  // Lady Justice is drawn on a <canvas>: the resting-pose frame loads immediately,
  // the rest of the turn streams in on first interaction. (Canvas is not an LCP
  // candidate, so the headline stays the LCP and the statue never delays it.)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

    const large = window.matchMedia("(min-width: 768px)").matches;
    const set = large ? statueFrames.lg : statueFrames.sm;
    const seq = new FrameSequence(canvas, { base: `/frames/${large ? "lg" : "sm"}`, ...set });
    seq.onFirstFrame = () => canvas.setAttribute("data-ready", "true");
    seq.setProgress(BASE);
    seq.loadOne(BASE);
    seqRef.current = seq;
    if (reduce || saveData) {
      return () => {
        seq.destroy();
        seqRef.current = null;
      };
    }

    // The still image already shows frame 0, so frames are only needed once the
    // visitor starts to move. Fetch on first intent, or after a few idle seconds.
    const intents = ["wheel", "touchstart", "pointermove", "keydown", "scroll"] as const;
    let started = false;
    let timer = 0;
    const begin = () => {
      if (started) return;
      started = true;
      intents.forEach((t) => window.removeEventListener(t, begin));
      window.clearTimeout(timer);
      seq.load();
    };
    const arm = () => {
      intents.forEach((t) => window.addEventListener(t, begin, { passive: true, once: true }));
      timer = window.setTimeout(begin, 3500);
    };
    if (document.readyState === "complete") arm();
    else window.addEventListener("load", arm, { once: true });

    return () => {
      window.removeEventListener("load", arm);
      intents.forEach((t) => window.removeEventListener(t, begin));
      window.clearTimeout(timer);
      seq.destroy();
      seqRef.current = null;
    };
  }, []);

  const scrubTurn = () => {
    const { scroll, hover } = pose.current;
    seqRef.current?.setProgress(BASE + hover * (1 - scroll) + (1 - BASE) * scroll);
  };

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      // ---------- Load timeline ----------
      // Headline, sub-line and the statue's rise are CSS-animated (see globals.css)
      // so the LCP never waits for JS; GSAP brings in the seals + meta afterwards.
      mm.add(MQ.motion, () => {
        const skipIntro = document.documentElement.classList.contains("skip-intro");
        const fcp = performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? performance.now();
        const startMs = fcp + (skipIntro ? 900 : 1750);
        const delay = Math.max(0.05, (startMs - performance.now()) / 1000);

        gsap.set(q('[data-hero-fade="badge"]'), { scale: 0.82 });
        gsap
          .timeline({ delay })
          .to(q('[data-hero-fade="meta"]'), { opacity: 1, duration: 0.9 })
          .to(
            q('[data-hero-fade="badge"]'),
            { opacity: 1, scale: 1, duration: 0.9, stagger: 0.12, ease: "back.out(1.5)" },
            "<",
          );
      });

      // ---------- Desktop: pinned statue statement ----------
      mm.add(MQ.desktop, () => {
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: q("[data-stage]")[0],
              start: "top top",
              end: "+=130%",
              pin: true,
              scrub: 0.35,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          })
          .to(q("[data-hero-content]"), { yPercent: -28, autoAlpha: 0, duration: 0.28, ease: "power1.in" }, 0)
          .to(q("[data-hero-side]"), { autoAlpha: 0, y: -24, duration: 0.18 }, 0)
          .to(
            q("[data-statue-wrap]"),
            { y: () => -window.innerHeight * 0.14, scale: 1.3, transformOrigin: "50% 60%", duration: 0.55, ease: "power2.inOut" },
            0,
          )
          .fromTo(
            q("[data-callig]"),
            { autoAlpha: 0, clipPath: "inset(0% 0% 0% 100%)", y: 40 },
            { autoAlpha: 1, clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 0.6, ease: "power1.inOut" },
            0.08,
          )
          .fromTo(
            pose.current,
            { scroll: 0 },
            { scroll: 1, duration: 0.9, ease: "power1.inOut", onUpdate: scrubTurn },
            0,
          )
          .to({}, { duration: 0.1 });
      });

      // ---------- Desktop: statue turns toward the cursor ----------
      mm.add(MQ.desktop, () => {
        const hoverTo = gsap.quickTo(pose.current, "hover", { duration: 1.4, ease: "power3", onUpdate: scrubTurn });
        const onMove = (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return;
          const nx = e.clientX / window.innerWidth; // 0 (left) … 1 (right)
          hoverTo((nx - 0.5) * 2 * BASE);
        };
        window.addEventListener("pointermove", onMove, { passive: true });
        return () => window.removeEventListener("pointermove", onMove);
      });

      // ---------- Tablet / mobile: lighter, no pin ----------
      mm.add(MQ.mobile, () => {
        gsap.fromTo(
          q("[data-callig]"),
          { autoAlpha: 0, clipPath: "inset(0% 0% 0% 100%)" },
          { autoAlpha: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "power2.inOut", delay: 2.4 },
        );
        gsap.to(q("[data-statue-wrap]"), {
          yPercent: -10,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "+=100%", scrub: true },
        });
        gsap.fromTo(
          pose.current,
          { scroll: 0 },
          {
            scroll: 1,
            ease: "none",
            onUpdate: scrubTurn,
            scrollTrigger: { trigger: root.current, start: "top top", end: "+=75%", scrub: 0.3 },
          },
        );
      });
    },
    { scope: root },
  );

  return (
    <section id="home" ref={root} aria-label={dict.brand.full} className="relative">
      <div data-stage className="relative overflow-hidden">
        {/* ---------- Hero viewport ---------- */}
        <div className="relative flex h-[100svh] min-h-[620px] flex-col">
          {/* soft spotlight behind the statue */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-[-20%] mx-auto h-[85vh] max-w-[1100px] rounded-full bg-[radial-gradient(closest-side,rgb(255_255_255/0.85),rgb(255_255_255/0)_70%)]"
          />

          {/* The logo's Arabic calligraphy behind the statue: on scroll (desktop), after load (mobile) */}
          <div
            aria-hidden="true"
            data-callig
            className="pointer-events-none absolute inset-x-0 top-[48%] flex select-none justify-center lg:top-[13%]"
          >
            {/* dir="rtl": the tagline sits under the start (right-hand end) of المرشد, clear of the statue */}
            <div dir="rtl" className="flex w-[94vw] max-w-[640px] flex-col lg:w-[min(66vw,1040px)] lg:max-w-none">
              <LogoWord lang="ar" outline className="w-full text-bronze opacity-60" />
              <span
                lang="ar"
                className="ms-[2%] mt-[0.55em] flex items-center gap-2.5 self-start whitespace-nowrap font-arabic text-[3.8vw] font-semibold leading-[1.4] text-bronze sm:text-[1.3rem] lg:text-[min(1.75vw,1.65rem)]"
              >
                للاستشارات القانونية
                <span className="h-px w-[2.4em] bg-bronze/45" />
              </span>
            </div>
          </div>

          {/* Jet formation with UAE-flag smoke, behind the headline and the statue */}
          <FlyPast />

          {/* Headline block */}
          <div
            data-hero-content
            className="relative z-20 flex shrink-0 flex-col items-center px-5 pt-[max(6.5rem,12svh)] text-center"
          >
            <p
              data-hero-fade="copy"
              style={{ "--i": -3 } as React.CSSProperties}
              className="mb-5 flex max-w-[22rem] items-center justify-center gap-3 text-balance text-[10px] font-semibold uppercase tracking-[0.24em] text-bronze sm:max-w-none sm:text-[11px] sm:tracking-[0.28em] rtl:text-[13px]"
            >
              <span aria-hidden="true" className="hidden h-px w-12 bg-bronze/50 sm:block" />
              <LogoMark className="hidden h-5 w-auto shrink-0 text-brand sm:block" />
              {dict.hero.eyebrow}
              <span aria-hidden="true" className="hidden h-px w-12 bg-bronze/50 sm:block" />
            </p>
            <DisplayHeading
              as="h1"
              reveal="hero"
              lines={dict.hero.headline}
              className="text-[clamp(2.05rem,min(5.9vw,9.5svh),6.4rem)] font-bold uppercase leading-[1.02] tracking-[-0.03em] text-charcoal rtl:text-[clamp(2.6rem,min(6.2vw,10svh),6.6rem)] rtl:leading-[1.3]"
            />
            <p data-hero-fade="copy" className="mt-4 max-w-[40rem] text-balance text-[12.5px] leading-relaxed text-muted sm:text-[15px] rtl:text-[14px] rtl:sm:text-[16px]">
              {dict.hero.sub}
            </p>
            <div
              data-hero-fade="copy"
              style={{ "--i": 1 } as React.CSSProperties}
              className="mt-7 flex flex-wrap items-center justify-center gap-3"
            >
              <Magnetic>
                <PillLink href="#contact" data-book size="lg">
                  {dict.hero.cta}
                </PillLink>
              </Magnetic>
              {/* Near-solid fill: the statue's raised hand passes behind this button */}
              <span className="hidden sm:block">
                <Magnetic strength={0.25}>
                  <PillLink href="#assessment" variant="ghost" size="md" arrow={false} className="h-14 bg-ivory/90! backdrop-blur-sm">
                    {dict.hero.assess}
                  </PillLink>
                </Magnetic>
              </span>
            </div>
          </div>

          {/* Lady Justice: fills the space beneath the CTA, anchored to the bottom */}
          <div
            data-statue-wrap
            className="pointer-events-none relative z-10 -mt-[5svh] flex min-h-0 flex-1 items-end justify-center"
          >
            <div
              data-hero-statue
              style={{ aspectRatio: `${statueFrames.crop.width} / ${statueFrames.crop.height}` }}
              className="relative h-full max-h-[82svh] [mask-image:linear-gradient(to_bottom,black_88%,transparent)]"
            >
              {/* soft floor shadow */}
              <span
                aria-hidden="true"
                className="absolute inset-x-[8%] bottom-[1%] h-[5%] rounded-[50%] bg-[radial-gradient(closest-side,rgb(40_26_14/0.35),transparent)] blur-md"
              />
              <canvas
                ref={canvasRef}
                role="img"
                aria-label={dict.hero.statueAlt}
                className="absolute inset-0 z-10 size-full opacity-0 transition-opacity duration-500 data-[ready=true]:opacity-100"
              />
              <noscript>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={IMAGES.statue.src} alt={dict.hero.statueAlt} className="absolute inset-0 size-full object-contain object-bottom" />
              </noscript>
            </div>
          </div>

          {/* Bottom-left meta + scroll cue */}
          <div data-hero-side className="absolute bottom-8 start-6 z-20 hidden md:block lg:start-12">
            <div data-hero-fade="meta" className="flex items-center gap-4">
              <span aria-hidden="true" className="relative h-14 w-px overflow-hidden bg-bronze/20">
                <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollcue_2.2s_ease-in-out_infinite] bg-bronze" />
              </span>
              <p className="max-w-[17rem] text-[10.5px] font-semibold uppercase leading-[2] tracking-[0.2em] text-charcoal/70 rtl:text-[13px]">
                {dict.hero.meta.join(" · ")}
              </p>
            </div>
          </div>

          {/* Right: certification seals (link to the Credentials section) */}
          <ul
            data-hero-side
            className="absolute end-6 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-4 md:flex lg:end-12"
          >
            {dict.hero.badges.map((b, i) => (
              <li key={i} data-hero-fade="badge">
                {b.href ? (
                  <a href={b.href} className="block rounded-full transition-transform duration-500 ease-lux hover:scale-105">
                    <Seal id={`hero-${i}`} top={b.top} bottom={b.bottom} center={b.center} label={b.label} className="size-[78px] lg:size-[96px]" />
                  </a>
                ) : (
                  <Seal id={`hero-${i}`} top={b.top} bottom={b.bottom} center={b.center} label={b.label} className="size-[78px] lg:size-[96px]" />
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
