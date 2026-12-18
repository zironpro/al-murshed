# Al Murshed Legal Consultancy: Website Prototype (Phase 1)

An animated website demo for client approval: the homepage plus inner pages (The Firm, Services and 16 service pages, Join Us, News Room, Contact), **in English and Arabic (RTL)**.

**Stack:** Next.js 16 (App Router, every page static under `/en` and `/ar`) · Tailwind CSS v4 · GSAP 3 + ScrollTrigger + SplitText · Lenis smooth scroll · `next/image` · `next/font`

---

## Run it

Requires Node 20+ (tested on Node 24).

```bash
npm install
npm run dev          # http://localhost:3000  (→ redirects to /en)
```

Production build (what Vercel runs):

```bash
npm run build
npm run start
```

Other scripts:

| Script | What it does |
| --- | --- |
| `npm run lint` | ESLint |
| `npm run statue-frames -- <folder>` | Re-encodes the Lady Justice turntable, with its metallic gold grade, from a folder of transparent PNG frames (see "Lady Justice" below). |
| `npm run brand-assets` | Rebuilds every logo-derived file from `lib/logo-paths.json`: logo sprite, `logo.svg`/`logo.png`, favicon, app icons and the social share image. |

### Deploy to Vercel

1. Push this folder to a Git repo and click **Import Project** in Vercel (framework is auto-detected), or run `npx vercel` from this folder.
2. Optional environment variables:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical domain used in metadata, sitemap and JSON-LD, e.g. `https://almursheduae.com`. Falls back to the Vercel production URL. |
| `CONSULTATION_WEBHOOK_URL` | If set, every valid consultation request is POSTed here as JSON (Zapier, Make, a CRM, an email service…). If unset, the form validates and shows the success state but **does not deliver anywhere** (fine for the demo). |

> Tip: if the demo URL should not be indexed by Google while the old site is live, add a `noindex` rule in `app/robots.ts` for the preview deployment.

### Deploy to a VPS with Dokploy

The repo has a `Dockerfile` (Next.js standalone output on Node 24, non-root, port 3000), tested locally on 18 Dec 2026.

1. In Dokploy: **Create Application**, source **Git** (or the GitHub provider) → `https://github.com/zironpro/al-murshed.git`, branch `main`.
2. **Build type:** Dockerfile (path `Dockerfile`, context `.`).
3. **Build-time argument (optional):** `NEXT_PUBLIC_SITE_URL`. The Dockerfile defaults it to the live domain, `https://almuae.com` (live on the VPS since 18 Dec 2026); set it in Dokploy only to build for another domain. It is baked in at build time, so a change needs a rebuild.
4. **Environment (runtime, optional):** `CONSULTATION_WEBHOOK_URL` (see the table above).
5. **Domains:** add the domain, container port `3000`, HTTPS with Let's Encrypt. Point the domain's DNS A record at the VPS first.
6. **Deploy.** Turn on auto-deploy (GitHub provider or webhook) so each push to `main` redeploys.

To try the image locally: `docker build --build-arg NEXT_PUBLIC_SITE_URL=http://localhost:3002 -t almurshed-site . && docker run -p 3002:3000 almurshed-site`.

---

## Measured performance

Lighthouse 13, production build on localhost (headless Chromium):

| Page | Performance | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- |
| `/en` mobile | 94 | 100 | 100 | 100 |
| `/en` desktop | 100 | 100 | 100 | 100 |
| `/ar` mobile | 95 | 100 | 100 | 100 |
| `/en/the-firm` mobile | 94 | 100 | 100 | 100 |
| `/en/services/arbitration` mobile | 100 | 100 | 100 | 100 |
| `/ar/services` mobile | 100 | 100 | 100 | 100 |
| `/en/news-room` mobile | 95 | 100 | 100 | 100 |
| `/en/contact` desktop | 100 | 100 | 100 | 100 |

Home on mobile: LCP 1.1s (the headline) · TBT ~270ms · CLS 0. CLS is 0 on every page tested, Arabic included. On The Firm and News Room the LCP is a placeholder photo (~2.9s on simulated slow 4G). Expect slightly different numbers on Vercel's CDN, and re-check once the real photos are in.

What keeps it fast:
- **Hero text:** the headline and sub-line animate in with CSS timed to the intro, so they never wait for JavaScript.
- **Lady Justice:** she is drawn on a `<canvas>`, so she can't become a slow LCP element.
- **Statue frames:** the turntable frames only download on the visitor's first scroll, touch, mouse move or key press.
- **Logo:** it lives in one cached SVG sprite instead of inline markup.
- **Arabic font:** self-hosted and preloaded on Arabic pages only, so English pages never download it and Arabic text doesn't jump when the font arrives.
- **Inner-page copy:** loaded on the server only (`i18n/content`), so it never ships in the JavaScript bundle.

---

## Where things live

