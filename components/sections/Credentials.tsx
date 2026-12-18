"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, FileText, X } from "lucide-react";
import DisplayHeading from "@/components/ui/DisplayHeading";
import { Eyebrow, SectionShell } from "@/components/ui/primitives";
import { lockScroll } from "@/components/providers/SmoothScroll";
import { IMAGES } from "@/lib/site";
import { intlLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";

type Item = Dictionary["credentials"]["items"][number];

/**
 * Certifications and awards, shown as framed documents. Clicking one opens a full-screen
 * viewer with the details, a link to the original PDF, and previous / next.
 */
export default function Credentials({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  const c = dict.credentials;
  const L = c.labels;
  const [current, setCurrent] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  const monthYear = new Intl.DateTimeFormat(intlLocale[lang], { month: "long", year: "numeric", timeZone: "Asia/Dubai" });
  const fmt = (iso: string) => monthYear.format(new Date(`${iso}T12:00:00+04:00`));
  const cardMeta = (item: Item) => (item.valid ? `${L.valid} ${fmt(item.valid)}` : `${L.year} ${item.year}`);

  const open = (i: number, from: HTMLElement) => {
    opener.current = from;
    setCurrent(i);
    dialog.current?.showModal();
    // Start on the close button (not the scrollable details panel), without a focus ring for mouse users.
    closeBtn.current?.focus({ focusVisible: false } as FocusOptions);
    lockScroll(true);
  };
  const step = (dir: 1 | -1) => setCurrent((i) => (i + dir + c.items.length) % c.items.length);

  // Closing (button, Escape or backdrop) restores scrolling and focus.
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    const onClose = () => {
      lockScroll(false);
      opener.current?.focus();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const forward = (e.key === "ArrowRight") !== (document.documentElement.dir === "rtl");
      setCurrent((i) => (i + (forward ? 1 : -1) + c.items.length) % c.items.length);
    };
    d.addEventListener("close", onClose);
    d.addEventListener("keydown", onKey);
    return () => {
      d.removeEventListener("close", onClose);
      d.removeEventListener("keydown", onKey);
    };
  }, [c.items.length]);

  const item = c.items[current];
  const img = IMAGES.certificates[item.id];

  return (
    <SectionShell id="certificates" className="py-24 lg:py-32">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <Eyebrow>{c.eyebrow}</Eyebrow>
          <DisplayHeading
            lines={c.title}
            className="mt-6 text-[clamp(2.4rem,5.4vw,5.4rem)] font-bold uppercase leading-[1] tracking-[-0.03em] rtl:leading-[1.3]"
          />
        </div>
        <p data-reveal="fade" className="max-w-md text-[17px] leading-relaxed text-muted lg:col-span-5 lg:justify-self-end lg:text-end">
          {c.intro}
        </p>
      </div>

      <ul data-reveal="stagger" className="mt-14 grid gap-5 sm:grid-cols-2 lg:mt-20 xl:grid-cols-4">
        {c.items.map((it, i) => {
          const pic = IMAGES.certificates[it.id];
          return (
            <li key={it.id} data-reveal-item>
              <button
                type="button"
                onClick={(e) => open(i, e.currentTarget)}
                data-cursor={dict.cursor.view}
                aria-haspopup="dialog"
                className="group flex h-full w-full flex-col rounded-[30px] border border-charcoal/[0.07] bg-white/55 p-3 text-start transition-[translate,border-color,box-shadow] duration-500 ease-lux hover:-translate-y-1.5 hover:border-bronze/40 hover:shadow-[0_34px_60px_-34px_rgb(140_98_30/0.55)]"
              >
                {/* the document, framed on a linen mat (portrait ones sized by height, landscape ones by width) */}
                <span className="relative grid aspect-[4/5] place-items-center overflow-hidden rounded-[22px] bg-[radial-gradient(120%_90%_at_30%_10%,#f6f2ea,#e6ddcb)] [perspective:1400px]">
                  <span
                    className={`relative block ${pic.width > pic.height ? "w-[86%]" : "h-[82%]"} shadow-[0_30px_50px_-24px_rgb(30_30_30/0.55),0_0_0_1px_rgb(140_98_30/0.28)] transition-transform duration-700 ease-lux group-hover:[transform:rotateX(3deg)_rotateY(-5deg)_scale(1.035)] motion-reduce:transition-none`}
                    style={{ aspectRatio: `${pic.width} / ${pic.height}` }}
                  >
                    <Image src={pic.src} alt={it.alt} fill sizes="(min-width: 1280px) 20vw, (min-width: 640px) 42vw, 80vw" className="object-cover" />
                  </span>
                  <span className="absolute start-4 top-4 rounded-full bg-charcoal px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-gold rtl:text-[12px] rtl:tracking-normal">
                    {it.kind}
                  </span>
                </span>

                <span className="flex flex-1 flex-col px-4 pb-4 pt-6">
                  <span className="text-[20px] font-semibold leading-snug tracking-[-0.01em]">{it.title}</span>
                  <span className="mt-1.5 text-[14px] leading-relaxed text-muted">{it.issuer}</span>
                  {/* date above the link, so all four cards end on the same two lines */}
                  <span className="mt-auto flex flex-col items-start gap-2.5 border-t border-charcoal/10 pt-4 text-[12px] font-semibold uppercase tracking-[0.12em] rtl:text-[13px] rtl:tracking-normal">
                    <span className="text-muted">{cardMeta(it)}</span>
                    <span className="inline-flex shrink-0 items-center gap-1.5 text-bronze">
                      {it.cta}
                      <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100" strokeWidth={2} aria-hidden />
                    </span>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {/* Viewer */}
      <dialog
        ref={dialog}
        aria-labelledby="credential-title"
        onClick={(e) => {
          // A click on the dark backdrop (not on the document or the panel) closes it.
          if (e.target === e.currentTarget || (e.target as HTMLElement).hasAttribute("data-backdrop")) dialog.current?.close();
        }}
        className="lightbox fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-charcoal/96 p-0 text-ivory backdrop:bg-charcoal/60 backdrop:backdrop-blur-sm"
      >
        <div className="flex h-full flex-col lg:flex-row">
          <div data-backdrop className="relative min-h-0 flex-1">
            <div data-backdrop className="absolute inset-x-4 bottom-4 top-20 sm:inset-x-8 sm:bottom-8 lg:inset-12">
              <Image
                key={item.id}
                src={img.src}
                alt={item.alt}
                fill
                sizes="(min-width: 1024px) 55vw, 94vw"
                className="object-contain [filter:drop-shadow(0_30px_50px_rgb(0_0_0/0.6))]"
              />
            </div>
          </div>

          <div className="max-h-[42dvh] shrink-0 overflow-y-auto border-t border-white/10 bg-charcoal p-6 sm:p-8 lg:max-h-none lg:w-[420px] lg:border-s lg:border-t-0 lg:p-10 lg:pt-24">
            <p className="text-[12px] font-semibold tracking-[0.16em] text-ivory/50" dir="ltr">
              {String(current + 1).padStart(2, "0")} / {String(c.items.length).padStart(2, "0")}
            </p>
            <span className="mt-4 inline-block rounded-full border border-gold/40 px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-gold rtl:text-[12px] rtl:tracking-normal">
              {item.kind}
            </span>
            <h2 id="credential-title" className="mt-4 text-[clamp(1.5rem,2.4vw,2.1rem)] font-semibold leading-tight tracking-[-0.01em]">
              {item.title}
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed text-ivory/65">{item.issuer}</p>
            <p className="mt-4 text-[15px] leading-relaxed text-ivory/80">{item.detail}</p>

            <dl className="mt-6 space-y-3 border-t border-white/10 pt-6 text-[14px]">
              {item.number ? (
                <div className="flex justify-between gap-6">
                  <dt className="text-ivory/55">{item.numberLabel || L.number}</dt>
                  <dd className="font-semibold" dir="ltr">
                    {item.number}
                  </dd>
                </div>
              ) : null}
              {item.since ? (
                <div className="flex justify-between gap-6">
                  <dt className="text-ivory/55">{item.sinceLabel || L.since}</dt>
                  <dd className="font-semibold">{fmt(item.since)}</dd>
                </div>
              ) : null}
              {item.valid ? (
                <div className="flex justify-between gap-6">
                  <dt className="text-ivory/55">{L.valid}</dt>
                  <dd className="font-semibold">{fmt(item.valid)}</dd>
                </div>
              ) : null}
              {item.year ? (
                <div className="flex justify-between gap-6">
                  <dt className="text-ivory/55">{L.year}</dt>
                  <dd className="font-semibold" dir="ltr">
                    {item.year}
                  </dd>
                </div>
              ) : null}
            </dl>

            {img.pdf ? (
              <a
                href={img.pdf}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-7 inline-flex items-center gap-2.5 text-[14px] font-semibold text-gold underline-offset-4 hover:underline"
              >
                <FileText className="size-4" strokeWidth={1.7} aria-hidden />
                {L.pdf}
                <span className="sr-only">{dict.a11y.newTab}</span>
              </a>
            ) : null}

            <div className="mt-8 flex gap-2">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label={L.prev}
                className="grid size-12 place-items-center rounded-full border border-white/15 transition-colors hover:border-gold hover:text-gold"
              >
                <ArrowLeft className="size-4 rtl:-scale-x-100" strokeWidth={1.8} aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label={L.next}
                className="grid size-12 place-items-center rounded-full border border-white/15 transition-colors hover:border-gold hover:text-gold"
              >
                <ArrowRight className="size-4 rtl:-scale-x-100" strokeWidth={1.8} aria-hidden />
              </button>
            </div>
          </div>
        </div>

        <button
          ref={closeBtn}
          type="button"
          onClick={() => dialog.current?.close()}
          aria-label={L.close}
          className="absolute end-4 top-4 grid size-12 place-items-center rounded-full bg-ivory text-charcoal transition-colors hover:bg-gold sm:end-6 sm:top-6"
        >
          <X className="size-5" strokeWidth={1.8} aria-hidden />
        </button>
      </dialog>
    </SectionShell>
  );
}
