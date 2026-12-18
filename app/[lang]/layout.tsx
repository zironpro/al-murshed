import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "../globals.css";
import { defaultLocale, dirOf, enabledLocales, isEnabledLocale, multilingual, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { IMAGES, SITE_URL } from "@/lib/site";
import SmoothScroll from "@/components/providers/SmoothScroll";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Cursor from "@/components/layout/Cursor";
import Spotlight from "@/components/motion/Spotlight";
import BookingDrawer from "@/components/sections/BookingDrawer";
import { Intro, WhatsAppFab } from "@/components/layout/Chrome";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

// The Arabic fonts are self-hosted (public/fonts, declared in globals.css) and preloaded on
// Arabic pages only: next/font can only preload a layout's font on every locale or on none.
// IBM Plex Sans Arabic for text (400, 600) and Alexandria for headings (the hero headline is the LCP).
const ARABIC_PRELOAD = ["/fonts/plex-arabic-400.woff2", "/fonts/plex-arabic-600.woff2", "/fonts/alexandria-arabic.woff2"];

export const dynamicParams = false;
export function generateStaticParams() {
  return enabledLocales.map((lang) => ({ lang }));
}

type Params = { params: Promise<{ lang: string }> };
const resolveLocale = async (params: Params["params"]): Promise<Locale> => {
  const { lang } = await params;
  return isEnabledLocale(lang) ? lang : defaultLocale;
};

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const lang = await resolveLocale(params);
  const dict = await getDictionary(lang);
  return {
    metadataBase: new URL(SITE_URL),
    title: dict.meta.title,
    description: dict.meta.description,
    applicationName: dict.brand.full,
    alternates: {
      canonical: `/${lang}`,
      ...(multilingual && {
        languages: { ...Object.fromEntries(enabledLocales.map((l) => [l, `/${l}`])), "x-default": `/${defaultLocale}` },
      }),
    },
    openGraph: {
      type: "website",
      url: `/${lang}`,
      siteName: dict.brand.full,
      title: dict.meta.title,
      description: dict.meta.description,
      locale: lang === "ar" ? "ar_AE" : "en_AE",
      ...(multilingual && { alternateLocale: enabledLocales.filter((l) => l !== lang).map((l) => `${l}_AE`) }),
      images: [{ url: IMAGES.og, width: 1200, height: 630, alt: dict.meta.ogAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: dict.meta.title,
      description: dict.meta.description,
      images: [IMAGES.og],
    },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#edece9",
  width: "device-width",
  initialScale: 1,
};

// Runs before paint: flags JS (for pre-hidden animation states) and plays the
// intro only on the first page of a browsing session.
const bootScript = `(function(){var d=document.documentElement;d.classList.add('js');try{if(sessionStorage.getItem('am-intro')){d.classList.add('skip-intro');}else{sessionStorage.setItem('am-intro','1');}}catch(e){}})();`;

export default async function RootLayout({ children, params }: Params & { children: React.ReactNode }) {
  const lang = await resolveLocale(params);
  const dict = await getDictionary(lang);

  return (
    <html lang={lang} dir={dirOf(lang)} className={jakarta.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        {lang === "ar"
          ? ARABIC_PRELOAD.map((href) => (
              <link key={href} rel="preload" href={href} as="font" type="font/woff2" crossOrigin="" />
            ))
          : null}
      </head>
      <body>
        <a
          href="#main"
          className="sr-only z-[200] rounded-full bg-charcoal px-5 py-3 text-ivory focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
        >
          {dict.a11y.skip}
        </a>
        <Intro />
        <SmoothScroll />
        <Header dict={dict} lang={lang} />
        {children}
        <Footer dict={dict} lang={lang} />
        <WhatsAppFab dict={dict} />
        <Cursor />
        <Spotlight />
        <BookingDrawer dict={dict} lang={lang} />
      </body>
    </html>
  );
}
