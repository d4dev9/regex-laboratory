import type { Metadata } from "next";

import { LabClient } from "@/components/lab/LabClient";
import { isLocale } from "@/lib/i18n/routing";
import { buildPageMetadata } from "@/lib/seo";

interface Props {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return buildPageMetadata(lang, "/lab", "lab.meta.title", "meta.desc");
}

export default function LabPage() {
  return <LabClient />;
}
