import type { Metadata } from "next";
import Link from "next/link";
import NewsletterForm from "@/components/NewsletterForm";
import { NEWSLETTERS, issueLabel } from "@/lib/newsletters";

const URL = "https://magicworksitsolutions.com/newsletter";
const DESCRIPTION =
  "The MagicWorks newsletter: a monthly read for founders, marketing heads and sales leaders on AI search, GEO, websites and growth. Read every issue.";

export const metadata: Metadata = {
  title: "Newsletter: Monthly Insights on AI and Growth",
  description: DESCRIPTION,
  alternates: { canonical: "/newsletter" },
  openGraph: {
    url: URL,
    title: "The MagicWorks Newsletter",
    description: DESCRIPTION,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      "@id": URL,
      name: "The MagicWorks Newsletter",
      description: DESCRIPTION,
      url: URL,
      isPartOf: { "@id": "https://magicworksitsolutions.com/#website" },
      about: { "@id": "https://magicworksitsolutions.com/#organization" },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://magicworksitsolutions.com" },
        { "@type": "ListItem", position: 2, name: "Newsletter", item: URL },
      ],
    },
    {
      "@type": "ItemList",
      itemListElement: NEWSLETTERS.map((n, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${URL}/${n.slug}`,
        name: `${issueLabel(n.issue)}: ${n.title}`,
      })),
    },
  ],
};

export default function NewsletterIndexPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Hero */}
      <section className="bg-[#2A1B5C] text-[#F7F3EA] py-28 pb-20 relative overflow-hidden">
        <svg className="absolute right-[-100px] top-[-80px] w-[400px] h-[400px] pointer-events-none opacity-50" aria-hidden="true">
          {[80, 140, 200].map((r, i) => (
            <circle key={r} cx="200" cy="200" r={r} fill="none" stroke={i === 1 ? "#D4A537" : "#7C63D8"} strokeWidth="1.5" opacity={i === 1 ? 0.7 : 0.45} />
          ))}
        </svg>
        <div className="max-w-[1120px] mx-auto px-8 relative">
          <nav className="flex flex-wrap items-center gap-2 text-[13px] text-[#C8B8FF] mb-6">
            <Link href="/" className="hover:text-[#D4A537] transition-colors no-underline text-[#C8B8FF]">Home</Link>
            <span className="opacity-50">/</span>
            <span className="text-[#F7F3EA]">Newsletter</span>
          </nav>
          <p className="eyebrow text-[#D4A537] mb-4">Insights / Newsletter</p>
          <h1 className="font-[family-name:var(--font-head)] font-bold text-[clamp(36px,5.5vw,60px)] leading-[1.08] text-[#F7F3EA] max-w-[860px]">
            The MagicWorks Newsletter
          </h1>
          <p className="text-[18px] leading-[1.55] text-[#C8B8FF] max-w-[620px] mt-4">
            A monthly read for founders, marketing heads and sales leaders who would rather shape what is next
            than react to it. Every issue, in one place.
          </p>
        </div>
      </section>

      {/* Issues */}
      <section className="bg-[#F7F3EA] py-20">
        <div className="max-w-[1120px] mx-auto px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {NEWSLETTERS.map((n) => (
              <Link
                key={n.slug}
                href={`/newsletter/${n.slug}`}
                className="group bg-white border border-[#D8D8DE] border-t-[3px] border-t-[#D4A537] rounded-[10px] p-8 no-underline flex flex-col hover:-translate-y-[3px] hover:shadow-[0_14px_40px_rgba(42,27,92,0.10)] transition-all"
              >
                <span className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#5B3FBE]">{issueLabel(n.issue)}</span>
                <h2 className="font-[family-name:var(--font-head)] font-bold text-[22px] leading-[1.25] text-[#2A1B5C] mt-2">{n.title}</h2>
                <p className="text-[15px] font-semibold text-[#1A1A22] mt-3 leading-[1.5]">{n.headline}</p>
                <p className="text-[14px] text-[#3F3F4A] mt-3 leading-[1.6] flex-1">{n.summary}</p>
                <span className="mt-6 text-[13px] font-bold uppercase tracking-[0.08em] text-[#5B3FBE] group-hover:text-[#2A1B5C]">
                  Read the issue →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Subscribe */}
      <section className="bg-[#2A1B5C] py-20">
        <div className="max-w-[640px] mx-auto px-8 text-center">
          <h2 className="font-[family-name:var(--font-head)] font-bold text-[clamp(24px,3vw,30px)] text-[#F7F3EA]">
            Get the next issue in your inbox
          </h2>
          <p className="text-[#C8B8FF] mt-3 mb-8">One email a month. No spam, unsubscribe anytime.</p>
          <NewsletterForm source="newsletter-index" variant="footer" />
        </div>
      </section>
    </>
  );
}
