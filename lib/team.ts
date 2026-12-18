/**
 * The Al Murshed team, as listed in the firm's company profile, plus one person from the client's sheet (names, titles and departments
 * in English and Arabic). Photos: public/images/team/<slug>.jpg, 600 × 600 head-and-shoulders crops from
 * the firm's studio shoot (dark backdrop; they replaced the white-background passport-style photos, 7 Dec 2026).
 * Arabic titles use the feminine form for women.
 */
import type { Locale } from "@/i18n/config";

// The firm's finance, operations and client-support teams are not shown on the site (client's request).
export type TeamGroup = "leadership" | "advocates" | "consultants";
type Text = Record<Locale, string>;
export type Member = { slug: string; group: TeamGroup; name: Text; title: Text };

export const TEAM_GROUPS: { id: TeamGroup; label: Text }[] = [
  { id: "leadership", label: { en: "Executive & Legal Leadership", ar: "القيادة التنفيذية والقانونية" } },
  { id: "advocates", label: { en: "Advocates & Litigation", ar: "المحامون وفريق التقاضي" } },
  { id: "consultants", label: { en: "Legal Consultants", ar: "المستشارون القانونيون" } },
];

const LC = { en: "Legal Consultant", ar: "مستشار قانوني" };
const LC_F = { en: "Legal Consultant", ar: "مستشارة قانونية" };
const SLC = { en: "Senior Legal Consultant", ar: "مستشار قانوني أول" };
const LAWYER = { en: "Lawyer", ar: "محامٍ" };
const LAWYER_F = { en: "Lawyer", ar: "محامية" };

const m = (slug: string, group: TeamGroup, en: string, ar: string, title: Text): Member => ({ slug, group, name: { en, ar }, title });

