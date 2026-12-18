"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Building2, CalendarPlus, Check, ChevronDown, ChevronLeft, ChevronRight, LoaderCircle, Phone, Video, X } from "lucide-react";
import { LogoMark } from "@/components/ui/Logo";
import { getLenis } from "@/components/providers/SmoothScroll";
import { SITE } from "@/lib/site";
import { intlLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import ServiceOptions from "@/components/ui/ServiceOptions";
import { servicePages } from "@/lib/services";

type Ymd = { y: number; m: number; d: number }; // m is 0-based
const TZ = "Asia/Dubai";
const UTC_PLUS = 4; // Abu Dhabi has no daylight saving
const MONTHS_AHEAD = 3;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+()\d\s-]{7,20}$/;
const MODE_ICONS = { office: Building2, video: Video, phone: Phone } as const;

const pad = (n: number) => String(n).padStart(2, "0");
const key = ({ y, m, d }: Ymd) => y * 10000 + m * 100 + d;

function dubaiNow() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return { today: { y: get("year"), m: get("month") - 1, d: get("day") }, hour: get("hour") };
}

/** Bookable hours for a day (none at the weekend). Today only offers times at least 2 hours away. */
function hoursFor(day: Ymd, now: ReturnType<typeof dubaiNow>): number[] {
  const weekday = new Date(Date.UTC(day.y, day.m, day.d)).getUTCDay();
  const base: readonly number[] = weekday >= 1 && weekday <= 4 ? SITE.appointmentHours.monThu : weekday === 5 ? SITE.appointmentHours.fri : [];
  return key(day) === key(now.today) ? base.filter((h) => h >= now.hour + 2) : [...base];
}

const icsEscape = (t: string) => t.replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");

type Detail = { service?: string; note?: string };
type Errors = Partial<Record<"name" | "phone" | "email" | "terms", string>>;

/**
 * Book an Appointment: a slide-over drawer opened by any [data-book] element or an
 * "am:book" event. Dates and hours are a request only until a real calendar is connected;
 * the visitor is told the time will be confirmed.
 */