```
app/
  [lang]/layout.tsx     html lang/dir, fonts, metadata (hreflang, OG), header/footer, intro, cursor, WhatsApp
  [lang]/page.tsx       homepage: section order + LegalService JSON-LD
  [lang]/the-firm/      story, values, Why us, Chairman, Lawyers
  [lang]/services/      service index + case assessment; [slug]/ = the 16 service pages (+ Service JSON-LD)
  [lang]/join-us/       programmes, why join, apply
  [lang]/news-room/     articles with category filters (/news-room#legal etc.)
  [lang]/contact/       channels, office and hours, consultation form
  api/consultation/     form endpoint (validation + optional webhook)
  globals.css           theme tokens, Arabic @font-face, intro, hero load keyframes, accent words, spotlight, RTL rules
  robots.ts, sitemap.ts (every page × language), icon.svg, apple-icon.png
i18n/
  config.ts             languages (enabledLocales), direction, Intl locales
  dictionaries/en.ts    shared English copy: menus, homepage sections, forms, assessment, footer
  dictionaries/ar.ts    shared Arabic copy (same shape, type-checked against en)
  content/en.ts         English inner-page copy, incl. each service's overview and "How we help" list
  content/ar.ts         Arabic inner-page copy (same shape)
lib/
  site.ts               phone, email, socials, address, WhatsApp number, image paths
  services.ts           service list helpers: entry links and one record per service page
  team.ts               the legal team (38 people): EN/AR names, titles, departments
  routes.ts             localize("/the-firm#chairman") → "/en/the-firm#chairman", language-swap helper
  metadata.ts           per-page title, description, canonical, hreflang and Open Graph
  gsap.ts               plugin registration + shared media queries
  frame-sequence.ts     canvas player for the Lady Justice image sequence
  statue-frames.json    frame counts/sizes, resting pose, still image (written by statue-frames)
  logo-paths.json       the traced logo (vector paths; source for brand-assets)
  logo-meta.json        sprite URL + part boxes (generated; what components import)
components/
  layout/               Header, Footer, Intro + WhatsApp button (Chrome.tsx), Cursor
  motion/               ScrollReveals (data-reveal="words|fade|stagger"), Magnetic, Spotlight
  providers/            SmoothScroll (Lenis ↔ ScrollTrigger, anchor scrolling, scroll position on page change)
  sections/             HeroStatement, FirmReveal, PracticeAreas (Services), CaseAssessment, WhyUs, Chairman, Leadership,
                        TeamDirectory, Lawyers (homepage team), JoinUs, NewsRoom, NewsList, Consultation + ConsultForm, BookingDrawer,
                        CtaBand, Credentials
  ui/                   PageHero (inner-page header + breadcrumb JSON-LD), Portrait (gold-ring team photo), DisplayHeading (accent word in the logo
                        colour), Logo (lockup / mark / stacked / wordmark), Seal, primitives (PillLink, Eyebrow,
                        SectionShell), icons
public/
  frames/lg|sm/         Lady Justice turntable frames (WebP with transparency)
  brand/                logo sprite (content-hashed)
  images/               statue still (hashed), stock photos (firm/, why/, join/, news/), certificates/,
                        people/ (team portraits), leadership/ (studio portraits), logo.svg/png, og-image.jpg
  fonts/                IBM Plex Sans Arabic (Arabic glyphs, 400–700, SIL Open Font License)
scripts/                encode-statue-frames, brand-assets
```

**Editing copy:** shared text (menus, homepage, forms, footer) is in `i18n/dictionaries/en.ts` and `ar.ts`; inner-page text is in `i18n/content/en.ts` and `ar.ts`. In headings, wrap a word in `*asterisks*` to set it in the logo colour, e.g. `["Trusted", "*guidance*"]`. Menu links in the dictionaries are written without the language (`"/the-firm#chairman"`) and get `/en` or `/ar` added automatically.

### Pages

| URL (also under `/ar`) | Content |
| --- | --- |
| `/en` | Homepage |
| `/en/the-firm` | Story and stats, values (integrity, respect, commitment), certifications, Why choose us, Chairman's message, the full team directory (`#team`) |
| `/en/services` | The client's service list (22 services in three groups), each group with a photo under its title (`components/ui/ServiceGroupPhoto.tsx`, photos in `IMAGES.serviceGroups` in `lib/site.ts`: Lady Justice, a handshake, signing a document, all already used elsewhere on the site; the homepage Services section shows the same photos), case assessment |
| `/en/services/<service>` | Overview, "How we help", our approach, a sticky booking card, related services. "Book an Appointment" opens the appointment drawer with the service selected. The notary page lists its seven services, each with its own anchor (`/services/notary#powers-of-attorney`). |
| `/en/join-us` | The four programmes, why join, apply by email |
| `/en/news-room` | Articles with category filters; `#legal`, `#business`, `#articles` or `#publications` in the URL opens a category |
| `/en/contact` | Call, email, WhatsApp, careers, office address and hours, consultation form |

