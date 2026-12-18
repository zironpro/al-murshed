"use client";

import { useEffect, useRef } from "react";

/**
 * A four-jet formation climbs across the hero trailing smoke in the UAE flag colours
 * (red, green, white, black). Drawn on one canvas behind the headline and statue.
 *
 *  - Plays once the intro and hero text have settled, and again when the hero comes back
 *    into view (at most every 20s). Skipped entirely for prefers-reduced-motion.
 *  - Smoke is a particle trail: soft pre-rendered puffs that grow, drift and fade.
 *  - Flies left → right in English and right → left in Arabic.
 */

// UAE flag colours, top to bottom in the formation. Alpha = peak smoke opacity on the light hero.
const TRAILS = [
  { color: "#EF3340", alpha: 0.5 },
  { color: "#00843D", alpha: 0.5 },
  { color: "#FFFFFF", alpha: 0.95 },
  { color: "#1E1E1E", alpha: 0.26 },
];

// Original top-down jet silhouette pointing +x, about 34 units nose to tail (Path2D is built in the browser).
const JET_PATH =
  "M16 0 L9 -1.7 L2 -2.3 L-4.5 -12 L-8.5 -12.4 L-6 -2.6 L-11 -2.4 L-15 -7 L-17.6 -7 L-16 -1.6 L-17 0 L-16 1.6 L-17.6 7 L-15 7 L-11 2.4 L-6 2.6 L-8.5 12.4 L-4.5 12 L2 2.3 L9 1.7 Z";
const TAIL_X = -17;

type Puff = { x: number; y: number; vx: number; vy: number; born: number; life: number; trail: number; s0: number; s1: number };
type Pt = { x: number; y: number };

function makeSprite(color: string, size: number) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, color);
  grad.addColorStop(0.45, `${color}b0`);
  grad.addColorStop(1, `${color}00`);
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

