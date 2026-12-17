import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/seo";

const DISALLOWED = ["/api/", "/auth/", "/signin", "/es/signin", "/en/signin"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: DISALLOWED,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
