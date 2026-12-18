"use client";

export type FrameSet = { base: string; count: number; width: number; height: number };

/** Bisection order (0, last, middle, quarters, …) so a usable coarse sequence arrives first. */
function coarseToFine(count: number) {
  const order: number[] = [];
  const seen = new Set<number>();
  const push = (i: number) => {
    if (i >= 0 && i < count && !seen.has(i)) {
      seen.add(i);
      order.push(i);
    }
  };
  push(0);
  push(count - 1);
  for (let step = 2 ** Math.floor(Math.log2(count)); step >= 1; step /= 2) {
    for (let i = 0; i < count; i += step) push(i);
  }
  return order;
}

/**
 * Draws a transparent image sequence onto a canvas, scrubbed by progress (0–1).
 * Frames stream in coarse-to-fine; until a frame arrives, the nearest loaded one is shown.
 */
export class FrameSequence {
  private ctx: CanvasRenderingContext2D;
  private frames: (HTMLImageElement | null)[];
  private drawn = -1;
  private target = 0;
  private destroyed = false;
  private shown = false;
  private requested = new Set<number>();
  private ro: ResizeObserver;
  onFirstFrame?: () => void;

  constructor(
    private canvas: HTMLCanvasElement,
    private set: FrameSet,
  ) {
    this.ctx = canvas.getContext("2d")!;
    this.frames = new Array(set.count).fill(null);
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas);
    this.resize();
  }

  src(i: number) {
    return `${this.set.base}/${String(i).padStart(3, "0")}.webp`;
  }

  private request(i: number, priority: "high" | "low") {
    if (this.destroyed || this.requested.has(i)) return;
    this.requested.add(i);
    const img = new Image();
    img.decoding = "async";
    img.fetchPriority = priority;
    img.src = this.src(i);
    img
      .decode()
      .then(() => {
        if (this.destroyed) return;
        this.frames[i] = img;
        // Only touches the canvas if this frame is now the best match for the current scroll.
        this.render();
      })
      .catch(() => {});
  }

  /** Fetch just the frame for this progress (the resting pose) right away. */
  loadOne(progress: number) {
    this.request(Math.round(Math.min(1, Math.max(0, progress)) * (this.set.count - 1)), "high");
  }

  /** Fetch every frame, coarse-to-fine. */
  load() {
    for (const i of coarseToFine(this.set.count)) this.request(i, "low");
  }

  /** progress: 0 → first frame, 1 → last frame */
  setProgress(progress: number) {
    this.target = Math.min(1, Math.max(0, progress)) * (this.set.count - 1);
    this.render();
  }

  private nearestLoaded(index: number) {
    if (this.frames[index]) return index;
    for (let d = 1; d < this.set.count; d++) {
      if (this.frames[index - d]) return index - d;
      if (this.frames[index + d]) return index + d;
    }
    return -1;
  }

  private render(force = false) {
    const i = this.nearestLoaded(Math.round(this.target));
    if (i < 0 || (i === this.drawn && !force)) return;
    const img = this.frames[i]!;
    const { width: cw, height: ch } = this.canvas;
    // contain, anchored bottom-centre
    const scale = Math.min(cw / img.naturalWidth, ch / img.naturalHeight);
    const w = img.naturalWidth * scale;
    const h = img.naturalHeight * scale;
    this.ctx.clearRect(0, 0, cw, ch);
    this.ctx.drawImage(img, (cw - w) / 2, ch - h, w, h);
    this.drawn = i;
    if (!this.shown) {
      this.shown = true;
      this.onFirstFrame?.();
    }
  }

  private resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(this.canvas.clientWidth * dpr);
    const h = Math.round(this.canvas.clientHeight * dpr);
    if (!w || !h || (w === this.canvas.width && h === this.canvas.height)) return;
    this.canvas.width = w;
    this.canvas.height = h;
    this.ctx.imageSmoothingEnabled = true;
    this.ctx.imageSmoothingQuality = "high";
    this.render(true);
  }

  destroy() {
    this.destroyed = true;
    this.ro.disconnect();
    this.frames = [];
  }
}
