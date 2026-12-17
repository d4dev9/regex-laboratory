import type { ReactNode } from "react";
import { notFound } from "next/navigation";

import { isLocale, SUPPORTED_LOCALES } from "@/lib/i18n/routing";

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((lang) => ({ lang }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <>{children}</>;
}
