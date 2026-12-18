"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";

let lenisInstance: Lenis | null = null;
export const getLenis = () => lenisInstance;

const HEADER_OFFSET = -88;

/** Freeze page scrolling behind an overlay (Lenis for wheel, overflow for touch). */
export function lockScroll(locked: boolean) {
  if (locked) lenisInstance?.stop();
  else lenisInstance?.start();
  document.documentElement.style.overflow = locked ? "hidden" : "";
}

/** Scroll to an element, smoothly via Lenis when available. */
export function scrollToTarget(target: string | HTMLElement, immediate = false) {
  let el: HTMLElement | null = null;
  if (typeof target === "string") {
    try {
      el = document.querySelector<HTMLElement>(target);
    } catch {
      return; // not a valid selector (e.g. a bare "#")
    }
  } else el = target;
  if (!el) return;
  // Cards reached from a menu or pin land mid-screen; sections land under the header.
  const offset = el.hasAttribute("data-flashable")
    ? -(window.innerHeight - el.offsetHeight) / 2
    : HEADER_OFFSET;
  // Absolute target from the live scroll position. Lenis re-measures first: right after a
  // client-side page change it still holds the previous page's height and would clamp to it.
  const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY + offset);
  if (lenisInstance) {
    lenisInstance.resize();
    lenisInstance.scrollTo(top, { immediate, duration: 1.6, force: true });
  } else {
    window.scrollTo({ top, behavior: immediate ? "auto" : "smooth" });
  }
}

const flash = (el: HTMLElement) => {
  if (!el.hasAttribute("data-flashable")) return;
  window.setTimeout(() => {
    el.setAttribute("data-flash", "");
    window.setTimeout(() => el.removeAttribute("data-flash"), 1900);
  }, 900);
};

/**
 * Lenis smooth scrolling synced with GSAP's ticker + ScrollTrigger.
 * Disabled entirely for prefers-reduced-motion (native scroll is used).
 * Also owns in-page anchor scrolling and the scroll position after client-side page changes.
 */
export default function SmoothScroll() {
  const pathname = usePathname();
  const firstRoute = useRef(true);

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let tick: ((time: number) => void) | null = null;

    if (!reduce) {
      const lenis = new Lenis({ lerp: 0.16, wheelMultiplier: 1.1, smoothWheel: true });
      lenisInstance = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    // Links to a place on the current page ("#team", "/en/the-firm#team" while on The Firm,
    // or the current page itself) scroll smoothly instead of jumping. Capture phase, so
    // next/link sees the event as handled and skips its own navigation.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>("a[href]");
      if (!a || a.hasAttribute("data-book") || (a.target && a.target !== "_self")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname !== window.location.pathname) return;

      if (!url.hash) {
        e.preventDefault();
        if (lenisInstance) lenisInstance.scrollTo(0, { duration: 1.4 });
        else window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
        return;
      }
      const el = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!el) return; // e.g. a filter hash handled by the page itself
      e.preventDefault();
      scrollToTarget(el);
      flash(el);
      history.replaceState(history.state, "", url.hash);
    };
    document.addEventListener("click", onClick, true);

    // Re-measure once web fonts and late images settle.
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);

    // Deep link (e.g. /en/the-firm#chairman) once pins are measured.
    const initialHash = window.location.hash;
    const deepLink = initialHash
      ? window.setTimeout(() => scrollToTarget(initialHash, true), 400)
      : 0;

    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("load", refresh);
      window.clearTimeout(deepLink);
      if (tick) gsap.ticker.remove(tick);
      lenisInstance?.destroy();
      lenisInstance = null;
    };
  }, []);

  // Client-side page change: start at the top (or at the #target), and re-measure the new page's triggers.
  useEffect(() => {
    if (firstRoute.current) {
      firstRoute.current = false;
      return;
    }
    // The intro has already played; hero load animations on the new page shouldn't wait for it.
    document.documentElement.classList.add("skip-intro");
    lenisInstance?.scrollTo(0, { immediate: true, force: true });
    const hash = window.location.hash;
    const id = window.setTimeout(() => {
      lenisInstance?.resize();
      ScrollTrigger.refresh();
      if (hash) scrollToTarget(hash, true);
    }, 160);
    return () => window.clearTimeout(id);
  }, [pathname]);

  return null;
}
