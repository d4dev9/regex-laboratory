import type { Metadata } from "next";

import { CheatsheetContent } from "@/components/cheatsheet/CheatsheetContent";
import { isLocale } from "@/lib/i18n/routing";
import { buildPageMetadata } from "@/lib/seo";

interface Props {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return buildPageMetadata(lang, "/cheatsheet", "cs.meta.title", "cs.meta.desc");
}

export default function CheatsheetPage() {
  return <CheatsheetContent />;
}
