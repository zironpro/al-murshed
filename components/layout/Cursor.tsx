"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

/**
 * Bronze dot that trails the pointer (fine pointers only; off for touch + reduced motion).
 *  - over links/buttons it opens into a ring
 *  - over anything with data-cursor="Label" it becomes a bronze disc showing that label
 */
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const label = labelRef.current;
    if (!el || !label) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;

    const xTo = gsap.quickTo(el, "x", { duration: 0.38, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.38, ease: "power3" });
    let shown = false;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!shown) {
        gsap.set(el, { x: e.clientX, y: e.clientY });
        el.dataset.visible = "true";
        shown = true;
      }
      xTo(e.clientX);
      yTo(e.clientY);
    };
    const onOver = (e: PointerEvent) => {
      const target = e.target as Element | null;
      const labelled = target?.closest<HTMLElement>("[data-cursor]");
      if (labelled?.dataset.cursor) {
        label.textContent = labelled.dataset.cursor;
        el.dataset.mode = "label";
        return;
      }
      const interactive = target?.closest("a, button, [role='button'], input, select, textarea, label, summary");
      el.dataset.mode = interactive ? "hover" : "default";
    };
    const onLeave = () => {
      el.dataset.visible = "false";
      shown = false;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-visible="false"
      data-mode="default"
      className="group/cursor pointer-events-none fixed left-0 top-0 z-[95] opacity-0 transition-opacity duration-300 data-[visible=true]:opacity-100"
    >
      <span className="grid size-2.5 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-bronze transition-[width,height,background-color,box-shadow] duration-300 ease-lux group-data-[mode=hover]/cursor:size-11 group-data-[mode=hover]/cursor:bg-bronze/12 group-data-[mode=hover]/cursor:shadow-[inset_0_0_0_1px_rgb(140_98_30/0.55)] group-data-[mode=label]/cursor:size-[78px] group-data-[mode=label]/cursor:bg-charcoal group-data-[mode=label]/cursor:shadow-[0_14px_30px_-12px_rgb(30_30_30/0.55)]">
        <span
          ref={labelRef}
          className="whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.18em] text-ivory opacity-0 transition-opacity duration-200 group-data-[mode=label]/cursor:opacity-100 rtl:text-[12px]"
        />
      </span>
    </div>
  );
}
