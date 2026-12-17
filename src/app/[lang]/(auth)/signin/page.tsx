import type { Metadata } from "next";

import { SignInClient } from "./SignInClient";
import { isLocale } from "@/lib/i18n/routing";
import { buildPageMetadata } from "@/lib/seo";

interface Props {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return buildPageMetadata(lang, "/signin", "au.meta.title", "au.meta.desc", {
    noindex: true,
  });
}

export default function SignInPage() {
  return <SignInClient />;
}
