import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "cdn.sanity.io" },
      // WordPress origin images (used for imported blog content)
      { protocol: "https", hostname: "magicworksitsolutions.com" },
      // BerqWP image CDN (serves optimised WordPress images)
      { protocol: "https", hostname: "images.berqwp.com" },
    ],
  },
  async headers() {
    return [
      {
        // Downloadable resources (PDF/XLSX) should not appear as search results (SEO audit 2026-11-05)
        source: "/downloads/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
      {
        // Apply security headers to all routes
        source: "/(.*)",
        headers: [
          // Prevents browsers from MIME-sniffing a response from the declared content-type
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Prevents clickjacking by disallowing this site from being framed
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          // Sends full referrer for same-origin; only origin for cross-origin HTTPS
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Permissions policy — disable features the site doesn't use
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
          // Google tag domains per Google's CSP guide added 2026-11-02 (GA4 regional endpoints, Ads
          // conversion pings to www.google.com/ccm and *.g.doubleclick.net, Tag Assistant debug).
          // Comprehensive CSP — covers all third-party services used on the site:
          // GTM, GA4, Google Ads, Facebook Pixel, Microsoft Clarity,
          // MagicFlow AI chatbot, Vercel Analytics, Cal.com, Supabase, Sanity
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              // Scripts: GTM, GA4, Google Ads, Facebook Pixel, Clarity, Vercel, MagicFlow
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com https://connect.facebook.net https://*.clarity.ms https://va.vercel-scripts.com https://www.magicflowai.io https://www.googleadservices.com https://*.googletagmanager.com https://*.google-analytics.com https://googleads.g.doubleclick.net https://tagassistant.google.com",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://www.googletagmanager.com",
              "font-src 'self' https://fonts.gstatic.com",
              // Images: Sanity, WordPress CDN, site assets, Google tracking pixels, Facebook pixel, Google Ads pixels, Clarity pixel
              "img-src 'self' data: blob: https://cdn.sanity.io https://images.berqwp.com https://magicworksitsolutions.com https://www.google-analytics.com https://www.googletagmanager.com https://www.facebook.com https://www.google.co.in https://www.google.com https://www.googleadservices.com https://*.clarity.ms https://*.google-analytics.com https://*.googletagmanager.com https://*.g.doubleclick.net https://*.google.com https://ssl.gstatic.com https://www.gstatic.com",
              // Connections: Sanity API, Supabase, GA4, Vercel Analytics, MagicFlow (https+wss), Google Ads, Clarity, Cal.com, Facebook
              "connect-src 'self' https://wa86etuq.api.sanity.io https://*.supabase.co https://www.google-analytics.com https://analytics.google.com https://region1.google-analytics.com https://vitals.vercel-insights.com https://va.vercel-scripts.com https://www.magicflowai.io https://*.magicflowai.io wss://*.magicflowai.io https://*.doubleclick.net https://td.doubleclick.net https://www.googleadservices.com https://*.clarity.ms https://graph.facebook.com https://cal.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.g.doubleclick.net https://www.google.com https://*.google.com https://www.google.co.in https://pagead2.googlesyndication.com",
              // Frames: GTM noscript, Cal.com booking widget, Google embeds, Google Ads remarketing, MagicFlow chatbot iframe
              "frame-src 'self' https://www.googletagmanager.com https://cal.com https://www.google.com https://td.doubleclick.net https://www.magicflowai.io https://*.magicflowai.io https://tagassistant.google.com",
              // Web workers: Clarity analytics uses a web worker
              "worker-src 'self' blob:",
              // Security hardening
              "form-action 'self'",
              "object-src 'none'",
              "base-uri 'self'",
            ].join("; "),
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // Case study slug renamed 2026-12-16 (client name removed from URL).
      { source: "/work/simplidistance-mba-enrollments", destination: "/work/distance-online-mba-enrollments", permanent: true },
      // ── SEO audit 2026-11-05: legacy/broken URLs reported as 404 in Search Console ──
      // Broken internal service links found in blog/author content
      { source: "/services/search-answer-engine-optimisation", destination: "/services/digital-marketing/seo-aeo", permanent: true },
      { source: "/services/predictive-marketing-analytics", destination: "/services/ai-consultation", permanent: true },
      { source: "/services/ai-consultation/literacy-workshop", destination: "/services/ai-consultation/workshop", permanent: true },
      // Old WordPress-era URLs (sample from GSC "Not found (404)"; add the rest once Purva's full map is ready)
      { source: "/tag/:path*", destination: "/blog", permanent: true },
      { source: "/email-marketing", destination: "/services/digital-marketing/email-marketing", permanent: true },
      { source: "/ppc-marketing-company", destination: "/services/digital-marketing/google-ads-search-marketing", permanent: true },
      { source: "/ppc", destination: "/services/digital-marketing/google-ads-search-marketing", permanent: true },
      { source: "/magic-for-startups", destination: "/services", permanent: true },
      { source: "/mwits/terms-and-conditions", destination: "/terms", permanent: true },
      { source: "/mwits/mobile-marketing", destination: "/services/digital-marketing", permanent: true },
      { source: "/mwits/:path*", destination: "/services", permanent: true },
      // /insights/{article-slug} → /blog/{slug} (301 — /blog is now canonical for articles)
      // Excludes /insights/whitepapers and /insights/reports which stay where they are
      {
        source: "/insights/:slug((?!whitepapers|reports)[^/]+)",
        destination: "/blog/:slug",
        permanent: true,
      },
      // /insights (index) → /blog (blog is now canonical listing)
      {
        source: "/insights",
        destination: "/blog",
        permanent: true,
      },
      // Old WordPress slugs for "how to hire a digital marketing agency" — redirect to current post
      {
        source: "/blog/the-complete-guide-to-hiring-a-digital-marketing-agency-in-india-2026",
        destination: "/blog/the-ultimate-guide-to-hiring-the-best-digital-marketing-agency",
        permanent: true,
      },
      {
        source: "/blog/how-to-hire-a-digital-marketing-agency-india",
        destination: "/blog/the-ultimate-guide-to-hiring-the-best-digital-marketing-agency",
        permanent: true,
      },
      // /about/careers/* → /careers/* (/about/careers removed; /careers is now canonical)
      {
        source: "/about/careers/:slug*",
        destination: "/careers/:slug*",
        permanent: true,
      },

      // ── Old WordPress URLs (pre-June 2026 site) ──────────────────────────────
      // Business challenges section (old WP URL structure)
      { source: "/business-challenges/:slug*", destination: "/services/ai-consultation", permanent: true },
      { source: "/business-challenges", destination: "/services", permanent: true },

      // Service pages — old structure
      { source: "/digital-marketing/:slug*", destination: "/services/digital-marketing", permanent: true },
      { source: "/web-development-saas-app-development/:slug*", destination: "/services/web-development", permanent: true },
      { source: "/web-development-saas-app-development", destination: "/services/web-development", permanent: true },
      { source: "/ai-automation-integration/:slug*", destination: "/services/ai-consultation", permanent: true },
      { source: "/ai-automation-integration", destination: "/services/ai-consultation", permanent: true },

      // Case studies → Work
      { source: "/case-studies/:slug*", destination: "/work", permanent: true },

      // Thank-you page (old WP form submission landing)
      { source: "/thank-you", destination: "/contact", permanent: true },
      { source: "/thank-you/", destination: "/contact", permanent: true },

      // Old WP blog slugs imported into new site — redirect to /blog (Sanity handles canonical slugs)
      { source: "/blog/e-commerce-d2c-lifestyle-brand", destination: "/blog", permanent: true },
      { source: "/blog/e-commerce-d2c-lifestyle-brand/", destination: "/blog", permanent: true },
    ];
  },
};

export default nextConfig;