export const TEAM: Member[] = [
  m("fawaz-fawzi-shakra", "leadership", "Fawaz Fawzi Shakra", "فواز فوزي شقرة", { en: "Founder & Chairman", ar: "المؤسس ورئيس مجلس الإدارة" }),
  // Order as the client asked: the chief executive straight after the chairman.
  m("haissam-hijazi", "leadership", "Haissam Hijazi", "هيثم حجازي", { en: "Chief Executive Officer", ar: "الرئيس التنفيذي" }),
  m("badereldin-elhadi", "leadership", "Dr. Badereldin Elhadi", "الدكتور بدر الدين الهادي", {
    en: "General Manager & Senior Legal Consultant",
    ar: "المدير العام ومستشار قانوني أول",
  }),
  m("yassir-attia", "leadership", "Yassir Attia", "ياسر عطية", SLC),

  // Designation as supplied by the client (23 Nov 2026).
  m("abdullah-al-busaeedi", "advocates", "Abdullah Al Busaeedi", "عبدالله البوسعيدي", { en: "Lawyer | Private Notary | Mediator", ar: "محامٍ | كاتب عدل | وسيط" }),
  m("alia-abdullah", "advocates", "Alia Abdullah", "علياء عبدالله", LAWYER_F),
  m("khalid-atiq-almarri", "advocates", "Khalid Atiq Almarri", "خالد عتيق المري", LAWYER),
  m("majed-almarzooqi", "advocates", "Majed Almarzooqi", "ماجد المرزوقي", LAWYER),
  m("mohamed-al-jassasi", "advocates", "Mohamed Al Jassasi", "محمد الجساسي", LC),

  m("eman-ali-mohamed", "consultants", "Eman Ali Mohamed", "إيمان علي محمد", { en: "Senior Legal Consultant", ar: "مستشارة قانونية أولى" }),
  m("raad-alqudah", "consultants", "Raad Alqudah", "رعد القضاة", SLC),
  m("hany-abdelhamid-ali", "consultants", "Hany Abdelhamid Ali", "هاني عبدالحميد علي", SLC),
  m("kamel-nemer", "consultants", "Kamel Nemer", "كامل نمر", SLC),
  m("elsaddig-bashar", "consultants", "Elsaddig Bashar", "الصادق بشار", SLC),
  m("mahmoud-abo-omar", "consultants", "Mahmoud Abo Omar", "محمود أبو عمر", LC),
  m("omar-elabrashy", "consultants", "Omar Elabrashy", "عمر الابراشي", LC),
  m("kamalalludin-ali", "consultants", "Kamalalludin Ali", "كمال الدين علي", LC),
  m("akram-al-najjar", "consultants", "Akram Al Najjar", "أكرم النجار", LC),
  m("allan-batta", "consultants", "Allan Batta", "ألان بطا", LC),
  m("sameh-ahmed", "consultants", "Sameh Ahmed", "سامح أحمد", LC),
  m("hesham-mahrous", "consultants", "Hesham Mahrous", "هشام محروس", LC),
  m("karam-shakra", "consultants", "Karam Shakra", "كرم شقرة", LC),
  m("mohamed-elhag", "consultants", "Mohamed Elhag", "محمد الحاج", LC),
  m("nasser-mahmoud", "consultants", "Nasser Mahmoud", "ناصر محمود", LC),
  m("ahmed-hakim", "consultants", "Ahmed Hakim", "أحمد حكيم", LC),
  m("fawzy-shakra", "consultants", "Fawzy Shakra", "فوزي شقرة", LC),
  m("youssef-abdel-razek", "consultants", "Youssef Abdel Razek", "يوسف عبد الرازق", LC),
  m("ayham-lountesh", "consultants", "Ayham Lountesh", "أيهم لونتش", LC),
  m("vinayak-prasad", "consultants", "Vinayak Prasad", "فيناياك براساد", LC),
  // Added from the client's sheet (N-14), name and title sent on 9 Dec 2026; not in the company profile.
  // Ali Hussein (N-02) and Mohamed Mahr (N-34) were added the same day and removed at the client's request (18 Dec 2026).
  m("yasser-abu-baker", "consultants", "Yasser Abu Baker", "ياسر أبو بكر", LC),
  m("rihab-chroud", "consultants", "Dr. Rihab Chroud", "الدكتورة رحاب شرود", LC_F),
  m("dana-rami", "consultants", "Dana Rami", "دانا رامي", LC_F),
  m("riham-fakher-zoudi", "consultants", "Riham Fakher Zoudi", "ريهام فخر زودي", LC_F),
  m("dina-abdul-jabbar", "consultants", "Dina Abdul Jabbar", "دينا عبدالجبار", LC_F),
  m("aya-osman", "consultants", "Aya Osman", "آية عثمان", LC_F),
  m("masa-mardini", "consultants", "Masa Mardini", "ماسة مارديني", LC_F),
  m("khoshanda-ajleeken", "consultants", "Khoshanda Ajleeken", "خوشندا إجليقين", LC_F),
  m("hager-faisal", "consultants", "Hager Faisal", "هاجر فيصل", LC_F), // was "Legal Assistant"; changed at the client's request (18 Dec 2026)
];

// The Firm page's Leadership section, in order (studio portraits). The chairman has his own section above it.
// The directory further down leaves these people out, so nobody appears twice (client's request).
export const FEATURED = ["haissam-hijazi", "badereldin-elhadi", "yassir-attia", "kamel-nemer"];

// Members photographed in the firm's studio shoot (grey backdrop): full 4:5 portraits in
// public/images/leadership/<slug>.jpg, plus a square crop (<slug>-square.jpg) for the round portraits.
const STUDIO = new Set(["fawaz-fawzi-shakra", "badereldin-elhadi", "haissam-hijazi", "yassir-attia", "kamel-nemer"]);

// A replaced photo gets a new file name, so no image cache keeps showing the old one.
// Karam's and Mahmoud's photos had been swapped; the client's sheet put them right (7 Dec 2026).
const PHOTO_FILE: Record<string, string> = { "karam-shakra": "karam-shakra-2", "mahmoud-abo-omar": "mahmoud-abo-omar-2" };

/** Square head-and-shoulders photo, shown round. */
export const memberPhoto = (slug: string) =>
  STUDIO.has(slug) ? `/images/leadership/${slug}-square.jpg` : `/images/team/${PHOTO_FILE[slug] ?? slug}.jpg`;

/** Full 4:5 studio portrait (only for members in the studio shoot). */
export const studioPhoto = (slug: string) => `/images/leadership/${slug}.jpg`;
