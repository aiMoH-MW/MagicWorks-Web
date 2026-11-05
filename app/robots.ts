import type { MetadataRoute } from "next";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://magicworksitsolutions.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/studio", "/api"],
      },
    ],
    // llms.txt is not a sitemap (Google flagged it as invalid); it is still served at /llms.txt
    sitemap: `${BASE}/sitemap.xml`,
  };
}
