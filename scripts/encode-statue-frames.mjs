/**
 * Turns the Lady Justice turntable render into a scroll-scrubbed image sequence.
 *
 * 1. Export the video's frames as transparent PNGs (any tool; with ffmpeg):
 *      ffmpeg -i "Lady Justice.mov" -pix_fmt rgba /tmp/lj/f%03d.png
 * 2. Encode them (optionally choose the resting pose, 0–1 through the turn; default 0.08):
 *      npm run statue-frames -- /tmp/lj [--base=0.08] [--no-grade]
 *
 * Unless --no-grade is passed, every frame gets a metallic gold grade: a gradient
 * map built around the logo colour (#8C621E), with bright specular highlights.
 *
 * Outputs
 *   public/frames/lg/000.webp …  desktop sequence (full crop resolution)
 *   public/frames/sm/000.webp …  mobile sequence (smaller, fewer frames)
 *   public/images/lady-justice.<hash>.png  first frame, the instant still (content-hashed so
 *                                    image-optimizer, browser and CDN caches never serve an old one)
 *   lib/statue-frames.json          counts + dimensions read by the component
 */
import sharp from "sharp";
import { createHash } from "node:crypto";
import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = process.argv[2];
const BASE = Number((process.argv.find((a) => a.startsWith("--base=")) || "--base=0.08").split("=")[1]);
if (!SRC) {
  console.error("Usage: npm run statue-frames -- <folder of PNG frames>");
  process.exit(1);
}

const GRADE = !process.argv.includes("--no-grade");

/** Luminance → polished-gold ramp, with the logo colour in the mid-tones. */
const RAMP = [
  [0, [24, 14, 4]],
  [0.2, [66, 42, 12]],
  [0.46, [140, 98, 30]],
  [0.68, [196, 150, 66]],
  [0.86, [240, 205, 134]],
  [1, [255, 246, 222]],
];
const LUT = Array.from({ length: 256 }, (_, v) => {
  const raw = Math.min(1, Math.max(0, (v / 255 - 0.035) / 0.5)); // stretch: the render is dark
  const t = 0.35 * raw + 0.65 * raw * raw * (3 - 2 * raw); // S-curve for hard metallic contrast
  const i = RAMP.findIndex(([stop]) => stop >= t);
  if (i <= 0) return RAMP[0][1];
  const [a, ca] = RAMP[i - 1];
  const [b, cb] = RAMP[i];
  const f = (t - a) / (b - a);
  return ca.map((c, k) => Math.round(c + (cb[k] - c) * f));
});

async function metallic(img) {
  const { data, info } = await img.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const luma = Math.round(0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]);
    const c = LUT[luma];
    data[i] = c[0];
    data[i + 1] = c[1];
    data[i + 2] = c[2];
  }
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } });
}

const SETS = {
  lg: { count: 50, height: null, quality: 70 }, // null = keep crop resolution
  sm: { count: 26, height: 820, quality: 66 },
};

const files = (await readdir(SRC)).filter((f) => f.toLowerCase().endsWith(".png")).sort();
if (!files.length) throw new Error(`No PNG frames in ${SRC}`);

// Union bounding box of non-transparent pixels across all frames.
let X0 = Infinity, Y0 = Infinity, X1 = -1, Y1 = -1, W = 0, H = 0;
for (const f of files) {
  const { data, info } = await sharp(join(SRC, f)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  W = info.width;
  H = info.height;
  for (let y = 0; y < H; y += 2) {
    const row = y * W * 4;
    for (let x = 0; x < W; x += 2) {
      if (data[row + x * 4 + 3] > 8) {
        if (x < X0) X0 = x;
        if (x > X1) X1 = x;
        if (y < Y0) Y0 = y;
        if (y > Y1) Y1 = y;
      }
    }
  }
}
const padX = 24, padY = 16;
const left = Math.max(0, X0 - padX);
const top = Math.max(0, Y0 - padY);
const crop = { left, top, width: Math.min(W, X1 + padX) - left, height: Math.min(H, Y1 + padY) - top };
console.log(`${files.length} frames ${W}×${H} → crop`, crop);

const pick = (n) =>
  Array.from({ length: n }, (_, i) => files[Math.round((i * (files.length - 1)) / (n - 1))]);

const manifest = { crop: { width: crop.width, height: crop.height }, base: BASE };
for (const [name, cfg] of Object.entries(SETS)) {
  const dir = join(ROOT, "public", "frames", name);
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });
  const list = pick(Math.min(cfg.count, files.length));
  let bytes = 0, outW = 0, outH = 0;
  for (let i = 0; i < list.length; i++) {
    let img = sharp(join(SRC, list[i])).extract(crop);
    if (GRADE) img = await metallic(img);
    if (cfg.height) img = img.resize({ height: cfg.height });
    const { data, info } = await img
      .webp({ quality: cfg.quality, alphaQuality: 80, effort: 5, smartSubsample: true })
      .toBuffer({ resolveWithObject: true });
    await writeFile(join(dir, `${String(i).padStart(3, "0")}.webp`), data);
    bytes += data.length;
    outW = info.width;
    outH = info.height;
  }
  manifest[name] = { count: list.length, width: outW, height: outH };
  console.log(`✓ ${name}: ${list.length} frames ${outW}×${outH}, ${(bytes / 1024 / 1024).toFixed(2)} MB`);
}

const stillFile = files[Math.round(BASE * (files.length - 1))];
let stillImg = sharp(join(SRC, stillFile)).extract(crop);
if (GRADE) stillImg = await metallic(stillImg);
const still = await stillImg.png({ compressionLevel: 9 }).toBuffer();
const stillName = `lady-justice.${createHash("sha1").update(still).digest("hex").slice(0, 8)}.png`;
const imagesDir = join(ROOT, "public", "images");
for (const f of await readdir(imagesDir)) if (/^lady-justice(\.[0-9a-f]{8})?\.png$/.test(f)) await rm(join(imagesDir, f));
await writeFile(join(imagesDir, stillName), still);
manifest.still = `/images/${stillName}`;
console.log(`✓ public/images/${stillName} (resting pose: ${stillFile})`);

await writeFile(join(ROOT, "lib", "statue-frames.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log("✓ lib/statue-frames.json", manifest);
