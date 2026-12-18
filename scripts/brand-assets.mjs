/**
 * Builds every logo-derived file from lib/logo-paths.json (the traced client logo):
 *   public/images/logo.svg, public/images/logo.png   full stacked logo, transparent
 *   app/icon.svg, app/apple-icon.png, public/favicon.ico
 *   public/images/og-image.jpg                        1200×630 social share image
 *   public/brand/logo-sprite.<hash>.svg              <use>-able sprite used by the site
 *   lib/logo-meta.json                                sprite URL + part boxes (tiny; safe to import in client code)
 *
 *   npm run brand-assets
 */
import sharp from "sharp";
import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const logo = JSON.parse(await readFile(join(ROOT, "lib", "logo-paths.json"), "utf8"));
const BRAND = logo.color;
const IVORY = "#F5F4F1";
const parts = ["mark", "ar", "en"];

const union = (keys) => {
  const b = keys.map((k) => logo[k].box);
  const x0 = Math.min(...b.map((v) => v[0])), y0 = Math.min(...b.map((v) => v[1]));
  const x1 = Math.max(...b.map((v) => v[0] + v[2])), y1 = Math.max(...b.map((v) => v[1] + v[3]));
  return [x0, y0, x1 - x0, y1 - y0];
};
const paths = (keys, fill) => keys.map((k) => `<path d="${logo[k].d}" fill="${fill}" fill-rule="evenodd"/>`).join("");

// External sprite for the site (content-hashed so caches never serve a stale logo)
const sprite = `<svg xmlns="http://www.w3.org/2000/svg"><defs>${parts
  .map((k) => `<path id="am-${k}" d="${logo[k].d}" fill-rule="evenodd" vector-effect="non-scaling-stroke"/>`)
  .join("")}</defs></svg>`;
const brandDir = join(ROOT, "public", "brand");
await mkdir(brandDir, { recursive: true });
for (const f of await readdir(brandDir)) if (f.startsWith("logo-sprite.")) await rm(join(brandDir, f));
const spriteName = `logo-sprite.${createHash("sha1").update(sprite).digest("hex").slice(0, 8)}.svg`;
await writeFile(join(brandDir, spriteName), sprite);
const meta = { sprite: `/brand/${spriteName}`, color: logo.color };
for (const k of parts) meta[k] = { box: logo[k].box };
await writeFile(join(ROOT, "lib", "logo-meta.json"), JSON.stringify(meta, null, 2) + "\n");

// Full stacked logo
const [fx, fy, fw, fh] = union(parts);
const fullSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${fx} ${fy} ${fw} ${fh}" width="${fw}" height="${fh}" role="img" aria-label="Al Murshed Legal Consultancy">${paths(parts, BRAND)}</svg>`;
await writeFile(join(ROOT, "public", "images", "logo.svg"), fullSvg);
await sharp(Buffer.from(fullSvg), { density: 216 }).resize({ width: 1200 }).png().toFile(join(ROOT, "public", "images", "logo.png"));

// Emblem on an ivory tile (favicons / app icons)
const [mx, my, mw, mh] = logo.mark.box;
const tile = (size, radius, pad) => {
  const s = Math.max(mw, mh) / (1 - 2 * pad);
  const ox = mx - (s - mw) / 2, oy = my - (s - mh) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${ox} ${oy} ${s} ${s}" width="${size}" height="${size}"><rect x="${ox}" y="${oy}" width="${s}" height="${s}" rx="${s * radius}" fill="${IVORY}"/>${paths(["mark"], BRAND)}</svg>`;
};
await writeFile(join(ROOT, "app", "icon.svg"), tile(64, 0.22, 0.12));
await sharp(Buffer.from(tile(180, 0, 0.14))).png().toFile(join(ROOT, "app", "apple-icon.png"));

const icoSizes = [16, 32, 48];
const pngs = await Promise.all(icoSizes.map((s) => sharp(Buffer.from(tile(s, 0.22, 0.08)), { density: 300 }).resize(s, s).png().toBuffer()));
const head = Buffer.alloc(6);
head.writeUInt16LE(0, 0);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(icoSizes.length, 4);
let offset = 6 + 16 * icoSizes.length;
const entries = icoSizes.map((s, i) => {
  const e = Buffer.alloc(16);
  e.writeUInt8(s, 0);
  e.writeUInt8(s, 1);
  e.writeUInt16LE(1, 4);
  e.writeUInt16LE(32, 6);
  e.writeUInt32LE(pngs[i].length, 8);
  e.writeUInt32LE(offset, 12);
  offset += pngs[i].length;
  return e;
});
await writeFile(join(ROOT, "public", "favicon.ico"), Buffer.concat([head, ...entries, ...pngs]));

// Social share image
const logoH = 400;
const logoW = (fw / fh) * logoH;
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EDECE9"/><stop offset="1" stop-color="#F5F4F1"/></linearGradient></defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <circle cx="300" cy="315" r="270" fill="#FFFFFF" opacity=".7"/>
  <svg x="${300 - logoW / 2}" y="${315 - logoH / 2}" width="${logoW}" height="${logoH}" viewBox="${fx} ${fy} ${fw} ${fh}">${paths(parts, BRAND)}</svg>
  <g font-family="Helvetica Neue, Arial, sans-serif" fill="#1E1E1E">
    <text x="620" y="206" font-size="15" font-weight="700" letter-spacing="4" fill="${BRAND}">LEGAL CONSULTANCY · ABU DHABI</text>
    <text x="620" y="286" font-size="54" font-weight="800" letter-spacing="-1">YOUR</text>
    <rect x="782" y="240" width="200" height="62" rx="31" fill="#E2E0DB"/>
    <text x="800" y="286" font-size="54" font-weight="600" font-style="italic" letter-spacing="-1">LEGAL</text>
    <text x="620" y="352" font-size="54" font-weight="800" letter-spacing="-1">PARTNER IN EVERY</text>
    <text x="620" y="418" font-size="54" font-weight="800" letter-spacing="-1">SITUATION</text>
    <rect x="620" y="458" width="260" height="52" rx="26" fill="${BRAND}"/>
    <text x="648" y="491" font-size="15" font-weight="700" letter-spacing="2.4" fill="${IVORY}">TRUSTED SINCE 2004</text>
  </g>
</svg>`;
await sharp(Buffer.from(og)).jpeg({ quality: 88, mozjpeg: true }).toFile(join(ROOT, "public", "images", "og-image.jpg"));

console.log(`✓ ${spriteName}, logo-meta.json, logo.svg, logo.png, icon.svg, apple-icon.png, favicon.ico, og-image.jpg`);
