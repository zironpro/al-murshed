import { defaultLocale, isEnabledLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { IMAGES, SITE, SITE_URL } from "@/lib/site";
import HeroStatement from "@/components/sections/HeroStatement";
import FirmReveal from "@/components/sections/FirmReveal";
import PracticeAreas from "@/components/sections/PracticeAreas";
import CaseAssessment from "@/components/sections/CaseAssessment";
import WhyUs from "@/components/sections/WhyUs";
import Credentials from "@/components/sections/Credentials";
import Chairman from "@/components/sections/Chairman";
import Lawyers from "@/components/sections/Lawyers";
import JoinUs from "@/components/sections/JoinUs";
import NewsRoom from "@/components/sections/NewsRoom";
import Consultation from "@/components/sections/Consultation";
import ScrollReveals from "@/components/motion/ScrollReveals";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  const lang: Locale = isEnabledLocale(raw) ? raw : defaultLocale;
  const dict = await getDictionary(lang);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LegalService",
    "@id": `${SITE_URL}/#legalservice`,
    name: dict.brand.full,
    legalName: SITE.legalName,
    founder: { "@type": "Person", name: "Fawaz Fawzi Shakra", jobTitle: "Founder & Chairman", image: `${SITE_URL}${IMAGES.chairman.src}` },
    alternateName: lang === "en" ? "المرشد للاستشارات القانونية" : "Al Murshed Legal Consultancy",
    description: dict.meta.description,
    url: `${SITE_URL}/${lang}`,
    logo: `${SITE_URL}${IMAGES.logo}`,
    image: `${SITE_URL}${IMAGES.og}`,
    telephone: "+97126447891",
    email: SITE.email,
    foundingDate: String(SITE.founded),
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE.address.street,
      postOfficeBoxNumber: SITE.address.poBox,
      addressLocality: SITE.address.city,
      addressRegion: "Abu Dhabi",
      addressCountry: SITE.address.country,
    },
    hasMap: SITE.mapUrl,
    areaServed: { "@type": "Country", name: "United Arab Emirates" },
    knowsAbout: dict.practice.groups.flatMap((g) => g.items.map((i) => i.title)),
    sameAs: Object.values(SITE.socials),
    hasCredential: [
      {
        "@type": "EducationalOccupationalCredential",
        name: "ISO 9001:2015 Quality Management System",
        credentialCategory: "certification",
        recognizedBy: { "@type": "Organization", name: "Otabu Certification" },
      },
      {
        "@type": "EducationalOccupationalCredential",
        name: "In-Country Value (ICV) Certificate",
        credentialCategory: "certification",
        recognizedBy: { "@type": "Organization", name: "UAE National In-Country Value Programme" },
      },
    ],
    // Membership certificate no. 125335, member since Feb 2002 (shown in the Certifications section).
    memberOf: { "@type": "Organization", name: "Abu Dhabi Chamber of Commerce and Industry" },
    award: "The Arab Traffic Week 2017: recognition from the UAE Ministry of Interior and SAAED Association",
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+97126447891",
      email: SITE.email,
      contactType: "customer service",
      areaServed: "AE",
      availableLanguage: ["English", "Arabic"],
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <main id="main">
        <HeroStatement dict={dict} />
        <FirmReveal dict={dict} lang={lang} />
        <PracticeAreas dict={dict} lang={lang} />
        <CaseAssessment dict={dict} lang={lang} />
        <WhyUs dict={dict} />
        <Credentials dict={dict} lang={lang} />
        <Chairman dict={dict} />
        <Lawyers dict={dict} lang={lang} />
        <JoinUs dict={dict} />
        <NewsRoom dict={dict} lang={lang} />
        <Consultation dict={dict} />
      </main>
      {/* Mounted last so its triggers are created after every pin above them. */}
      <ScrollReveals />
    </>
  );
}
