import type { Metadata } from "next";
import { readFileSync } from "fs";
import path from "path";
import LandingV3Init from "./LandingV3Init";

/**
 * Google Ads landing pages (Dec 2026 designs). Content lives in content/landing/<slug>.json,
 * generated from Docs/MagicWorks_Landing_Page_paid by scripts/landing-v3/_convert.py.
 * These pages sit in the (lp) route group: no site menu or footer, the page has its own.
 * Leads go to /api/leads (Supabase, MagicPipeline, email); conversion tracking is in LandingV3Init.
 */

type LandingData = {
  slug: string;
  pillar: string;
  label: string;
  title: string;
  description: string;
  robots: string;
  css: string;
  jsonld: object[];
  body: string;
};

function load(slug: string): LandingData {
  return JSON.parse(readFileSync(path.join(process.cwd(), "content", "landing", `${slug}.json`), "utf8"));
}

export function landingMetadata(slug: string): Metadata {
  const d = load(slug);
  const url = `https://magicworksitsolutions.com/${slug}`;
  return {
    title: { absolute: d.title },
    description: d.description,
    alternates: { canonical: `/${slug}` },
    robots: d.robots.includes("noindex") ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: { type: "website", url, title: d.title, description: d.description },
  };
}

export default function LandingV3({ slug }: { slug: string }) {
  const d = load(slug);
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: d.css }} />
      {d.jsonld.map((j, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(j) }} />
      ))}
      {/* Runs during HTML parsing, before the content below is painted, so reveal animations start hidden. */}
      <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      <div id="lp3" dangerouslySetInnerHTML={{ __html: d.body }} />
      <LandingV3Init slug={d.slug} pillar={d.pillar} label={d.label} />
    </>
  );
}
