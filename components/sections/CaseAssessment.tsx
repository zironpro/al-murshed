"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Lock, Phone, RotateCcw } from "lucide-react";
import { gsap, ScrollTrigger, useGSAP, isRTL } from "@/lib/gsap";
import DisplayHeading from "@/components/ui/DisplayHeading";
import { Eyebrow } from "@/components/ui/primitives";
import { WhatsAppIcon } from "@/components/ui/icons";
import { SITE, whatsappLink } from "@/lib/site";
import { serviceHref } from "@/lib/routes";
import { servicePages } from "@/lib/services";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";

type Level = "planning" | "moderate" | "high" | "critical";
const LEVELS: Level[] = ["planning", "moderate", "high", "critical"];
/** Meter / label colours (large text + graphics only; all ≥ 3:1 on the panel). */
const LEVEL_COLOR: Record<Level, string> = {
  planning: "#6e6b66",
  moderate: "#a2742a",
  high: "#8c621e",
  critical: "#9b2c2c",
};
type Answers = { who?: "individual" | "business"; topic?: string; situation: string[]; timing?: string };
const STEPS = 4;

const btn =
  "inline-flex h-12 items-center justify-center gap-2.5 rounded-full px-6 text-[12px] font-semibold uppercase tracking-[0.14em] transition-[background-color,border-color,color,opacity] duration-300 disabled:cursor-not-allowed disabled:opacity-40 rtl:text-[13.5px]";
const btnSolid = `${btn} bg-bronze text-ivory hover:bg-bronze-hover`;
const btnGhost = `${btn} border border-charcoal/15 bg-white/50 text-charcoal hover:border-bronze hover:text-bronze`;

/** Selectable answer card (native radio/checkbox underneath for keyboard + screen readers). */
function OptionCard({
  type,
  name,
  label,
  hint,
  checked,
  onChange,
  onPointerIntent,
  onKeyIntent,
}: {
  type: "radio" | "checkbox";
  name: string;
  label: string;
  hint?: string;
  checked: boolean;
  onChange: () => void;
  onPointerIntent: () => void;
  onKeyIntent: () => void;
}) {
  return (
    <label
      onPointerDown={onPointerIntent}
      className="group relative flex cursor-pointer items-start gap-4 rounded-[20px] border border-charcoal/10 bg-white/70 p-4 text-charcoal transition-[background-color,border-color,box-shadow,color] duration-300 hover:border-bronze/50 has-[:checked]:border-bronze has-[:checked]:bg-bronze has-[:checked]:text-ivory has-[:checked]:shadow-[0_18px_40px_-22px_rgb(140_98_30/0.8)] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-bronze has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-ivory sm:p-5"
    >
      <input type={type} name={name} checked={checked} onChange={onChange} onKeyDown={onKeyIntent} className="sr-only" />
      <span
        aria-hidden="true"
        className={`mt-0.5 grid size-5 shrink-0 place-items-center border border-charcoal/25 transition-colors group-has-[:checked]:border-ivory group-has-[:checked]:bg-ivory ${type === "radio" ? "rounded-full" : "rounded-md"}`}
      >
        {type === "radio" ? (
          <span className="size-2 scale-0 rounded-full bg-bronze transition-transform group-has-[:checked]:scale-100" />
        ) : (
          <Check className="size-3.5 scale-0 text-bronze transition-transform group-has-[:checked]:scale-100" strokeWidth={3} />
        )}
      </span>
      <span className="min-w-0">
        <span className="block text-[15.5px] font-semibold leading-snug">{label}</span>
        {hint ? (
          <span className="mt-1 block text-[13.5px] leading-snug text-muted transition-colors group-has-[:checked]:text-ivory/80">{hint}</span>
        ) : null}
      </span>
    </label>
  );
}

/**
 * "Know your case": a 4-step, client-side assessment (who · matter · situation · key date)
 * that returns an urgency level, the matching service, a next step and a document
 * checklist, then pre-fills the consultation form. Nothing leaves the browser until booking.
 */
