/**
 * Language-neutral site data (contact details, links, image paths).
 * All translatable copy lives in /i18n/dictionaries.
 */

export const SITE = {
  founded: 2004,
  phoneDisplay: "+971 2 644 7891",
  phoneHref: "tel:+97126447891",
  email: "info@almursheduae.com",
  careersEmail: "hr@almursheduae.com",
  // PLACEHOLDER: office hours are not published. Hours offered in the appointment drawer (24h, Abu Dhabi time).
  appointmentHours: { monThu: [9, 10, 11, 12, 14, 15, 16], fri: [9, 10, 11] },
  // PLACEHOLDER: no WhatsApp number is published on the current site.
  // Using the office landline until the client confirms a WhatsApp Business number.
  whatsappNumber: "97126447891",
  mapUrl: "https://maps.app.goo.gl/zxnQoaoArvLxN8u6A",
  socials: {
    facebook: "https://www.facebook.com/almurshed.legal/",
    instagram: "https://www.instagram.com/almurshedlegal/",
    linkedin: "https://www.linkedin.com/company/al-murshed",
  },
  // Legal name as on the ISO 9001 and ICV certificates; office as in the company profile.
  legalName: "Al Murshid Legal Consultancy - L.L.C - O.P.C",
  address: {
    street: "Office 101, First Floor, Al Waqf Building, opp. Maha Arjaan, Hamdan Street",
    city: "Abu Dhabi",
    poBox: "52344",
    country: "AE",
  },
} as const;

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/$/, "");

export const whatsappLink = (message: string) =>
  `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(message)}`;

import statueFrames from "./statue-frames.json";

/**
 * The statue and certificates are the client's. The Why-us, Join-us and News Room photos are
 * free Unsplash stock (sources in the README). Team portraits are the client's (public/images/team, public/images/leadership).
 * A replaced photo gets a NEW file name, so no image cache keeps serving the old one.
 */
export const IMAGES = {
  // First frame of the client render (content-hashed filename, written by npm run statue-frames).
  statue: { src: statueFrames.still, width: statueFrames.crop.width, height: statueFrames.crop.height },
  // The Firm page, story: the same studio portrait as the homepage stats section (Abdullah Al Busaeedi), cropped 4:5.
  firmStory: { src: "/images/firm/abdullah-al-busaeedi-portrait.jpg", width: 1440, height: 1800 },
  // From the client's team photos (see lib/team.ts for everyone else).
  chairman: { src: "/images/leadership/fawaz-fawzi-shakra.jpg", width: 1120, height: 1400 },
  // The same photo with the backdrop removed, for the Chairman's Message: macOS Vision subject lift, its mask
  // smoothed (no stair-steps) and the edge colours freed of the grey backdrop, so it sits cleanly on light colours.
  chairmanCutout: { src: "/images/leadership/fawaz-fawzi-shakra-cutout-2.webp", width: 1120, height: 1400 },
  // Homepage stats section: the client's studio portrait of a team member in Emirati dress (replaces the
  // chairman's photo, at the client's request), centred on its own studio backdrop extended to 16:10:
  // head below the stats row, hands clasped near the bottom, centre clear of the service pins.
  // Plus an out-of-focus copy that fades in behind the stats and services.
  firmReveal: { src: "/images/firm/team-backdrop.jpg", blur: "/images/firm/team-backdrop-blur.jpg", width: 2560, height: 1600 },
  // Why choose us cards, in dictionary order (decorative: the card text carries the meaning).
  // The Firm page values cards (integrity, respect, commitment), in order: photos already in the project that
  // are not shown elsewhere on that page (Lady Justice with a gavel; a client meeting; signing a document).
  values: ["/images/news/dispute-resolution.jpg", "/images/join/careers.jpg", "/images/news/insurance-pension.jpg"],
  // Services page: one photo per service group, under the group's title (keyed by practice.groups[].id).
  // Decorative (the group text carries the meaning): Lady Justice with a gavel; a handshake; signing a document.
  serviceGroups: {
    advisory: "/images/news/dispute-resolution.jpg",
    corporate: "/images/why/integrity.jpg",
    notary: "/images/news/insurance-pension.jpg",
  } as Record<string, string>,
  why: ["/images/why/client-first.jpg", "/images/why/integrity.jpg", "/images/why/team.jpg", "/images/why/abu-dhabi.jpg"],
  // Join us panels, keyed by joinUs.items[].id.
  join: {
    careers: "/images/join/careers.jpg",
    internships: "/images/join/internships.jpg",
    graduates: "/images/join/graduates.jpg",
    partnerships: "/images/join/partnerships.jpg",
  } as Record<string, string>,
  insights: [
    "/images/news/insurance-pension.jpg",
    "/images/news/intellectual-property.jpg",
    "/images/news/dispute-resolution.jpg",
  ],
  // Supplied by the client. pdf = original document, linked from the certificate viewer.
  certificates: {
    "iso-9001": { src: "/images/certificates/iso-9001-2015.jpg", width: 1200, height: 1697, pdf: "/certificates/al-murshed-iso-9001-2015.pdf" },
    // The ICV score is removed from both files at the client's request (28 Nov 2026); the PDF is image-only so it cannot be read out.
    icv: { src: "/images/certificates/icv-certificate-2.jpg", width: 1200, height: 1699, pdf: "/certificates/al-murshed-icv-certificate-2.pdf" },
    // Landscape (rendered from the client's PDF, 18 Dec 2026); the card sizes it by width instead of height.
    "abu-dhabi-chamber": { src: "/images/certificates/abu-dhabi-chamber-membership.jpg", width: 1800, height: 1274, pdf: "/certificates/al-murshed-abu-dhabi-chamber-membership.pdf" },
    "arab-traffic-week": { src: "/images/certificates/arab-traffic-week-2017-plaque.jpg", width: 1200, height: 1663, pdf: "" },
  } as Record<string, { src: string; width: number; height: number; pdf: string }>,
  og: "/images/og-image.jpg",
  logo: "/images/logo.svg",
} as const;
