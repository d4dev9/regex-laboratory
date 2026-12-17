import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { HomeContent } from "@/components/home/HomeContent";
import { PageChrome } from "@/components/shared/PageChrome";
import { isLocale } from "@/lib/i18n/routing";
import { buildPageMetadata, homeJsonLd } from "@/lib/seo";

interface Props {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return buildPageMetadata(lang, "/", "meta.title", "meta.desc", { isHome: true });
}

export default async function HomePage({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const jsonLd = homeJsonLd(lang);

  return (
    <PageChrome meta={{ title: "meta.title", description: "meta.desc" }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomeContent />
    </PageChrome>
  );
}