export default function BookingDrawer({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  const b = dict.booking;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [now, setNow] = useState<ReturnType<typeof dubaiNow> | null>(null);
  const [view, setView] = useState({ y: 2026, m: 0 });
  const [step, setStep] = useState(0);
  const [service, setService] = useState("");
  const [mode, setMode] = useState("");
  const [date, setDate] = useState<Ymd | null>(null);
  const [hour, setHour] = useState<number | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", email: "", note: "" });
  const [agreed, setAgreed] = useState(false); // Terms & Conditions
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");

  const open = useCallback((detail: Detail = {}) => {
    const current = dubaiNow();
    setNow(current);
    setView({ y: current.today.y, m: current.today.m });
    setStep(0);
    setService(detail.service ?? "");
    setMode("");
    setDate(null);
    setHour(null);
    setForm({ name: "", phone: "", email: "", note: detail.note ?? "" });
    setAgreed(false);
    setErrors({});
    setStatus("idle");
    setClosing(false);
    setIsOpen(true);
    dialogRef.current?.showModal();
    const lenis = getLenis();
    if (lenis) lenis.stop();
    else document.documentElement.style.overflow = "hidden";
  }, []);

  const close = useCallback(() => {
    setClosing(true);
    window.setTimeout(() => {
      dialogRef.current?.close();
      setClosing(false);
      setIsOpen(false);
      const lenis = getLenis();
      if (lenis) lenis.start();
      else document.documentElement.style.overflow = "";
    }, 240);
  }, []);

  // Any [data-book] element opens the drawer. Capture phase, so the smooth-scroll
  // anchor handler sees it as handled and the #contact fallback link doesn't scroll.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>("[data-book]");
      if (!el) return;
      e.preventDefault();
      open({ service: el.dataset.practice });
    };
    const onEvent = (e: Event) => open((e as CustomEvent<Detail>).detail);
    document.addEventListener("click", onClick, true);
    window.addEventListener("am:book", onEvent);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("am:book", onEvent);
    };
  }, [open]);

  // ---- labels
  const locale = intlLocale[lang];
  const services = servicePages(dict);
  const serviceTitle = service === "general" ? b.general : services.find((s) => s.slug === service)?.title;
  const modeLabel = b.modes.find((m) => m.id === mode)?.label;
  const dateText = date
    ? new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(Date.UTC(date.y, date.m, date.d))
    : undefined;
  const timeLabel = (h: number) => new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).format(Date.UTC(2000, 0, 1, h));
  const timeText = hour !== null ? timeLabel(hour) : undefined;

  // ---- calendar
  const monthTitle = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }).format(Date.UTC(view.y, view.m, 1));
  const weekdays = Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" }).format(Date.UTC(2024, 0, 1 + i)),
  );
  const offset = (new Date(Date.UTC(view.y, view.m, 1)).getUTCDay() + 6) % 7; // Monday-first
  const daysInMonth = new Date(Date.UTC(view.y, view.m + 1, 0)).getUTCDate();
  const monthIndex = (v: { y: number; m: number }) => v.y * 12 + v.m;
  const canPrev = now ? monthIndex(view) > monthIndex(now.today) : false;
  const canNext = now ? monthIndex(view) < monthIndex(now.today) + MONTHS_AHEAD : false;
  const shiftMonth = (delta: number) => {
    const t = monthIndex(view) + delta;
    setView({ y: Math.floor(t / 12), m: t % 12 });
  };
  const hours = date && now ? hoursFor(date, now) : [];

  const canContinue = step === 0 ? !!service && !!mode : step === 1 ? !!date && hour !== null : true;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (!form.name.trim()) next.name = b.required;
    if (!form.phone.trim()) next.phone = b.required;
    else if (!PHONE_RE.test(form.phone.trim())) next.phone = b.invalidPhone;
    if (!form.email.trim()) next.email = b.required;
    else if (!EMAIL_RE.test(form.email.trim())) next.email = b.invalidEmail;
    if (!agreed) next.terms = b.termsRequired;
    setErrors(next);
    if (Object.keys(next).length || !date || hour === null) return;
    setStatus("sending");
    try {
      const res = await fetch("/api/consultation", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          kind: "appointment",
          name: form.name,
          phone: form.phone,
          email: form.email,
          practice: service,
          message: form.note,
          date: `${date.y}-${pad(date.m + 1)}-${pad(date.d)}`,
          time: `${pad(hour)}:00`,
          mode,
          termsAccepted: agreed,
          locale: lang,
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("done");
    } catch {
      setStatus("error");
    }
  };

  const downloadIcs = () => {
    if (!date || hour === null) return;
    const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const start = new Date(Date.UTC(date.y, date.m, date.d, hour - UTC_PLUS));
    const end = new Date(start.getTime() + 60 * 60 * 1000);
    const location = mode === "office" ? `${SITE.address.street}, ${SITE.address.city}` : (modeLabel ?? "");
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Al Murshed Legal Consultancy//Appointment//EN",
      "BEGIN:VEVENT",
      `UID:${start.getTime()}@almurshed-appointment`,
      `DTSTAMP:${stamp(new Date())}`,
      `DTSTART:${stamp(start)}`,
      `DTEND:${stamp(end)}`,
      `SUMMARY:${icsEscape(b.calendarTitle)}`,
      `DESCRIPTION:${icsEscape(`${serviceTitle ?? ""} (${modeLabel ?? ""})`)}`,
      `LOCATION:${icsEscape(location)}`,
      "STATUS:TENTATIVE",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "al-murshed-appointment.ics";
    a.click();
    URL.revokeObjectURL(url);
  };

  const summary = [
    { label: b.summary.service, value: serviceTitle },
    { label: b.summary.mode, value: modeLabel },
    { label: b.summary.date, value: dateText },
    { label: b.summary.time, value: timeText },
  ];

  const input =
    "mt-1.5 w-full rounded-2xl border border-charcoal/12 bg-white/70 px-4 py-3.5 text-[16px] text-charcoal outline-none transition-colors focus:border-bronze aria-[invalid=true]:border-red-700/60";
  const label = "block text-[13px] font-semibold text-charcoal";
  const btn = "inline-flex h-12 items-center justify-center gap-2.5 rounded-full px-6 text-[12px] font-semibold uppercase tracking-[0.14em] transition-[background-color,border-color,color,opacity] duration-300 disabled:cursor-not-allowed disabled:opacity-40 rtl:text-[13.5px]";
  const solid = `${btn} bg-bronze text-ivory hover:bg-bronze-hover`;
  const ghost = `${btn} border border-charcoal/15 bg-white/50 text-charcoal hover:border-bronze hover:text-bronze`;
  const field = (name: "name" | "phone" | "email", type: string, autoComplete: string, text: string, ltr = false) => (
    <div>
      <label htmlFor={`bk-${name}`} className={label}>
        {text}
      </label>
      <input
        id={`bk-${name}`}
        type={type}
        autoComplete={autoComplete}
        dir={ltr ? "ltr" : undefined}
        value={form[name]}
        onChange={(e) => {
          setForm((f) => ({ ...f, [name]: e.target.value }));
          setErrors((er) => ({ ...er, [name]: undefined }));
        }}
        aria-invalid={errors[name] ? true : undefined}
        aria-describedby={errors[name] ? `bk-${name}-err` : undefined}
        className={`${input} ${ltr ? "rtl:text-right" : ""}`}
      />
      {errors[name] ? (
        <p id={`bk-${name}-err`} className="mt-1.5 text-[12.5px] text-red-800">
          {errors[name]}
        </p>
      ) : null}
    </div>
  );

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="booking-title"
      data-closing={closing}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) close();
      }}
      className="booking m-0 ms-auto h-dvh max-h-none w-full max-w-[1020px] overflow-hidden bg-ivory p-0 text-charcoal"
    >
      {isOpen ? (
        <div className="flex h-full flex-col lg:grid lg:grid-cols-[320px_1fr]">
          {/* Live summary */}
          <aside className="relative hidden flex-col overflow-hidden bg-charcoal p-9 text-ivory lg:flex">
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -start-24 size-[420px] rounded-full bg-[radial-gradient(closest-side,rgb(140_98_30/0.45),transparent)]" />
            <LogoMark className="relative h-12 w-auto self-start text-gold" />
            <p className="relative mt-10 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">{b.summaryTitle}</p>
            <dl className="relative mt-6 space-y-5">
              {summary.map((row) => (
                <div key={row.label} className="border-b border-white/10 pb-4">
                  <dt className="text-[11.5px] text-ivory/50">{row.label}</dt>
                  <dd className={`mt-1 text-[16px] font-medium leading-snug ${row.value ? "text-ivory" : "text-ivory/35"}`}>{row.value ?? b.summary.empty}</dd>
                </div>
              ))}
            </dl>
            <p className="relative mt-auto pt-6 text-[12.5px] leading-relaxed text-ivory/55">{b.timezone}</p>
          </aside>

          <div className="flex min-h-0 flex-1 flex-col">
            <header className="flex items-center justify-between gap-4 px-6 pb-4 pt-6 sm:px-10 sm:pt-8">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-bronze">{b.eyebrow}</p>
                <h2 id="booking-title" className="mt-1.5 text-[clamp(1.5rem,3vw,2.1rem)] font-bold uppercase leading-none rtl:leading-[1.4] tracking-[-0.02em]">
                  {b.title}
                </h2>
              </div>
              <button type="button" onClick={close} aria-label={b.close} className="grid size-11 shrink-0 place-items-center rounded-full border border-charcoal/15 transition-colors hover:border-bronze hover:text-bronze">
                <X className="size-5" strokeWidth={1.6} />
              </button>
            </header>

            {status === "done" ? (
              <div role="status" className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-8 py-10 text-center">
                <span className="grid size-16 place-items-center rounded-full bg-bronze text-ivory">
                  <Check className="size-7" strokeWidth={1.8} aria-hidden />
                </span>
                <p className="mt-7 text-[28px] font-bold uppercase tracking-[-0.01em]">{b.doneTitle}</p>
                <p className="mt-3 max-w-sm text-[16px] leading-relaxed text-muted">{b.doneText}</p>
                <p className="mt-6 rounded-2xl bg-white/70 px-6 py-4 text-[15px] font-medium">
                  {dateText} · {timeText} · {modeLabel}
                </p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <button type="button" onClick={downloadIcs} className={solid}>
                    <CalendarPlus className="size-4" strokeWidth={1.8} aria-hidden />
                    {b.addCalendar}
                  </button>
                  <button type="button" onClick={close} className={ghost}>
                    {b.done}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={step === 2 ? submit : (e) => e.preventDefault()} noValidate className="flex min-h-0 flex-1 flex-col">
                {/* progress */}
                <div className="px-6 sm:px-10">
                  <div className="grid grid-cols-3 gap-2" aria-hidden="true">
                    {b.steps.map((s, i) => (
                      <div key={s}>
                        <span className={`block h-1 rounded-full transition-colors duration-500 ${i <= step ? "bg-bronze" : "bg-charcoal/10"}`} />
                        <span className={`mt-2 block text-[11.5px] font-semibold ${i === step ? "text-charcoal" : "text-muted"}`}>{s}</span>
                      </div>
                    ))}
                  </div>
                  <p className="sr-only">
                    {b.stepLabel} {step + 1} {b.of} 3: {b.steps[step]}
                  </p>
                </div>

                <div data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-7 sm:px-10">
                  {step === 0 ? (
                    <div className="space-y-8">
                      <div>
                        <label htmlFor="bk-service" className={label}>
                          {b.serviceLabel}
                        </label>
                        <div className="relative">
                          <select id="bk-service" value={service} onChange={(e) => setService(e.target.value)} className={`${input} cursor-pointer appearance-none pe-11`}>
                            <option value="" disabled>
                              {b.servicePlaceholder}
                            </option>
                            <option value="general">{b.general}</option>
                            <ServiceOptions dict={dict} />
                          </select>
                          <ChevronDown className="pointer-events-none absolute end-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
                        </div>
                      </div>
                      <fieldset>
                        <legend className={label}>{b.modeLabel}</legend>
                        <div className="mt-2 grid gap-3 sm:grid-cols-3">
                          {b.modes.map((m) => {
                            const Icon = MODE_ICONS[m.id as keyof typeof MODE_ICONS];
                            return (
                              <label
                                key={m.id}
                                className="group flex cursor-pointer flex-col rounded-[20px] border border-charcoal/10 bg-white/70 p-5 transition-[background-color,border-color,color] duration-300 hover:border-bronze/50 has-[:checked]:border-bronze has-[:checked]:bg-bronze has-[:checked]:text-ivory has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-bronze has-[:focus-visible]:ring-offset-2"
                              >
                                <input type="radio" name="bk-mode" value={m.id} checked={mode === m.id} onChange={() => setMode(m.id)} className="sr-only" />
                                <Icon className="size-5 text-bronze transition-colors group-has-[:checked]:text-ivory" strokeWidth={1.5} aria-hidden />
                                <span className="mt-5 text-[15.5px] font-semibold">{m.label}</span>
                                <span className="mt-1 text-[13px] text-muted transition-colors group-has-[:checked]:text-ivory">{m.hint}</span>
                              </label>
                            );
                          })}
                        </div>
                      </fieldset>
                    </div>
                  ) : null}

                  {step === 1 ? (
                    <div className="grid gap-8 md:grid-cols-[1fr_200px]">
                      <div>
                        <div className="flex items-center justify-between">
                          <p className={label}>{b.dateLabel}</p>
                          <div className="flex items-center gap-1">
                            <button type="button" disabled={!canPrev} onClick={() => shiftMonth(-1)} aria-label={b.prevMonth} className="grid size-9 place-items-center rounded-full border border-charcoal/12 transition-colors enabled:hover:border-bronze disabled:opacity-30">
                              <ChevronLeft className="size-4 rtl:-scale-x-100" aria-hidden />
                            </button>
                            <button type="button" disabled={!canNext} onClick={() => shiftMonth(1)} aria-label={b.nextMonth} className="grid size-9 place-items-center rounded-full border border-charcoal/12 transition-colors enabled:hover:border-bronze disabled:opacity-30">
                              <ChevronRight className="size-4 rtl:-scale-x-100" aria-hidden />
                            </button>
                          </div>
                        </div>
                        <p className="mt-2 text-[20px] font-semibold tracking-[-0.01em]" aria-live="polite">
                          {monthTitle}
                        </p>
                        <div className="mt-4 grid grid-cols-7 gap-1 text-center" aria-hidden="true">
                          {weekdays.map((w) => (
                            <span key={w} className="pb-1 text-[11.5px] font-semibold text-muted">
                              {w}
                            </span>
                          ))}
                        </div>
                        <div className="grid grid-cols-7 gap-1">
                          {Array.from({ length: offset }, (_, i) => (
                            <span key={`blank-${i}`} />
                          ))}
                          {Array.from({ length: daysInMonth }, (_, i) => {
                            const day = { y: view.y, m: view.m, d: i + 1 };
                            const past = now ? key(day) < key(now.today) : true;
                            const disabled = past || !now || hoursFor(day, now).length === 0;
                            const selected = date ? key(date) === key(day) : false;
                            const isToday = now ? key(now.today) === key(day) : false;
                            return (
                              <button
                                key={i}
                                type="button"
                                disabled={disabled}
                                aria-pressed={selected}
                                aria-label={new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(Date.UTC(day.y, day.m, day.d))}
                                onClick={() => {
                                  setDate(day);
                                  setHour(null);
                                }}
                                className={`aspect-square rounded-full text-[14.5px] font-medium transition-colors duration-200 ${
                                  selected
                                    ? "bg-bronze text-ivory"
                                    : disabled
                                      ? "cursor-not-allowed text-charcoal/25"
                                      : "text-charcoal hover:bg-bronze/12"
                                } ${isToday && !selected ? "shadow-[inset_0_0_0_1px_var(--color-bronze)]" : ""}`}
                              >
                                {i + 1}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <div>
                        <p className={label}>{b.timeLabel}</p>
                        {date ? (
                          <div className="mt-3 grid grid-cols-3 gap-2 md:grid-cols-1">
                            {hours.map((h) => (
                              <button
                                key={h}
                                type="button"
                                aria-pressed={hour === h}
                                onClick={() => setHour(h)}
                                className={`h-11 rounded-full border text-[14px] font-medium transition-colors duration-200 ${
                                  hour === h ? "border-bronze bg-bronze text-ivory" : "border-charcoal/12 bg-white/70 hover:border-bronze"
                                }`}
                              >
                                {timeLabel(h)}
                              </button>
                            ))}
                          </div>
                        ) : (
                          <p className="mt-3 text-[14px] leading-relaxed text-muted">{b.pickDayFirst}</p>
                        )}
                      </div>
                      <p className="text-[12.5px] text-muted lg:hidden">{b.timezone}</p>
                    </div>
                  ) : null}

                  {step === 2 ? (
                    <div className="space-y-5">
                      <p className="rounded-2xl bg-white/70 px-4 py-3 text-[14px] font-medium lg:hidden">
                        {serviceTitle} · {dateText} · {timeText}
                      </p>
                      {field("name", "text", "name", b.name)}
                      <div className="grid gap-5 sm:grid-cols-2">
                        {field("phone", "tel", "tel", b.phone, true)}
                        {field("email", "email", "email", b.email, true)}
                      </div>
                      <div>
                        <label htmlFor="bk-note" className={label}>
                          {b.note}
                        </label>
                        <textarea id="bk-note" rows={4} value={form.note} onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))} className={`${input} resize-none`} />
                      </div>
                      <div>
                        <label className="flex cursor-pointer items-start gap-3 text-[14px] leading-snug text-charcoal">
                          <input
                            type="checkbox"
                            checked={agreed}
                            onChange={(e) => {
                              setAgreed(e.target.checked);
                              setErrors((er) => ({ ...er, terms: undefined }));
                            }}
                            aria-invalid={errors.terms ? true : undefined}
                            aria-describedby={errors.terms ? "bk-terms-err" : undefined}
                            className="mt-0.5 size-[18px] shrink-0 cursor-pointer accent-bronze"
                          />
                          <span>{b.terms}</span>
                        </label>
                        {errors.terms ? (
                          <p id="bk-terms-err" className="mt-1.5 ps-[30px] text-[12.5px] text-red-800">
                            {errors.terms}
                          </p>
                        ) : null}
                        <p className="mt-3 text-[12.5px] leading-relaxed text-muted">{b.consent}</p>
                      </div>
                      {status === "error" ? (
                        <p role="alert" className="text-[13.5px] text-red-800">
                          {b.error}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </div>

                <footer className="flex items-center justify-between gap-3 border-t border-charcoal/10 px-6 py-4 sm:px-10">
                  <button type="button" disabled={step === 0} onClick={() => setStep((s) => s - 1)} className={ghost}>
                    <ArrowLeft className="size-4 rtl:-scale-x-100" strokeWidth={1.8} aria-hidden />
                    {b.back}
                  </button>
                  {step < 2 ? (
                    <button key="next" type="button" disabled={!canContinue} onClick={() => setStep((s) => s + 1)} className={solid}>
                      {b.next}
                      <ArrowRight className="size-4 rtl:-scale-x-100" strokeWidth={1.8} aria-hidden />
                    </button>
                  ) : (
                    <button key="submit" type="submit" disabled={status === "sending"} className={solid}>
                      {status === "sending" ? b.sending : b.submit}
                      {status === "sending" ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : <Check className="size-4" strokeWidth={2} aria-hidden />}
                    </button>
                  )}
                </footer>
              </form>
            )}
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