/** Cubic Bézier sampled into an arc-length table, so the jets fly at a steady speed. */
function buildPath(p0: Pt, p1: Pt, p2: Pt, p3: Pt, steps = 240) {
  const pts: Pt[] = [];
  const lens: number[] = [0];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    pts.push({
      x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
      y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
    });
    if (i > 0) lens.push(lens[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  }
  const total = lens[steps];
  /** Point and unit direction at distance d along the path (extrapolated past the ends). */
  return (d: number) => {
    const dd = Math.max(0, Math.min(total, d));
    let i = 1;
    while (i < steps && lens[i] < dd) i++;
    const a = pts[i - 1];
    const b = pts[i];
    const seg = lens[i] - lens[i - 1] || 1;
    const k = (dd - lens[i - 1]) / seg;
    const dx = (b.x - a.x) / seg;
    const dy = (b.y - a.y) / seg;
    const over = d - dd; // beyond either end: keep flying straight
    return { x: a.x + (b.x - a.x) * k + dx * over, y: a.y + (b.y - a.y) * k + dy * over, dx, dy, total };
  };
}

export default function FlyPast() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const small = window.matchMedia("(max-width: 767px)").matches;
    const rtl = document.documentElement.dir === "rtl";
    const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2);
    const JET = new Path2D(JET_PATH);
    const sprites = TRAILS.map((t) => makeSprite(t.color, 64));
    const shade = makeSprite("#8a8378", 64); // soft edge so the white trail reads on the ivory background

    let W = 0;
    let H = 0;
    const size = () => {
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    };

    let raf = 0;
    let running = false;
    let lastRun = -Infinity;

    const fly = () => {
      if (running) return;
      running = true;
      lastRun = performance.now();
      size();

      // Climb from low on one side to high on the other, passing behind the statue.
      // On tall (portrait) screens the climb is flatter so the formation doesn't fly almost vertically.
      const flip = (x: number) => (rtl ? W - x : x);
      const portrait = H > W;
      const [y0, y1, y2, y3] = portrait ? [0.6, 0.56, 0.36, 0.24] : [0.8, 0.74, 0.34, 0.1];
      const at = buildPath(
        { x: flip(-0.12 * W), y: y0 * H },
        { x: flip(0.32 * W), y: y1 * H },
        { x: flip(0.62 * W), y: y2 * H },
        { x: flip(1.12 * W), y: y3 * H },
      );
      const total = at(0).total;
      const duration = small ? 3000 : 3600;
      const speed = total / duration; // px per ms
      const gap = small ? 11 : 15; // spacing between trails
      const lag = small ? 15 : 24; // echelon: outer jets sit slightly behind
      const scale = small ? 0.5 : 0.85;
      const perFrame = small ? 1 : 2;
      const offsets = TRAILS.map((_, i) => i - (TRAILS.length - 1) / 2); // -1.5 … 1.5
      const puffs: Puff[] = [];
      const lastTail: (Pt | null)[] = TRAILS.map(() => null);
      const start = performance.now();
      let prev = start;

      const frame = (now: number) => {
        const t = now - start;
        const dt = Math.min(48, now - prev);
        prev = now;
        const lead = t * speed;
        const flying = lead - 3 * lag < total + 0.12 * W;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);

        // ---- jets: position, heading, and new smoke at each tail
        const jets = offsets.map((o, i) => {
          const p = at(lead - Math.abs(o) * lag);
          // normal pointing up the screen, so the colour order is the same in both directions
          let nx = -p.dy;
          let ny = p.dx;
          if (ny > 0) {
            nx = -nx;
            ny = -ny;
          }
          const x = p.x + nx * o * -gap;
          const y = p.y + ny * o * -gap;
          const ang = Math.atan2(p.dy, p.dx);
          const tail = { x: x + Math.cos(ang) * TAIL_X * scale, y: y + Math.sin(ang) * TAIL_X * scale };
          if (flying) {
            const from = lastTail[i] ?? tail;
            for (let k = 0; k < perFrame; k++) {
              const f = (k + 1) / perFrame;
              puffs.push({
                x: from.x + (tail.x - from.x) * f + (Math.random() - 0.5) * 1.5,
                y: from.y + (tail.y - from.y) * f + (Math.random() - 0.5) * 1.5,
                vx: -p.dx * 0.006 + (Math.random() - 0.5) * 0.006,
                vy: 0.004 + (Math.random() - 0.5) * 0.006,
                born: now,
                life: (small ? 2600 : 3300) + Math.random() * 900,
                trail: i,
                s0: (small ? 4 : 6) + Math.random() * 2,
                s1: (small ? 16 : 26) + Math.random() * 8,
              });
            }
          }
          lastTail[i] = tail;
          return { x, y, ang };
        });

        // ---- smoke
        for (let i = puffs.length - 1; i >= 0; i--) {
          const q = puffs[i];
          const age = (now - q.born) / q.life;
          if (age >= 1) {
            puffs.splice(i, 1);
            continue;
          }
          q.x += q.vx * dt;
          q.y += q.vy * dt;
          const s = q.s0 + (q.s1 - q.s0) * Math.sqrt(age);
          const fadeIn = Math.min(1, age * 14);
          const a = TRAILS[q.trail].alpha * fadeIn * Math.pow(1 - age, 1.5);
          if (q.trail === 2) {
            ctx.globalAlpha = a * 0.16;
            ctx.drawImage(shade, q.x - s * 0.62, q.y - s * 0.62 + 1, s * 1.24, s * 1.24);
          }
          ctx.globalAlpha = a;
          ctx.drawImage(sprites[q.trail], q.x - s / 2, q.y - s / 2, s, s);
        }
        ctx.globalAlpha = 1;

        // ---- jets on top of their own smoke
        if (flying) {
          for (const j of jets) {
            ctx.save();
            ctx.translate(j.x, j.y);
            ctx.rotate(j.ang);
            ctx.scale(scale, scale);
            ctx.fillStyle = "#2b2a28";
            ctx.fill(JET);
            ctx.fillStyle = "rgba(204,162,95,0.9)"; // gold canopy glint
            ctx.beginPath();
            ctx.ellipse(8, 0, 3.2, 1, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }

        if (flying || puffs.length) {
          raf = requestAnimationFrame(frame);
        } else {
          ctx.clearRect(0, 0, W, H);
          running = false;
        }
      };
      raf = requestAnimationFrame(frame);
    };

    // First pass once the intro and headline have played; then whenever the hero returns to view.
    const skip = document.documentElement.classList.contains("skip-intro");
    const first = window.setTimeout(fly, skip ? 1100 : 2200);
    const io = new IntersectionObserver(
      ([entry]) => {
        // lastRun > 0: never before the first, timed flight
        if (entry.isIntersecting && lastRun > 0 && performance.now() - lastRun > 20000) fly();
      },
      { threshold: 0.6 },
    );
    io.observe(canvas);
    const onResize = () => {
      if (!running) size();
    };
    window.addEventListener("resize", onResize);

    return () => {
      window.clearTimeout(first);
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />;
}
