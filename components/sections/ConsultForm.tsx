"use client";

import { useId, useState, type FormEvent } from "react";
import { ArrowRight, Check, ChevronDown, LoaderCircle } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries/en";
import ServiceOptions from "@/components/ui/ServiceOptions";
import Magnetic from "@/components/motion/Magnetic";

type Status = "idle" | "sending" | "success" | "error";
type Field = "name" | "phone" | "email" | "practice" | "message" | "terms";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+()\d\s-]{7,20}$/;

export default function ConsultForm({ dict }: { dict: Dictionary }) {
  const f = dict.consult.form;
  const uid = useId();
  const [status, setStatus] = useState<Status>("idle");
  const [practice, setPractice] = useState("");
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});

  const validate = (data: Record<Field, string>) => {
    const next: Partial<Record<Field, string>> = {};
    if (!data.name.trim()) next.name = f.required;
    if (!data.phone.trim()) next.phone = f.required;
    else if (!PHONE_RE.test(data.phone.trim())) next.phone = f.invalidPhone;
    if (!data.email.trim()) next.email = f.required;
    else if (!EMAIL_RE.test(data.email.trim())) next.email = f.invalidEmail;
    if (!data.practice) next.practice = f.required;
    if (!data.terms) next.terms = f.termsRequired;
    return next;
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries()) as Record<Field, string>;
    const nextErrors = validate(data);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      form.querySelector<HTMLElement>(`[name="${Object.keys(nextErrors)[0]}"]`)?.focus();
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/consultation", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...data, termsAccepted: data.terms === "yes", locale: document.documentElement.lang }),
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      setPractice("");
      setStatus("success");
    } catch {
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div
        role="status"
        className="flex min-h-[520px] flex-col items-center justify-center rounded-[32px] border border-white/10 bg-white/[0.04] p-10 text-center"
      >
        <span className="grid size-16 place-items-center rounded-full bg-bronze text-ivory">
          <Check className="size-7" strokeWidth={1.8} aria-hidden />
        </span>
        <p className="mt-8 text-3xl font-semibold uppercase tracking-tight">{f.successTitle}</p>
        <p className="mt-4 max-w-sm text-ivory/70">{f.successText}</p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-10 rounded-full border border-white/20 px-6 py-3 text-[12px] font-semibold uppercase tracking-[0.16em] transition-colors hover:border-gold hover:text-gold"
        >
          {f.again}
        </button>
      </div>
    );
  }

  const inputCls =
    "peer block w-full border-0 border-b border-white/15 bg-transparent px-0 pb-3 pt-7 text-[16.5px] text-ivory placeholder-transparent transition-colors duration-300 focus:border-gold focus:outline-none aria-[invalid=true]:border-red-300/70";
  const labelCls =
    "pointer-events-none absolute start-0 top-0 text-[11px] font-semibold uppercase tracking-[0.18em] text-ivory/50 transition-all duration-300 peer-placeholder-shown:top-7 peer-placeholder-shown:text-[15px] peer-placeholder-shown:font-normal peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal peer-focus:top-0 peer-focus:text-[11px] peer-focus:font-semibold peer-focus:uppercase peer-focus:tracking-[0.18em] peer-focus:text-gold";

  const err = (name: Field) =>
    errors[name] ? (
      <p id={`${uid}-${name}-err`} className="mt-2 text-[12.5px] text-red-200/90">
        {errors[name]}
      </p>
    ) : null;
  const a11y = (name: Field) => ({
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${uid}-${name}-err` : undefined,
  });

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="rounded-[32px] border border-white/10 bg-white/[0.035] p-6 sm:p-10"
      aria-label={dict.consult.eyebrow}
    >
      <div className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
        <div className="relative">
          <input id={`${uid}-name`} name="name" type="text" autoComplete="name" placeholder=" " className={inputCls} {...a11y("name")} />
          <label htmlFor={`${uid}-name`} className={labelCls}>
            {f.name}
          </label>
          {err("name")}
        </div>
        <div className="relative">
          <input
            id={`${uid}-phone`}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder=" "
            dir="ltr"
            className={`${inputCls} rtl:text-right`}
            {...a11y("phone")}
          />
          <label htmlFor={`${uid}-phone`} className={labelCls}>
            {f.phone}
          </label>
          {err("phone")}
        </div>
        <div className="relative">
          <input
            id={`${uid}-email`}
            name="email"
            type="email"
            autoComplete="email"
            placeholder=" "
            dir="ltr"
            className={`${inputCls} rtl:text-right`}
            {...a11y("email")}
          />
          <label htmlFor={`${uid}-email`} className={labelCls}>
            {f.email}
          </label>
          {err("email")}
        </div>
        <div className="relative">
          <label htmlFor={`${uid}-practice`} className="absolute start-0 top-0 text-[11px] font-semibold uppercase tracking-[0.18em] text-ivory/50">
            {f.practice}
          </label>
          <select
            id={`${uid}-practice`}
            name="practice"
            value={practice}
            onChange={(e) => setPractice(e.target.value)}
            className={`${inputCls} cursor-pointer appearance-none pe-8 ${practice ? "" : "text-ivory/45"}`}
            {...a11y("practice")}
          >
            <option value="" disabled className="text-charcoal">
              {f.practicePlaceholder}
            </option>
            <ServiceOptions dict={dict} className="text-charcoal" />
          </select>
          <ChevronDown className="pointer-events-none absolute end-0 top-8 size-4 text-ivory/50" aria-hidden />
          {err("practice")}
        </div>
        <div className="relative sm:col-span-2">
          <textarea
            id={`${uid}-message`}
            name="message"
            rows={5}
            placeholder=" "
            className={`${inputCls} resize-none`}
          />
          <label htmlFor={`${uid}-message`} className={labelCls}>
            {f.message}
          </label>
        </div>
      </div>

      <div className="mt-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-sm">
          <label className="flex cursor-pointer items-start gap-3 text-[13.5px] leading-snug text-ivory/85">
            <input
              type="checkbox"
              name="terms"
              value="yes"
              onChange={() => setErrors((er) => ({ ...er, terms: undefined }))}
              className="mt-0.5 size-[18px] shrink-0 cursor-pointer accent-gold"
              {...a11y("terms")}
            />
            <span>{f.terms}</span>
          </label>
          {errors.terms ? (
            <p id={`${uid}-terms-err`} className="mt-1.5 ps-[30px] text-[12.5px] text-red-200/90">
              {errors.terms}
            </p>
          ) : null}
          <p className="mt-3 text-[12px] leading-relaxed text-ivory/45">{f.privacy}</p>
        </div>
        <Magnetic strength={0.22}>
          <button
            type="submit"
            disabled={status === "sending"}
            className="group inline-flex h-14 shrink-0 items-center justify-center gap-4 whitespace-nowrap rounded-full bg-bronze pe-2 ps-7 text-[13px] font-semibold uppercase tracking-[0.14em] text-ivory shadow-[0_14px_34px_-14px_rgb(204_162_95/0.6)] transition-colors duration-300 hover:bg-bronze-hover disabled:opacity-70 rtl:text-[14px]"
          >
            {status === "sending" ? f.sending : f.submit}
            <span className="grid size-10 place-items-center rounded-full bg-ivory/12 transition-transform duration-500 ease-lux group-hover:translate-x-1 rtl:group-hover:-translate-x-1">
              {status === "sending" ? (
                <LoaderCircle className="size-4 animate-spin" aria-hidden />
              ) : (
                <ArrowRight className="size-4 rtl:-scale-x-100" strokeWidth={1.8} aria-hidden />
              )}
            </span>
          </button>
        </Magnetic>
      </div>
      {status === "error" ? (
        <p role="alert" className="mt-5 text-[13px] text-red-200/90">
          {f.error}
        </p>
      ) : null}
    </form>
  );
}