export default function CaseAssessment({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  const a = dict.assessment;
  const r = a.result;
  const root = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const focusRef = useRef<HTMLElement | null>(null);
  const pointerPick = useRef(false);
  const dir = useRef(1);
  const mounted = useRef(false);
  const advanceTimer = useRef(0);

  const [step, setStep] = useState(0); // 0–3 questions, 4 = result
  const [ans, setAns] = useState<Answers>({ situation: [] });

  // ---- derived result
  const topics = ans.who ? a.topic[ans.who] : [];
  const topic = topics.find((t) => t.id === ans.topic);
  const timing = a.timing.options.find((o) => o.id === ans.timing);
  const situations = a.situation.options.filter((o) => ans.situation.includes(o.id));
  const score = situations.reduce((n, o) => n + o.weight, 0) + (timing?.weight ?? 0);
  // Critical: police involvement, a key date within 48h under real pressure, or a very high score.
  const level: Level =
    ans.situation.includes("police") || score >= 9 || (ans.timing === "48h" && score >= 6)
      ? "critical"
      : score >= 5
        ? "high"
        : score >= 2
          ? "moderate"
          : "planning";
  const levelIdx = LEVELS.indexOf(level);
  const practiceTitle = servicePages(dict).find((p) => p.slug === topic?.practice)?.title;
  const whoLabel = a.who.options.find((o) => o.id === ans.who)?.label;

  const summary = [
    r.summaryTitle,
    `• ${r.labels.who}: ${whoLabel ?? ""}`,
    `• ${r.labels.topic}: ${topic?.label ?? ""}`,
    `• ${r.labels.situation}: ${situations.map((s) => s.label).join("; ")}`,
    `• ${r.labels.timing}: ${timing?.label ?? ""}`,
    `• ${r.labels.urgency}: ${r.levels[level].label}`,
  ].join("\n");

  const canContinue = [!!ans.who, !!ans.topic, ans.situation.length > 0, !!ans.timing][step] ?? false;

  const go = (n: number) => {
    window.clearTimeout(advanceTimer.current);
    dir.current = n > step ? 1 : -1;
    setStep(Math.max(0, Math.min(STEPS, n)));
  };
  /** Pointer picks on single-choice steps advance automatically; keyboard users use Continue. */
  const autoAdvance = (to: number) => {
    if (!pointerPick.current) return;
    pointerPick.current = false;
    window.clearTimeout(advanceTimer.current);
    advanceTimer.current = window.setTimeout(() => {
      dir.current = 1;
      setStep(to);
    }, 320);
  };

  const chooseWho = (who: Answers["who"]) => {
    setAns((s) => (s.who === who ? s : { ...s, who, topic: undefined }));
    autoAdvance(1);
  };
  const chooseTopic = (id: string) => {
    setAns((s) => ({ ...s, topic: id }));
    autoAdvance(2);
  };
  const toggleSituation = (id: string) =>
    setAns((s) => {
      const has = s.situation.includes(id);
      if (id === "planning") return { ...s, situation: has ? [] : ["planning"] };
      const next = has ? s.situation.filter((x) => x !== id) : [...s.situation.filter((x) => x !== "planning"), id];
      return { ...s, situation: next };
    });
  const chooseTiming = (id: string) => {
    setAns((s) => ({ ...s, timing: id }));
    autoAdvance(4);
  };
  const restart = () => {
    setAns({ situation: [] });
    go(0);
  };
  const book = () => {
    window.dispatchEvent(new CustomEvent("am:book", { detail: { service: topic?.practice, note: summary } }));
  };

  // ---- step transitions (+ focus the new question for screen readers / keyboard)
  useGSAP(
    () => {
      if (!mounted.current) {
        mounted.current = true;
        return;
      }
      focusRef.current?.focus({ preventScroll: true });
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const d = dir.current * (isRTL() ? -1 : 1);
      gsap.fromTo(panel.current, { autoAlpha: 0, x: 34 * d }, { autoAlpha: 1, x: 0, duration: 0.5, ease: "power3.out" });
      if (step === STEPS) {
        const q = gsap.utils.selector(root);
        gsap.fromTo(q("[data-meter-seg]"), { scaleX: 0 }, { scaleX: 1, duration: 0.55, stagger: 0.12, ease: "power2.out", delay: 0.2 });
        gsap.fromTo(q("[data-result-item]"), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.55, stagger: 0.07, delay: 0.15 });
      }
    },
    { dependencies: [step], scope: root },
  );

  // Panel height changes between steps; re-measure later pinned sections.
  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    let t = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(t);
      t = window.setTimeout(() => ScrollTrigger.refresh(), 200);
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      window.clearTimeout(t);
      window.clearTimeout(advanceTimer.current);
    };
  }, []);

  const markPointer = () => {
    pointerPick.current = true;
  };
  const markKey = () => {
    pointerPick.current = false;
  };

  const question = [a.who.q, a.topic.q, a.situation.q, a.timing.q][step];

  return (
    <section id="assessment" ref={root} aria-labelledby="assessment-title" className="relative overflow-x-clip px-5 py-28 sm:px-8 lg:px-12 lg:py-36">
      <div className="mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Intro */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <Eyebrow>{a.eyebrow}</Eyebrow>
            <DisplayHeading
              id="assessment-title"
              lines={a.title}
              className="mt-6 text-[clamp(2.4rem,5.4vw,5.4rem)] font-bold uppercase leading-[1] tracking-[-0.03em] rtl:leading-[1.3]"
            />
            <p data-reveal="fade" className="mt-6 max-w-md text-[17px] leading-relaxed text-muted">
              {a.intro}
            </p>
            <ul data-reveal="fade" className="mt-8 flex flex-wrap gap-2">
              {a.facts.map((f) => (
                <li key={f} className="rounded-full border border-charcoal/10 bg-white/55 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-charcoal/70 rtl:text-[13px]">
                  {f}
                </li>
              ))}
            </ul>
            <p data-reveal="fade" className="mt-8 flex items-center gap-2.5 text-[13.5px] text-muted">
              <Lock className="size-4 text-bronze" strokeWidth={1.7} aria-hidden />
              {a.privacy}
            </p>
          </div>
        </div>

        {/* Panel */}
        <div className="relative lg:col-span-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-10 -z-10 rounded-[60px] bg-[radial-gradient(60%_60%_at_70%_30%,rgb(140_98_30/0.12),transparent_70%)]"
          />
          <div className="rounded-[36px] border border-charcoal/[0.07] bg-white/60 p-5 shadow-[0_40px_80px_-50px_rgb(30_30_30/0.35),inset_0_1px_0_rgb(255_255_255/0.9)] backdrop-blur-sm sm:p-10 lg:min-h-[540px]">
            <div ref={panel} aria-live="polite">
              {step < STEPS ? (
                <>
                  {/* progress */}
                  <div className="mb-8 flex items-center justify-between gap-6">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-bronze rtl:text-[13px]">
                      {a.step} {step + 1} {a.of} {STEPS}
                    </p>
                    <div className="grid w-40 grid-cols-4 gap-1.5" aria-hidden="true">
                      {Array.from({ length: STEPS }, (_, i) => (
                        <span key={i} className={`h-1 rounded-full transition-colors duration-500 ${i <= step ? "bg-bronze" : "bg-charcoal/10"}`} />
                      ))}
                    </div>
                  </div>

                  <fieldset className="min-w-0">
                    <legend
                      ref={(el) => {
                        focusRef.current = el;
                      }}
                      tabIndex={-1}
                      className="float-left w-full text-[clamp(1.5rem,2.4vw,2.1rem)] font-semibold leading-tight tracking-[-0.01em] outline-none rtl:float-right"
                    >
                      {question}
                    </legend>
                    {step === 2 ? <p className="clear-both pt-2 text-[14px] text-muted">{a.selectAll}</p> : null}
                    <div className="clear-both grid gap-3 pt-7 sm:grid-cols-2">
                      {step === 0 &&
                        a.who.options.map((o) =>
                          <OptionCard key={o.id} type="radio" name="am-who" label={o.label} hint={o.hint} checked={ans.who === o.id} onChange={() => chooseWho(o.id as Answers["who"])} onPointerIntent={markPointer} onKeyIntent={markKey} />,
                        )}
                      {step === 1 &&
                        topics.map((o) =>
                          <OptionCard key={o.id} type="radio" name="am-topic" label={o.label} checked={ans.topic === o.id} onChange={() => chooseTopic(o.id)} onPointerIntent={markPointer} onKeyIntent={markKey} />,
                        )}
                      {step === 2 &&
                        a.situation.options.map((o) =>
                          <OptionCard key={o.id} type="checkbox" name="am-situation" label={o.label} checked={ans.situation.includes(o.id)} onChange={() => toggleSituation(o.id)} onPointerIntent={markPointer} onKeyIntent={markKey} />,
                        )}
                      {step === 3 &&
                        a.timing.options.map((o) =>
                          <OptionCard key={o.id} type="radio" name="am-timing" label={o.label} checked={ans.timing === o.id} onChange={() => chooseTiming(o.id)} onPointerIntent={markPointer} onKeyIntent={markKey} />,
                        )}
                    </div>
                  </fieldset>

                  <div className="mt-9 flex items-center justify-between gap-3">
                    <button type="button" onClick={() => go(step - 1)} disabled={step === 0} className={btnGhost}>
                      <ArrowLeft className="size-4 rtl:-scale-x-100" strokeWidth={1.8} aria-hidden />
                      {a.back}
                    </button>
                    <button type="button" onClick={() => go(step + 1)} disabled={!canContinue} className={btnSolid}>
                      {step === STEPS - 1 ? a.finish : a.next}
                      <ArrowRight className="size-4 rtl:-scale-x-100" strokeWidth={1.8} aria-hidden />
                    </button>
                  </div>
                </>
              ) : (
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <h3
                      ref={(el) => {
                        focusRef.current = el;
                      }}
                      tabIndex={-1}
                      className="text-[11px] font-semibold uppercase tracking-[0.22em] text-bronze outline-none rtl:text-[13px]"
                    >
                      {r.title}
                    </h3>
                    <button type="button" onClick={restart} className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-muted transition-colors hover:text-bronze rtl:text-[13px]">
                      <RotateCcw className="size-3.5" strokeWidth={2} aria-hidden />
                      {a.restart}
                    </button>
                  </div>

                  {/* urgency */}
                  <div data-result-item className="mt-6">
                    <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-muted rtl:text-[13px]">{r.urgency}</p>
                    <p className="mt-1 text-[clamp(2.2rem,4vw,3.4rem)] font-bold leading-none tracking-[-0.02em]" style={{ color: LEVEL_COLOR[level] }}>
                      {r.levels[level].label}
                    </p>
                    <div
                      role="meter"
                      aria-label={r.urgency}
                      aria-valuemin={1}
                      aria-valuemax={4}
                      aria-valuenow={levelIdx + 1}
                      aria-valuetext={r.levels[level].label}
                      className="mt-5 grid grid-cols-4 gap-1.5"
                    >
                      {LEVELS.map((l, i) => (
                        <span key={l} className="block h-2 overflow-hidden rounded-full bg-charcoal/10">
                          <span
                            data-meter-seg
                            className="block h-full origin-left rtl:origin-right"
                            style={{ background: i <= levelIdx ? LEVEL_COLOR[level] : "transparent" }}
                          />
                        </span>
                      ))}
                    </div>
                    <div className="mt-2 grid grid-cols-4 gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted rtl:text-[12px]" aria-hidden="true">
                      {LEVELS.map((l) => (
                        <span key={l} className={l === level ? "text-charcoal" : ""}>
                          {r.levels[l].label}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* next step */}
                  <div data-result-item className="mt-8 rounded-[24px] border border-charcoal/[0.08] bg-ivory/70 p-5 sm:p-6">
                    <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-bronze rtl:text-[13px]">{r.nextStep}</p>
                    <p className="mt-2 text-[16.5px] leading-relaxed text-charcoal">{r.levels[level].text}</p>
                    <div className="mt-5 flex flex-wrap gap-3">
                      {level === "critical" ? (
                        <a href={SITE.phoneHref} className={btnSolid}>
                          <Phone className="size-4" strokeWidth={1.8} aria-hidden />
                          {r.call} <span dir="ltr">{SITE.phoneDisplay}</span>
                        </a>
                      ) : (
                        <button type="button" onClick={book} className={btnSolid}>
                          {r.book}
                          <ArrowRight className="size-4 rtl:-scale-x-100" strokeWidth={1.8} aria-hidden />
                        </button>
                      )}
                      {level === "critical" ? (
                        <button type="button" onClick={book} className={btnGhost}>
                          {r.book}
                        </button>
                      ) : null}
                      <a href={whatsappLink(summary)} target="_blank" rel="noopener noreferrer" className={btnGhost}>
                        <WhatsAppIcon className="size-4" />
                        {r.whatsapp}
                      </a>
                    </div>
                  </div>

                  {/* matter + checklist */}
                  <div className="mt-8 grid gap-8 sm:grid-cols-2">
                    <div data-result-item>
                      <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-muted rtl:text-[13px]">{r.matter}</p>
                      <p className="mt-2 text-[18px] font-semibold leading-snug">{topic?.label}</p>
                      <p className="mt-2 text-[14.5px] text-muted">
                        {r.practice}:{" "}
                        <Link href={serviceHref(lang, topic?.practice ?? "")} className="font-semibold text-bronze underline decoration-bronze/30 underline-offset-4 hover:decoration-bronze">
                          {practiceTitle}
                        </Link>
                      </p>
                    </div>
                    <div data-result-item>
                      <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-muted rtl:text-[13px]">{r.prepare}</p>
                      <ul className="mt-3 space-y-2.5">
                        {[...(topic?.prepare ?? []), ...r.common].map((item) => (
                          <li key={item} className="flex gap-2.5 text-[14.5px] leading-snug">
                            <Check className="mt-0.5 size-4 shrink-0 text-bronze" strokeWidth={2.2} aria-hidden />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <p data-result-item className="mt-8 border-t border-charcoal/10 pt-5 text-[12.5px] leading-relaxed text-muted">
                    {r.disclaimer}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
