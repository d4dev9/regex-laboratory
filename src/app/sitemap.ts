import type { MetadataRoute } from "next";

import { SUPPORTED_LOCALES, localePath } from "@/lib/i18n/routing";
import { PATTERNS } from "@/lib/regex/patterns";
import { SITE_URL } from "@/lib/seo";

const STATIC_ROUTES: Array<{
  path: string;
  priority: number;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
}> = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/lab", priority: 0.9, changeFrequency: "weekly" },
  { path: "/cheatsheet", priority: 0.8, changeFrequency: "monthly" },
  { path: "/docs", priority: 0.7, changeFrequency: "monthly" },
  { path: "/terms", priority: 0.2, changeFrequency: "yearly" },
  { path: "/privacy", priority: 0.2, changeFrequency: "yearly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  for (const route of STATIC_ROUTES) {
    const alternates = {
      languages: {
        es: `${SITE_URL}${localePath("es", route.path)}`,
        en: `${SITE_URL}${localePath("en", route.path)}`,
      },
    };
    for (const lang of SUPPORTED_LOCALES) {
      entries.push({
        url: `${SITE_URL}${localePath(lang, route.path)}`,
        lastModified: now,
        changeFrequency: route.changeFrequency,
        priority: route.priority,
        alternates,
      });
    }
  }

  for (const pattern of PATTERNS) {
    const path = `/regex/${pattern.id}`;
    const alternates = {
      languages: {
        es: `${SITE_URL}${localePath("es", path)}`,
        en: `${SITE_URL}${localePath("en", path)}`,
      },
    };
    for (const lang of SUPPORTED_LOCALES) {
      entries.push({
        url: `${SITE_URL}${localePath(lang, path)}`,
        lastModified: now,
        changeFrequency: "monthly",
        priority: 0.7,
        alternates,
      });
    }
  }

  return entries;
}