Navigation between pages is client-side (no full reload); each new page starts at the top, or at its `#section` when the link names one. Header pills, mega menus, the mobile menu, the footer, the service pins in the homepage stats section and the service cards all link to these pages. The intro plays once per browser session.

### Languages

English (`/en`) and Arabic (`/ar`) are both live. The عربي / EN toggle switches to **the same page** in the other language, and every page has hreflang tags and a sitemap entry in both languages.

The Arabic version is fully RTL:
- Mirrored layout with logical spacing.
- Arabic fonts: Alexandria for headings (h1–h4, client's choice) and IBM Plex Sans Arabic for text, both self-hosted (Arabic glyphs only) in `public/fonts` and preloaded on Arabic pages only.
- Arabic headings get a deeper reveal mask than English ones, so hamzas, shaddas and the dots below letters such as ي are never clipped (`DisplayHeading`).
- The horizontal scroll runs in reverse.
- No letter-spacing or italics on Arabic text.

**Arabic review (20 Nov 2026).** The firm's legal translator reviewed every Arabic screen ("Al Murshed Website Arabic Review – Final", 56 slides) and the suggested wording is applied throughout: menus, hero, stats, case assessment ("حدّد الخدمة المناسبة"), Why us, certifications, chairman's message, team, booking, consultation form, footer, The Firm, Join Us, News Room and every service page. The reviewer's spelling is used throughout (for example «موعدًا», tanween before the alif). Not applied:
- the "اقرأ المقال" button (there are no article pages yet, so the cards still say the full article is coming soon);
- slides on services that are no longer offered (financial crime, insurance, criminal defence, employment, personal status: see "Services");
- where the review renamed a service that the client's service list names differently, the service list wins (القانون الدولي والتنازع القانوني, الأعمال العائلية, الخدمات التجارية وقانون الشركات).

**To take Arabic offline again:** set `enabledLocales` in `i18n/config.ts` to `["en"]` and rebuild. `/ar` URLs then redirect to `/en` and the toggle, hreflang tags and sitemap entries disappear.

---

## Design

The first draft followed the reference site closely. This version, updated with the client's feedback, makes the identity the firm's own.

- **Hero built on the name:** *Al Murshed* means "the guide", so the hero reads **"TRUSTED GUIDANCE THROUGH UAE LAW"**, one word in the logo colour, in the same plain type as the rest of the headline. The sub-line is the client's wording ("Since 2004, Al Murshed has provided trusted legal guidance and strategic counsel…"), with two CTAs: "Book an Appointment" and "Assess my case" (the latter is in the menu on mobile).
- **Lady Justice in polished gold:** the render is regraded to a metallic gradient built around the logo colour. Large, on a clean background; on desktop she turns gently toward the cursor and scrolling turns her fully to profile, with the logo's المرشد calligraphy revealed behind her. **للاستشارات القانونية** sits beneath it, small and solid bronze, under the right-hand (starting) end of the word, so the statue never covers it.
- **UAE flypast:** after the headline settles, a formation of four jets climbs across the hero trailing smoke in the flag colours (red, green, white, black), passing behind the headline and the statue. It flies right-to-left in Arabic, replays when you return to the hero (at most every 20 s) and is off for reduced motion. `components/motion/FlyPast.tsx`, one canvas, no images or libraries.
- **The Firm:** every service page floats over the photo as a pin with a short label (`short` in `practice.groups`), each linking to its page.
- **Certified & recognised:** the firm's ISO 9001:2015, ICV and Abu Dhabi Chamber membership certificates and its Arab Traffic Week 2017 award, framed like documents on a wall, with a full-screen viewer.
- **Inner pages:** a shared header with breadcrumb, an oversized title and a faint outlined المرشد watermark, closing with a dark "Speak to a consultant" band.
- **Mega menus on every tab** (Home, The Firm, Services, Join Us, News Room, Contact), with an accordion version on mobile. Clicking a tab opens its page; the chevron opens the menu. Menu content is in `nav.mega` in the dictionaries; `#book` as a link opens the appointment drawer.
- **Book an Appointment:** see below.
- **Join Us:** four expanding panels (Careers at Al Murshed, Internships & Paralegals, University Students & Graduates, Academic Partnerships). "Apply" opens an email to hr@almursheduae.com.
- **Micro-interactions (desktop):**
  - Magnetic CTAs.
  - A cursor-following light on service and "why" cards.
  - A cursor that becomes a "View" disc over service cards.

### Palette (tokens in `app/globals.css`)

The accent matches the logo; it replaces the brief's original #6B4A2B / #8A6239.

| Token | Value | Use | Contrast |
| --- | --- | --- | --- |
| `bronze` / `brand` | **#8C621E** | buttons, accents, logo | ivory text on it 4.9:1 · as text on the page 4.6–4.9:1 |
| `bronze-hover` | **#75511A** | hover (darker so button text stays readable) | ivory text 6.5:1 |
| `gold` | **#CCA25F** | accents on dark sections | on charcoal 7.1:1 |
| `charcoal` | #1E1E1E | text, dark sections | |
| background | #EDECE9 → #F5F4F1 | page gradient | |

All pairings pass WCAG AA.

### Animation map

| Section | Desktop (≥1024px) | Mobile / tablet | Reduced motion |
| --- | --- | --- | --- |
| Intro | CSS: logo fades in, curtain slides away (1.2s total) | same | skipped |
| Hero | Eyebrow, then words slide up; two-line sub-line; Lady Justice rises (CSS, 1.4s); seals pop in last; statue turns toward the cursor; jet flypast with UAE-flag smoke | same, no cursor turn; flatter flight path | static, no flypast |
| Statue | **Pinned**: hero copy lifts away; the statue **turns from front-facing to profile** (scroll-scrubbed frames) while it moves up and scales; المرشد + للاستشارات القانونية wipe in right-to-left behind her | No pin; calligraphy wipes in after load, the statue turns as the hero scrolls away | static |
| The Firm | **Pinned** `clip-path: circle()` reveal from the logo badge, count-up stats, the 16 service pages as pins with parallax | Pinned, shorter; pins form a cloud over the photo | photo shown, no clip |
| Services | Cards stagger in; hover lifts, turns bronze and shows a cursor-following light; cursor becomes a "View" disc; clicking a card opens that service's page | same (no hover effects) | static |
| Case assessment | Step transitions slide (direction flips in RTL); urgency meter and results animate in | same | instant |
| Why choose us | **Pinned horizontal scroll** of photo cards with progress bar; numbers and photos pan in parallax | Vertical stack of photo cards, fade up | vertical stack |
| Chairman | A warm sand panel rises, «المرشد» in outline is written in behind his head from right to left, the chairman (backdrop removed) steps up into place and the quote badge lands; the letter's opening line reveals line by line (SplitText masks), the other paragraphs fade in; on desktop his photo stays in view while the letter is read | same | static |
| Our people / leadership / team directory | Leadership portraits stagger in; portraits zoom gently on hover; directory cards fade up when a department filter changes | same | static |
| News Room | Stagger in | same | static |
| Join Us | Four photo panels; the active one expands and its photo turns from grey to colour (wide screens) | stacked, all open, photo banner on each | static |
| Inner pages | Title words rise in with CSS (no JS wait); service rows fill bronze on hover; sections fade and stagger in | same | static |
| Global | Lenis smooth scroll (tuned to follow the wheel closely: `lerp 0.16`; pinned scrubs at 0.3–0.4s), cursor dot with labels, magnetic CTAs, glass header, mega menus, active nav pill | native touch scroll, no cursor or magnetism | native scroll |

---

## Services

The services follow the client's list ("Al Murshed Legal Service Website Page", EN + AR), in its three columns and order:

| Group | Services | Pages |
| --- | --- | --- |
| Legal Advisory, Mediation and Representation | courts · arbitration courts and tribunals · committees and authorities · international law and conflict of laws · legal advice · management and settlement of disputes · negotiation and mediation | one page each |
| Corporate and Commercial Matters | company formation and licensing · commercial services and company law · capital markets · construction · IP and trademarks · banking and finance · corporate matters, M&A · family businesses | one page each |
| Notary Public and Accredited Attestation Services | company formation agreements · general assembly minutes · board or partner resolutions · powers of attorney · contracts · signatures · declarations and undertakings | one page (`/services/notary`), one anchor per service |

- **Data:** `practice.groups` in both dictionaries (names, one-liners, `short` pin labels); a group with `page` is a single page. `lib/services.ts` turns this into links (`entryHref`) and pages (`servicePages`). Page copy is `service.items` in `i18n/content/*`.
- **Mega menu:** three columns, one per group, each headed by the group name (linking to `/services#<group>`), with the "Not sure which service?" card beside them. Mobile: the same groups in the Services accordion.
- **Removed** (not in the client's list): Financial Crime, Insurance Law, Criminal Defense, Employment & Incentives and Family Law. Their topics now sit in Court representation (criminal, labour and personal status cases) and Legal advice (personal status, employment, insurance and compliance advice); the case assessment points to those pages.
- **Forms:** the booking drawer and consultation form list one option per page (the notary services are one option).

## Certifications ("Certified & recognised")

`components/sections/Credentials.tsx` appears on the homepage (after Why choose us) and on The Firm (`#certificates`). It shows the client's real documents as framed cards; clicking one opens a full-screen viewer with the details, previous / next (arrow keys too) and a link to the original PDF.

| Item | Details | Files |
| --- | --- | --- |
| ISO 9001:2015, Quality Management System | Otabu Certification (SCC accredited) · no. 1228Q223024 · certified since Dec 2024 · **valid until 27 Dec 2027** · scope: legal activities and advisory services | `public/images/certificates/iso-9001-2015.jpg`, `public/certificates/al-murshed-iso-9001-2015.pdf` |
| In-Country Value (ICV) certificate | UAE National ICV Programme, verified by Forvis Mazars · no. 152210 · **valid until 21 May 2027** · the ICV score is removed from the image and the PDF at the client's request (the PDF is image-only) | `public/images/certificates/icv-certificate-2.jpg`, `public/certificates/al-murshed-icv-certificate-2.pdf` |
| Abu Dhabi Chamber membership certificate | Abu Dhabi Chamber of Commerce and Industry · membership no. 125335 · member since 3 Feb 2002 · issued 20 Jul 2026 · **valid until 11 Aug 2027** · activity: legal consultancy offices · the only landscape document, so its card sizes it by width (added 18 Dec 2026) | `public/images/certificates/abu-dhabi-chamber-membership.jpg` (rendered from the PDF) · `public/certificates/al-murshed-abu-dhabi-chamber-membership.pdf` |
| The Arab Traffic Week 2017 | Recognition plaque from the UAE Ministry of Interior and SAAED Association (clean photo of the whole plaque, page 1 of the client's "SAAED Association" PDF) | `public/images/certificates/arab-traffic-week-2017-plaque.jpg` |

The text is in `credentials` in both dictionaries; image sizes and PDF paths are in `IMAGES.certificates` (`lib/site.ts`). The hero's ISO and ICV seals and the footer badges link to this section, and the homepage JSON-LD lists the certifications (`hasCredential`), the Chamber membership (`memberOf`) and the award. A card can override the viewer's "Certificate no." and "Certified since" labels with `numberLabel` / `sinceLabel` (the Chamber card uses "Membership no." and "Member since"). Four cards sit in one row from 1280 px, two by two below that.

> **On renewal:** replace the image and PDF (same file names) and update the dates and numbers in `credentials`. The cards show "Valid until …", so an expired date would be visible.

---

## Case assessment ("Know your case")

`components/sections/CaseAssessment.tsx` sits after Services on the homepage and on `/services`. It is a 4-step tool:
1. Who needs help?
2. What is the matter about?
3. What is happening now? (multi-select)
4. When is the next key date?

It returns:
- an urgency level (**Planning / Moderate / High / Critical**) with an animated meter;
- the matching service, linked to its page;
- a recommended next step (Critical shows "Call now");
- a checklist of documents to prepare.

"Book with this summary" opens the appointment drawer with the service and summary filled in, and "Send on WhatsApp" sends the summary instead. Everything runs in the browser; nothing is sent until the visitor books.

**Scoring:** the situation weights plus the date weight; the weights are in the dictionaries.

| Level | Rule |
| --- | --- |
| Critical | police involved, **or** score ≥ 9, **or** key date within 48h with score ≥ 6 |
| High | score ≥ 5 |
| Moderate | score ≥ 2 |
| Planning | otherwise |

> Have the client review the questions, wording, document checklists and thresholds before launch.

---

## Book an Appointment

`components/sections/BookingDrawer.tsx` is a slide-over drawer opened by every "Book an Appointment" button, any element with `data-book`, or an `am:book` event. Three steps, with a live summary panel:
1. Service and meeting type (office, video or phone).
2. Date and time on a calendar, in Abu Dhabi time. Weekends and past days are disabled; today only offers times at least 2 hours away.
3. Contact details.

It ends with a confirmation and an **Add to calendar** (.ics) file. Requests go to `/api/consultation` (with `kind: "appointment"`, date, time and mode).

> **It is a request, not a confirmed booking.** Times are not checked against a real diary, and without `CONSULTATION_WEBHOOK_URL` nothing is delivered. The offered hours are placeholders (`SITE.appointmentHours` in `lib/site.ts`: Mon–Thu 9–12 and 2–4, Fri 9–11). For true availability, connect a calendar in phase 2.

---

## Lady Justice

The statue is the client's turntable render (`Lady Justice (1).mov`: 1080×1920, 30 fps, 100 frames, Apple "Animation" codec with transparency). Browsers can't scrub a transparent video smoothly, so it ships as an image sequence drawn on a `<canvas>`:

- **Desktop / tablet (≥768px):** 50 frames at 716×1156, WebP with transparency, 2.44 MB total.
- **Mobile:** 26 frames at 508×820, 1.09 MB total.
- **Metallic gold grade:** a gradient map around the logo colour, applied by the encode script (`--no-grade` to skip it).
- **Resting pose:** the frame 8% into the turn (`base` in `lib/statue-frames.json`). It loads immediately and is drawn on the canvas.
- **The rest of the turn:** streams in coarse-to-fine on the visitor's first interaction (or after 3.5s idle). Until a frame arrives, the nearest loaded one is shown.
- **Reduced motion and Save-Data visitors:** they get the resting pose only and never download the sequence.
- **Without JavaScript:** a `<noscript>` image (`public/images/lady-justice.<hash>.png`) shows instead. The hashed filename means no cache can serve an old version.

To swap in a new or final render:

```bash
# 1. Export transparent PNG frames. macOS can no longer decode the "Animation" codec, so use ffmpeg:
ffmpeg -i "Lady Justice.mov" -pix_fmt rgba /tmp/lj/f%03d.png
# 2. Crop, resize and encode both sets, update the still and the manifest (optionally --base=0.08):
npm run statue-frames -- /tmp/lj
```

The script finds the statue's bounding box across all frames automatically. Exporting as **ProRes 4444** or a **PNG sequence** avoids the codec problem. A re-export with the statue filling more of the frame (or at 2160×3840) would look sharper on retina screens when scaled 1.3× in the pinned section.

---

## Logo

The client's logo (supplied as a 1254×1254 JPG) is traced to vector and split into three parts: emblem (scales, pen nib and book), Arabic wordmark and English wordmark. The brand colour sampled from it is **#8C621E**.

- **Header and mobile menu:** emblem + stacked Arabic/English wordmarks (mirrored in RTL; gold/ivory on the dark menu).
- **Intro:** the full stacked logo as supplied.
- **The Firm badge:** the emblem.
- **Hero eyebrow:** the emblem.
- **Statue section:** the Arabic wordmark, outlined, behind Lady Justice.
- **Footer:** the lockup, plus a giant outlined wordmark in the logo's own letterforms (English on `/en`, Arabic on `/ar`).
- **Generated by `npm run brand-assets`:** favicon, app icons, `logo.svg`/`logo.png` and the social share image.

The parts live in one content-hashed SVG sprite referenced with `<use>`, so the logo is downloaded once and recoloured with CSS.

> For pixel-perfect print/brand use, ask the client for the **original vector file** (AI / EPS / SVG / PDF), then replace `lib/logo-paths.json` and run `npm run brand-assets`.

---

## Placeholders to collect from the client

### Images (drop-in replacements: keep the file names, or change paths in `lib/site.ts`)

| # | File | Exact size | Notes |
| --- | --- | --- | --- |
| ✓ | The Firm page, story photo | Done | The client's studio portrait of Abdullah Al Busaeedi (`firm/abdullah-al-busaeedi-portrait.jpg`, 4:5), the same photo as the homepage stats section. The stock model photo is gone. |
| ✓ | Team and chairman portraits | Done | The client's photos (see "Team"). |
| ✓ | News Room covers, Why choose us, Join Us | Done | Stock photos (see "Stock photos"). |
| ✓ | Hero seals | Done | Now the firm's real ISO 9001:2015 and ICV certifications plus "Est. 2004" (`hero.badges`). The ring text is Latin in both languages because Arabic letters can't join around a circle; screen readers hear the localized `label`. |
| ✓ | Certificates | Done | ISO 9001:2015, ICV, the Abu Dhabi Chamber membership and the Arab Traffic Week 2017 plaque (see "Certifications"). **To check with the client:** the Chamber certificate gives membership since Feb 2002, but the hero says "Est. 2004". |
| ✓ | Lady Justice | Done | From the client's render (see above). |
| ✓ | Logo, favicon, icons, `og-image.jpg` | Done | Traced from the client's JPG; social image generated from it. |

### Content to confirm

| Item | Current value | Where |
| --- | --- | --- |
| Stats | 25+ years · 500+ corporate clients · 10K+ cases (client's figures, 28 Nov 2026; the Arabic shows 10K+ too, not 10,000, at the client's request, 1 Dec 2026). The copy elsewhere still says "over 20 years", which matches the 2004 founding | `firm.stats` in both dictionaries |
| Hero, The Firm and Services intro copy | Client's wording from feedback round 2; hero subheading "Legal insight. Business instinct." (28 Nov 2026), Arabic «بصيرة قانونية. فطنة تجارية.» to be confirmed | `hero.sub`, `firm`, `practice.intro` |
| Case assessment | Questions, document checklists, urgency thresholds | `assessment` |
| Chairman | Fawaz Fawzi Shakra, Founder & Chairman. His short bio (from the company profile) was dropped when the client supplied the full letter | `chairman` in both dictionaries |
| Chairman's message | The client's letter (30 Nov 2026), five paragraphs in English and Arabic; the first is set large | `chairman.message` |
| WhatsApp number | None published; using the office line **+971 2 644 7891** | `lib/site.ts → whatsappNumber` |
| Office hours | Placeholder: Mon–Thu 9:00–17:00, Fri 9:00–12:00 on the Contact page, and appointment times in the drawer | `contact.hours` in `i18n/content/*`, `SITE.appointmentHours` in `lib/site.ts` (keep them in step) |
| Service page copy | Overviews and "How we help" lists written for the demo; **the firm should review each service for accuracy** | `service.items` in `i18n/content/*` |
| The Firm story and values, Join Us "why join" | Written for the demo from the firm's stated values. The story headline is the client's (1 Dec 2026): "Deeply Rooted in the UAE. Grounded in Legal Excellence." / «متجذّرون في دولة الإمارات العربية المتحدة، وراسخون في التميّز القانوني.» | `firm`, `join` in `i18n/content/*` |
| Join Us copy | Summarised from the old careers pages. Internship duration was blank there; "Academic Partnerships" replaces "University Cooperation" | `joinUs` |
| News Room | 3 real headlines, no article pages yet (cards say "Full article coming soon"). Categories assigned for the demo: 2 Legal News, 1 Article; Business News and Publications are empty | `insights` in the dictionaries, `news.types` in `i18n/content/*` |
| Arabic firm name | "المرشد للاستشارات القانونية" | `ar.ts → brand` |
| Arabic copy | Draft translation of every page; **needs review by a native legal translator before launch** | `i18n/dictionaries/ar.ts`, `i18n/content/ar.ts` |
| Team names and titles | From the company profile, in English and Arabic. Arabic titles use the feminine form for women (the profile sometimes uses the masculine). | `lib/team.ts` |
| Services | The client's list ("Al Murshed Legal Service Website Page", 20 Nov 2026): three groups, names in EN and AR as supplied. One-liners and the pages for the four new services (court representation, committees & authorities, legal advice, company formation) were written for the demo | `practice.groups`, `service.items` |
| "Why choose us" points | Drawn from the firm's stated values | `why.items` |
| Insights dates | The current site shows conflicting dates; the homepage dates are used | `insights.items` |
| Privacy Policy / Disclaimer | Links are `#`; pages still needed | `components/layout/Footer.tsx` |
| Terms & Conditions | The booking drawer and the consultation form require ticking "I agree to the Terms & Conditions and the Privacy Policy" (the API rejects requests without it and passes `termsAccepted` on). **A Terms & Conditions page is still needed** to link from it | `booking.terms`, `consult.form.terms`, `app/api/consultation/route.ts` |
| Form destination | Email address or CRM for consultation requests | `CONSULTATION_WEBHOOK_URL`, or `app/api/consultation/route.ts` |
| Production domain | For canonical URLs and hreflang | `NEXT_PUBLIC_SITE_URL` |
| Office address | Office 101, First Floor, Al Waqf Building, opp. Maha Arjaan, Hamdan Street, Abu Dhabi, P.O. Box 52344, as in the company profile and confirmed by the client (the certificates say Office 104). Shown in the footer, contact page, header menu, booking drawer and JSON-LD. **Check the Google Maps link still points to this building.** | `lib/site.ts → address, mapUrl`, `footer.address`, `footer.poBox` |
| Legal name | "Al Murshid Legal Consultancy – L.L.C – O.P.C" is in the JSON-LD (`legalName`); the visible brand stays "Al Murshed". Add it to the footer if the client wants it shown. | `lib/site.ts → legalName` |

### Stock photos

Free photos from Unsplash (Unsplash License: free for commercial use, no attribution required). Cropped and compressed into the project; a replacement should get a **new file name** so no image cache keeps the old one.

| File | Source |
| --- | --- |
| `why/client-first.jpg` | https://unsplash.com/photos/4Rvy2Nz6RyE |
| `why/integrity.jpg` | Unsplash `photo-1521791136064-7986c2920216` (images.unsplash.com) |
| `why/team.jpg` | https://unsplash.com/photos/Qzw2nMdXMMQ |
| `why/abu-dhabi.jpg` | https://unsplash.com/photos/M1-UbeVNQPA |
| `join/careers.jpg` | https://unsplash.com/photos/pg2eJwNVpvY |
| `join/internships.jpg` | https://unsplash.com/photos/zQXdDfmkevA |
| `join/graduates.jpg` | https://unsplash.com/photos/hpRGrfOIybc |
| `join/partnerships.jpg` | https://unsplash.com/photos/LscaHTQsmIY |
| `news/insurance-pension.jpg` | Unsplash `photo-1450101499163-c8848c66ca85` (images.unsplash.com) |
| `news/intellectual-property.jpg` | https://unsplash.com/photos/fNguAaGEP_E |
| `news/dispute-resolution.jpg` | https://unsplash.com/photos/YFz39MOmxnQ |

The Firm page's story block now shows the client's portrait of Abdullah Al Busaeedi (the same photo as the homepage stats section), so the site no longer uses a stock model photo.

### Team

The legal team (38 people in three departments: leadership, advocates and legal consultants; 37 from the company profile and Yasser Abu Baker, added from the client's sheet on 9 Dec 2026) is in `lib/team.ts`, with English and Arabic names and titles exactly as the profile gives them. The finance, operations and client-support teams were removed at the client's request (their photos are no longer in the site), and so were Maha Al Hosani (7 Dec 2026) and Ali Hussein and Mohamed Mahr (18 Dec 2026). Hager Faisal's title is Legal Consultant (changed from Legal Assistant at the client's request, 18 Dec 2026). Portraits are cropped square and shown round in a gold ring (as in the profile) from `public/images/team/<slug>.jpg`.

**Studio portraits.** The chairman, Dr. Badereldin Elhadi, Haissam Hijazi, Yassir Attia and Kamel Nemer have studio photos (grey backdrop) from the client. Each is in `public/images/leadership/` twice: `<slug>.jpg` (full 4:5 portrait, 1120 × 1400) and `<slug>-square.jpg` (600 × 600 crop for the round portraits). `STUDIO` in `lib/team.ts` lists them; the photo files were unnamed, so they were matched by face.

**The chairman's photo is also used in these ways:**
- `leadership/fawaz-fawzi-shakra-cutout-2.webp`: the same photo with the backdrop removed (macOS Vision "lift subject"), rebuilt on 23 Nov 2026 so it sits cleanly on light colours: the mask is smoothed (Vision's mask is coarse and left stair-steps along the shoulders) and the edge colours are recomputed from the original photo with the grey backdrop taken out. Used in the Chairman's Message, on a warm sand panel with a quote badge (the client did not like the earlier dark arch). Behind his head, «المرشد» is drawn in outline only (the client's request, 1 Dec 2026, after the filled calligraphy was taken out).
- `leadership/fawaz-fawzi-shakra.jpg` stays the portrait in the homepage JSON-LD (`founder.image`).

**Homepage stats section background.** `firm/team-backdrop.jpg` (2560 × 1600) is the client's studio portrait of Abdullah Al Busaeedi (Lawyer | Private Notary | Mediator) in a white kandura and ghutra (`1M2A0034`, 3840 × 5760), sent on 23 Nov 2026 to replace the chairman there; the alt text (`firm.backdropAlt`) names him. The photo keeps its own pixels and its plain taupe studio backdrop is continued outward to 16:10, with the far sides evened out and a fine dither against banding. His head sits just below the stats row, his clasped hands near the bottom, and the centre stays clear of the service pins. As before, the section opens onto the sharp photo, then `firm/team-backdrop-blur.jpg` (1280 × 800) fades in behind the stats and services. On screens wider than 16:10 the crop comes off the bottom (his hands).

**Order:** the chairman, then Haissam Hijazi (Chief Executive Officer), then Dr. Badereldin Elhadi and Yassir Attia, as the client asked. The order of `TEAM` in `lib/team.ts` drives the homepage and the directory; `FEATURED` in `lib/team.ts` lists the same order separately.

- **Homepage, "Meet our people":** the leadership team (the chairman has his own section) and a link to the full directory.
- **The Firm, `#chairman`:** the chairman's message with his studio portrait (also on the homepage).
- **The Firm, `#leadership`:** "Leadership & senior counsel": the other four studio portraits, large, with names and titles (`components/sections/Leadership.tsx`; the list is `FEATURED` in `lib/team.ts`).
- **The Firm, `#team`:** the advocates and legal consultants grouped by department, with department filters (the leadership, and anyone in `FEATURED` such as Kamel Nemer, are left out here because they have their own sections above, at the client's request). An incomplete last row is centred.
- **Studio photos for everyone (7 Dec 2026):** the client did not like the white-background passport-style photos, so every advocate and consultant now has a portrait from the firm's studio shoot (dark brown backdrop, folder "Active Employees ( Al Murshed Legal Consultancy )"). The files were unnamed WhatsApp images, so each was matched by face to the person's earlier photo. Each crop is 600 × 600 and framed like the leadership squares (face 47% of the crop width, centred), so all the round portraits line up. The old white-background photos are no longer in the site.
- **Confirmed by the client (their sheet, 7 Dec 2026):** every face match, with one correction: Karam Shakra is `5.28.03 PM` and Mahmoud Abo Omar is `4.49.20 PM` (they had been swapped). Their photos are `karam-shakra-2.jpg` and `mahmoud-abo-omar-2.jpg`; the `-2` keeps image caches from showing the old ones (see `PHOTO_FILE` in `lib/team.ts`).
- **Added from the client's sheet (9 Dec 2026):** Yasser Abu Baker, Legal Consultant (N-14, `WhatsApp Image 2026-12-02 at 5.33.43 PM (1).jpeg`). The client sent English only, so his Arabic name (ياسر أبو بكر) is our transliteration, to confirm. Ali Hussein (N-02) and Mohamed Mahr (N-34) were added the same day and removed on 18 Dec 2026 at the client's request. The four leadership photos in the folder are the ones already used, and `11.34.58 AM (4)` (N-38) is a copy of Mohamed Al Jassasi's.
- **To add or change someone:** add a 600 × 600 head-and-shoulders JPG to `public/images/team/` (framed like the others) and a line in `lib/team.ts`. Give a replaced photo a new file name so no image cache keeps the old one.

Supplied directly by the client: the Lady Justice render, the logo, the round-2 copy, the ISO 9001:2015, ICV and Abu Dhabi Chamber certificates, the Arab Traffic Week 2017 plaque photo, the team photos and the company profile.

Real content already used from almursheduae.com: founding year (2004), address, phone, email, Google Maps link, social profiles (Facebook, Instagram, LinkedIn), the original 17 services (since replaced by the client's service list), team names, careers programmes, and the latest Legal News headlines. No links lead back to the old website.
