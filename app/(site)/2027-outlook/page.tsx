import type { Metadata } from "next";
import { readFileSync } from "fs";
import path from "path";

// Orphan page: deliberately not linked from the menu or footer and not in the sitemap.
// Shared by direct link. Content: content/pages/2027-outlook.html (scripts/outlook/_convert.py).

const URL = "https://magicworksitsolutions.com/2027-outlook";
const TITLE = "The 2027 Outlook: What Next Year Decides for Indian Businesses";
const DESCRIPTION =
  "A clear-headed look at where AI is actually heading in 2027, and what it means for how Indian businesses get found, build, and win. No hype.";

export const metadata: Metadata = {
  title: { absolute: "The 2027 Outlook for Indian Businesses | MagicWorks" },
  description: DESCRIPTION,
  alternates: { canonical: "/2027-outlook" },
  openGraph: { type: "article", url: URL, title: TITLE, description: DESCRIPTION },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: TITLE,
  description: DESCRIPTION,
  datePublished: "2026-12-02",
  dateModified: "2026-12-02",
  author: {
    "@type": "Person",
    name: "Swapnil Ughade",
    url: "https://magicworksitsolutions.com/authors/swapnil-ughade",
    jobTitle: "Founder and Managing Director",
    worksFor: { "@id": "https://magicworksitsolutions.com/#organization" },
    sameAs: ["https://www.linkedin.com/in/swapnilughade"],
  },
  publisher: { "@id": "https://magicworksitsolutions.com/#organization" },
  mainEntityOfPage: { "@type": "WebPage", "@id": URL },
};

export default function Outlook2027Page() {
  const html = readFileSync(path.join(process.cwd(), "content", "pages", "2027-outlook.html"), "utf8");
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </>
  );
}
