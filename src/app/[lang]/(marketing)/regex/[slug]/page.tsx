import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PatternDetailContent } from "@/components/regex/PatternDetailContent";
import { isLocale, localePath } from "@/lib/i18n/routing";
import { PATTERNS, literal } from "@/lib/regex/patterns";
import { pageAlternates, SITE_URL } from "@/lib/seo";

interface Props {
  params: Promise<{ lang: string; slug: string }>;
}

export function generateStaticParams() {
  return PATTERNS.map((pattern) => ({ slug: pattern.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const pattern = PATTERNS.find((p) => p.id === slug);
  if (!pattern) return {};

  const name = pattern.name[lang];
  const title =
    lang === "es"
      ? `Regex ${name} — Expresión regular y explicación`
      : `${name} Regex — Pattern & Explanation`;
  const description = `${pattern.description[lang]} ${literal(pattern.regex, pattern.flags)}`;
  const path = `/regex/${pattern.id}`;

  return {
    title,
    description,
    alternates: pageAlternates(lang, path),
    openGraph: {
      type: "article",
      locale: lang === "es" ? "es_ES" : "en_US",
      alternateLocale: lang === "es" ? "en_US" : "es_ES",
      url: `${SITE_URL}${localePath(lang, path)}`,
      siteName: "Regex Lab",
      title: `${title} | Regex Lab`,
      description,
      images: [
        {
          url: "/og.png",
          width: 1200,
          height: 630,
          alt: `${name} — Regex Lab`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Regex Lab`,
      description,
      images: ["/og.png"],
    },
  };
}

export default async function RegexPatternPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();

  const pattern = PATTERNS.find((p) => p.id === slug);
  if (!pattern) notFound();

  return <PatternDetailContent pattern={pattern} />;
}
