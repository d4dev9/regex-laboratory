import type { Metadata } from "next";

import type { Lang } from "@/lib/regex/core";
import { translate, type DictKey } from "@/lib/i18n/dictionary";
import { DEFAULT_LOCALE, localePath } from "@/lib/i18n/routing";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://regexlab.indevs.in"
).replace(/\/+$/, "");

export function pageAlternates(lang: Lang, path: string): Metadata["alternates"] {
  return {
    canonical: localePath(lang, path),
    languages: {
      es: localePath("es", path),
      en: localePath("en", path),
      "x-default": localePath(DEFAULT_LOCALE, path),
    },
  };
}

export function buildPageMetadata(
  lang: Lang,
  path: string,
  titleKey: DictKey,
  descKey: DictKey,
  options: { noindex?: boolean; isHome?: boolean } = {}
): Metadata {
  const rawTitle = translate(lang, titleKey);
  const description = translate(lang, descKey);
  const canonical = localePath(lang, path);
  const ogLocale = lang === "es" ? "es_ES" : "en_US";

  return {
    title: options.isHome ? { absolute: rawTitle } : rawTitle,
    description,
    alternates: pageAlternates(lang, path),
    ...(options.noindex ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      type: "website",
      locale: ogLocale,
      alternateLocale: lang === "es" ? "en_US" : "es_ES",
      url: `${SITE_URL}${canonical}`,
      siteName: "Regex Lab",
      title: options.isHome ? rawTitle : `${rawTitle} | Regex Lab`,
      description,
      images: [
        {
          url: "/og.png",
          width: 1200,
          height: 630,
          alt: "Regex Lab - Visual Regex Editor",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: options.isHome ? rawTitle : `${rawTitle} | Regex Lab`,
      description,
      images: ["/og.png"],
    },
  };
}

export function homeJsonLd(lang: Lang) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Regex Lab",
    url: `${SITE_URL}/${lang}`,
    description: translate(lang, "meta.desc"),
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Any",
    inLanguage: lang,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };
}
