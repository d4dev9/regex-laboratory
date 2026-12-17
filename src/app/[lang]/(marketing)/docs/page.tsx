import type { Metadata } from "next";

import { DocsContent } from "@/components/docs/DocsContent";
import { isLocale } from "@/lib/i18n/routing";
import { buildPageMetadata } from "@/lib/seo";

interface Props {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return buildPageMetadata(lang, "/docs", "docs.meta.title", "docs.meta.desc");
}

export default function DocsPage() {
  return <DocsContent />;
}
