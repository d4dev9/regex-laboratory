import type { Metadata } from "next";

import { LegalContent } from "@/components/legal/LegalContent";
import { isLocale } from "@/lib/i18n/routing";
import { buildPageMetadata } from "@/lib/seo";

interface Props {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return buildPageMetadata(lang, "/privacy", "priv.meta.title", "priv.meta.desc");
}

export default function PrivacyPage() {
  return <LegalContent kind="privacy" />;
}
