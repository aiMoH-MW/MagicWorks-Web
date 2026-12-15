import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import NewsletterFormWP from "@/components/NewsletterForm";

type Whitepaper = {
  slug: string; title: string; category: string; tagline: string; description: string;
  whatYoullLearn: string[]; whoItsFor: string[]; pages: string; audience: string; publishedDate: string; pdfUrl: string;
  seoTitle?: string; metaDescription?: string; isoDate?: string;
  author?: { name: string; jobTitle: string };
  summary?: [string, string][];
  faq?: { q: string; a: string }[];
};

const whitepapers: Whitepaper[] = [
  {
    slug: "state-of-indian-b2b-digital-marketing-2027",
    title: "The State of Indian B2B Digital Marketing 2027",
    seoTitle: "Indian B2B Digital Marketing 2027 Whitepaper",
    metaDescription: "Whitepaper for CMOs, marketing leaders and founders: Indian ad spend, B2B buyer behaviour, AI search, paid media benchmarks and a 90-day plan for 2027.",
    category: "Digital Marketing / Strategy",
    tagline: "Benchmarks, budgets, and what changes next year. A sourced guide for marketing leaders and founders who want to plan 2027 with evidence.",
    description:
      "Every December, marketing leaders ask the same question: how does our plan compare with the market? This whitepaper gathers the most credible published research on Indian B2B marketing, checks each figure at its source, and organises it around the decisions 2027 plans depend on: where ad money is heading, how buyers decide, what AI search changes, what paid media benchmarks say, and how the DPDP rules affect your team. It closes with an eight-dimension planning scorecard, a 2x2 prioritisation matrix and a six-phase, 90-day roadmap. It is a secondary research paper with no MagicWorks client data. Where a figure is global and not India-specific, the paper says so beside it.",
    whatYoullLearn: [
      "Where Indian ad money is heading, and what flat budgets mean for your plan",
      "How B2B buyers decide, and why most have a preferred vendor before the first call",
      "What AI search changes about clicks, citations and brand mentions",
      "What paid media benchmarks say, and how to use US data sensibly in India",
      "How the DPDP rules affect marketing teams in 2027",
      "An eight-dimension scorecard and a 2x2 matrix for prioritising initiatives",
      "A six-phase, 90-day roadmap with a clear output at every phase",
    ],
    whoItsFor: [
      "CMOs and marketing heads at Indian B2B companies planning their 2027 strategy",
      "Content strategists and digital marketing managers building the case for evidence-led marketing",
      "Founders and business owners who want to know where marketing effort will pay off",
    ],
    pages: "14 pages",
    audience: "CMOs · Marketing leaders · Content strategists · Founders",
    publishedDate: "December 2026",
    isoDate: "2026-12-15",
    pdfUrl: "/whitepapers/state-of-indian-b2b-digital-marketing-2027.pdf",
    author: { name: "Purva Desai", jobTitle: "Head of Digital Marketing" },
    summary: [
      ["Title", "The State of Indian B2B Digital Marketing 2027: Benchmarks, Budgets, and What Changes Next Year"],
      ["Publisher", "MagicWorks IT Solutions Pvt. Ltd."],
      ["Author", "Purva Desai, Head of Digital Marketing"],
      ["Published", "December 2026"],
      ["Format", "PDF, 14 pages, download"],
      ["Audience", "CMOs, marketing leaders, content strategists and founders in Indian B2B companies"],
      ["Geography", "India, with global datasets labelled"],
      ["Method", "Secondary research from dentsu, Gartner, LinkedIn, 6sense, VML, BCG, Seer Interactive, Ahrefs, WordStream and the Government of India, with 15 references listed"],
    ],
    faq: [
      { q: "What is The State of Indian B2B Digital Marketing 2027 whitepaper?", a: "It is a 14-page secondary research whitepaper by Purva Desai, Head of Digital Marketing at MagicWorks IT Solutions Pvt. Ltd. It brings together sourced benchmarks on Indian ad spend, marketing budgets, B2B buyer behaviour, AI search and paid media, with a planning scorecard and a 90-day roadmap for 2027." },
      { q: "How much of India's ad spend is projected to be digital by 2027?", a: "dentsu's Digital Advertising Report 2026 projects India's total ad spend at Rs 1,30,416 crore in 2026, with digital's share rising from about 59% in 2025 to about 70% by 2027." },
      { q: "When do B2B buyers choose a vendor?", a: "Often before they contact sales. The 6sense 2025 B2B Buyer Experience Report, covering more than 4,000 buyers worldwide, found that 94% of buying groups had a preferred vendor before first contact and bought from that vendor 77% of the time. This is a global sample, not India-only." },
      { q: "Does the whitepaper use India-specific data?", a: "Yes, where it exists, including dentsu's India ad spend projections, the India CMO Index 2026 and India cuts of BCG and LinkedIn research. Global or US datasets such as Gartner, VML and WordStream are labelled as such." },
      { q: "How do I get the whitepaper?", a: "It is free. Use the Download PDF button on this page to open the 14-page PDF." },
    ],
  },
  {
    slug: "ai-automation-readiness-indian-smes",
    title: "AI Automation Readiness for Indian SMEs",
    category: "AI Consultation",
    tagline: "Know exactly where you stand, and where to start.",
    description:
      "Most Indian SMEs know AI matters. Few know where they actually stand. This whitepaper gives founders and operations leaders a structured five-dimension readiness framework (built from MagicWorks AI consultation engagements) to assess your current state, prioritise automation opportunities, and build a phased roadmap without getting sold a solution you're not ready for.",
    whatYoullLearn: [
      "The five dimensions of AI readiness: data, process, people, infrastructure, and governance",
      "How to score your organisation and identify your biggest blockers",
      "Which processes deliver the fastest ROI on automation (and which to avoid first)",
      "A vendor evaluation framework that filters out hype from real capability",
      "A phased 90-day activation roadmap built for resource-constrained SMEs",
      "India-specific benchmarks from real deployments across manufacturing, real estate, and professional services",
    ],
    whoItsFor: [
      "Founders and CEOs evaluating AI adoption",
      "COOs and operations heads responsible for process improvement",
      "Strategy teams building a 2026–27 technology roadmap",
    ],
    pages: "10 pages",
    audience: "Founders · COOs · Operations heads",
    publishedDate: "May 2026",
    pdfUrl: "/whitepapers/ai-automation-readiness-indian-smes.pdf",
  },
  {
    slug: "performance-marketing-roi",
    title: "Performance Marketing ROI Framework",
    category: "Digital Marketing",
    tagline: "Stop guessing what's working. Start measuring what matters.",
    description:
      "Performance marketing in India is full of vanity metrics. This whitepaper delivers the measurement framework MagicWorks uses across client campaigns, covering attribution modelling, CPL and ROAS benchmarks by industry, full-funnel tracking, and a practical audit checklist you can run on your current campaigns today. Built for marketing heads and founders who want to hold their agency accountable.",
    whatYoullLearn: [
      "CPL and ROAS benchmarks across education, real estate, manufacturing, and professional services",
      "How to build a multi-touch attribution model for Indian buyer journeys",
      "The most common ad-spend leakage points, and how to recover them",
      "Full-funnel measurement: from first click to closed revenue",
      "How to structure a monthly performance review that keeps agencies honest",
      "A 30-point campaign audit checklist you can run independently",
    ],
    whoItsFor: [
      "Marketing heads managing agency relationships",
      "Founders reviewing performance marketing spend",
      "Growth managers building in-house reporting capability",
    ],
    pages: "30 pages",
    audience: "Marketing heads · Founders · Growth managers",
    publishedDate: "May 2026",
    pdfUrl: "/whitepapers/performance-marketing-roi.pdf",
  },
  {
    slug: "ai-native-websites-vs-traditional-websites",
    title: "AI-Native Websites vs Traditional Websites: A Cost-Benefit Analysis",
    category: "AI-Native Websites",
    tagline: "The governed cost-benefit analysis before you commit to a rebuild.",
    description:
      "Most website rebuild proposals cover only design, load time, and conversion rate. This whitepaper delivers the framework MagicWorks uses with clients: two cost-benefit dimensions (marketing performance and internal operational efficiency), the MagicWorks internal HR case study, industry-specific compression candidates, and the break-even math for a Rs 8 to Rs 15 lakh AI-native rebuild. Built for CEOs, founders, marketing heads, and CFOs who want the full economic case before signing.",
    whatYoullLearn: [
      "The two cost-benefit dimensions of a website rebuild, and why most proposals only cover one",
      "The 53% mobile abandonment math and what it costs across Rs 5, 10, and 25 lakh monthly ad budgets",
      "The MagicWorks internal case study: HR resume screening compressed from 8 hours to 1 hour daily",
      "Compression candidates specific to six Indian industries: real estate, edtech, healthcare, manufacturing, professional services, and D2C",
      "A 2x2 prioritisation matrix for choosing your first AI-native compression pilot",
      "The break-even math: typical investment, payback period, and the profiles for whom a rebuild is NOT the right call",
    ],
    whoItsFor: [
      "CEOs and founders evaluating a website rebuild",
      "Marketing heads accountable for paid media ROI",
      "CFOs assessing the investment case for AI-native infrastructure",
    ],
    pages: "19 pages",
    audience: "CEOs · Founders · Marketing heads · CFOs",
    publishedDate: "August 2026",
    pdfUrl: "/whitepapers/ai-native-websites-vs-traditional-websites.pdf",
  },
  {
    slug: "psychology-behind-content-that-ranks-in-ai-answers",
    title: "The Psychology Behind Content That Ranks in AI Answers",
    category: "SEO / AEO",
    tagline: "How marketing leaders build brand authority, earn AI citations, and win visibility in the new search journey.",
    description:
      "For two decades, marketing teams competed for rankings. Generative AI is changing that competition: a buyer can now ask ChatGPT, Google AI Overviews, Perplexity, or Copilot a question and get a synthesised answer without visiting a single website. This whitepaper covers the psychology behind AI citation, an eight-dimension readiness scorecard, a 2x2 prioritisation matrix, editorial governance for brand-fact consistency, and a 90-day roadmap from baseline to measurement, including MagicWorks' own citation self-audit across four AI engines.",
    whatYoullLearn: [
      "Why ranking well and being cited inside an AI-generated answer are no longer the same fight",
      "Six psychological principles behind AI-citable content, from authority heuristics and the consistency effect to structural chunking and entity clarity",
      "The 'Atomic Answer' principle: writing self-contained editorial units that survive being retrieved outside the full page",
      "An eight-dimension AI visibility readiness scorecard to score any page from 1 to 5 before deciding what to rewrite",
      "The 2x2 prioritisation matrix and decision rule for choosing which pages to rewrite first",
      "How to build a Brand Knowledge Layer that keeps facts consistent across website, PR, social, and sales collateral",
      "A 90-day, six-phase roadmap from baseline audit to measurement, plus the metrics that matter beyond traffic",
    ],
    whoItsFor: [
      "CMOs and marketing leaders building an AI visibility strategy",
      "Content strategists and SEO/AEO teams responsible for citation and answer-engine performance",
      "Founders and communications teams who want a measurable roadmap, not just theory",
    ],
    pages: "12 pages",
    audience: "CMOs · Marketing leaders · Content strategists · Founders",
    publishedDate: "August 2026",
    pdfUrl: "/whitepapers/psychology-behind-content-that-ranks-in-ai-answers.pdf",
  },
];

export async function generateStaticParams() {
  return whitepapers.map((wp) => ({ slug: wp.slug }));
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await props.params;
  const wp = whitepapers.find((w) => w.slug === slug);
  if (!wp) return {};
  return {
    title: wp.seoTitle ? { absolute: `${wp.seoTitle} | MagicWorks` } : `${wp.title} | Whitepapers`,
    description: wp.metaDescription ?? wp.description.slice(0, 160),
    alternates: { canonical: `/insights/whitepapers/${wp.slug}` },
  };
}

// "May 2026" -> "2026-05-01" (only month/year is tracked, so day is approximated)
function toIsoDate(monthYear: string): string {
  const months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const [month, year] = monthYear.split(" ");
  const mi = months.indexOf(month);
  if (mi === -1 || !year) return monthYear;
  return `${year}-${String(mi + 1).padStart(2, "0")}-01`;
}

// Reference the single canonical Organization entity defined in app/layout.tsx
// rather than redeclaring it here — avoids stale/conflicting data under the
// same @id (previously had an outdated WordPress logo path and an incomplete
// sameAs array).
const organizationSchema = {
  "@type": "Organization",
  "@id": "https://magicworksitsolutions.com/#organization",
};

export default async function WhitepaperDetailPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const wp = whitepapers.find((w) => w.slug === slug);
  if (!wp) notFound();

  const others = whitepapers.filter((w) => w.slug !== slug);
  const canonicalUrl = `https://magicworksitsolutions.com/insights/whitepapers/${wp.slug}`;

  const reportSchema = {
    "@context": "https://schema.org",
    "@type": ["Report", "Article"],
    "@id": `${canonicalUrl}#report`,
    headline: wp.title,
    name: wp.title,
    description: wp.description,
    url: canonicalUrl,
    datePublished: wp.isoDate ?? toIsoDate(wp.publishedDate),
    isAccessibleForFree: true,
    inLanguage: "en-IN",
    author: wp.author
      ? { "@type": "Person", name: wp.author.name, jobTitle: wp.author.jobTitle, worksFor: organizationSchema }
      : organizationSchema,
    publisher: organizationSchema,
    about: wp.category,
    mainEntityOfPage: { "@type": "WebPage", "@id": canonicalUrl },
    isPartOf: { "@id": "https://magicworksitsolutions.com/#website" },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://magicworksitsolutions.com" },
      { "@type": "ListItem", position: 2, name: "Insights", item: "https://magicworksitsolutions.com/insights" },
      { "@type": "ListItem", position: 3, name: "Whitepapers", item: "https://magicworksitsolutions.com/insights/whitepapers" },
      { "@type": "ListItem", position: 4, name: wp.title, item: canonicalUrl },
    ],
  };

  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    url: canonicalUrl,
    name: `${wp.title} | Whitepapers`,
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: [".aeo-lede"],
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(reportSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }} />
      {wp.faq && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: wp.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
            }),
          }}
        />
      )}

      {/* Hero */}
      <section className="bg-[#2A1B5C] text-[#F7F3EA] py-28 pb-20 min-h-[480px] relative overflow-hidden">
        <svg className="absolute right-[-100px] top-[-80px] w-[400px] h-[400px] pointer-events-none opacity-40" aria-hidden="true">
          {[80, 140, 200].map((r, i) => (
            <circle key={r} cx="200" cy="200" r={r} fill="none" stroke={i === 1 ? "#D4A537" : "#7C63D8"} strokeWidth="1.5" opacity={i === 1 ? 0.7 : 0.45} />
          ))}
        </svg>
        <div className="max-w-[1120px] mx-auto px-8 relative">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-[12px] text-[#C8B8FF] mb-6">
            <Link href="/insights" className="hover:text-[#F7F3EA] transition-colors no-underline">Insights</Link>
            <span className="opacity-50">/</span>
            <Link href="/insights/whitepapers" className="hover:text-[#F7F3EA] transition-colors no-underline">Whitepapers</Link>
            <span className="opacity-50">/</span>
            <span className="text-[#F7F3EA] truncate max-w-[200px]">{wp.title}</span>
          </nav>

          <div className="grid md:grid-cols-[1fr_auto] gap-10 items-start">
            <div>
              <p className="eyebrow text-[#D4A537] mb-4">{wp.category}</p>
              <h1 className="font-[family-name:var(--font-head)] font-bold text-[clamp(30px,4.8vw,52px)] leading-[1.08] text-[#F7F3EA] max-w-[820px] mb-4">
                {wp.title}
              </h1>
              <p className="text-[18px] leading-[1.55] text-[#C8B8FF] max-w-[620px]">{wp.tagline}</p>
              <div className="flex gap-4 text-[11px] text-[#9A8FBF] mt-5 flex-wrap">
                <span>{wp.pages}</span>
                <span>·</span>
                <span>{wp.audience}</span>
                <span>·</span>
                <span>Published {wp.publishedDate}</span>
              </div>
            </div>

            {/* Download CTA card */}
            <div className="bg-white/[0.08] border border-white/[0.15] rounded-[14px] p-7 min-w-[240px] text-center">
              <div className="w-16 h-20 mx-auto mb-4 bg-[#EDE9F7] rounded-[6px] flex items-center justify-center">
                <svg width="28" height="36" viewBox="0 0 28 36" fill="none" aria-hidden="true">
                  <rect x="1" y="1" width="26" height="34" rx="3" stroke="#5B3FBE" strokeWidth="1.5" fill="white"/>
                  <path d="M6 11h16M6 16h16M6 21h10" stroke="#D4A537" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </div>
              <p className="text-[12px] text-[#C8B8FF] mb-4">Free PDF · {wp.pages}</p>
              <a
                href={wp.pdfUrl}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="block bg-[#D4A537] text-[#2A1B5C] font-bold text-[12px] uppercase tracking-[0.08em] py-3 px-6 rounded-full no-underline hover:scale-[1.02] transition-transform"
              >
                Download PDF →
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Body */}
      <section className="bg-[#F7F3EA] py-20">
        <div className="max-w-[1120px] mx-auto px-8">
          <div className="grid md:grid-cols-[2fr_1fr] gap-16">

            {/* Left: main content */}
            <div>
              <h2 className="font-[family-name:var(--font-head)] font-bold text-[22px] text-[#2A1B5C] mb-4">About this whitepaper</h2>
              <p className="aeo-lede text-[16px] text-[#3F3F4A] leading-[1.75] mb-10">{wp.description}</p>

              <h2 className="font-[family-name:var(--font-head)] font-bold text-[22px] text-[#2A1B5C] mb-5">What you'll learn</h2>
              <ul className="space-y-4 mb-10">
                {wp.whatYoullLearn.map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="mt-[3px] shrink-0 w-5 h-5 rounded-full bg-[#D4A537] flex items-center justify-center text-[10px] font-bold text-[#2A1B5C]">{i + 1}</span>
                    <span className="text-[15px] text-[#3F3F4A] leading-[1.6]">{item}</span>
                  </li>
                ))}
              </ul>

              <h2 className="font-[family-name:var(--font-head)] font-bold text-[22px] text-[#2A1B5C] mb-4">Who this is for</h2>
              <ul className="space-y-2">
                {wp.whoItsFor.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[15px] text-[#3F3F4A]">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="mt-[3px] shrink-0" aria-hidden="true">
                      <circle cx="7" cy="7" r="6" stroke="#5B3FBE" strokeWidth="1.2"/>
                      <path d="M4.5 7l1.8 1.8 3.2-3.6" stroke="#5B3FBE" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>

              {wp.summary && (
                <>
                  <h2 className="font-[family-name:var(--font-head)] font-bold text-[22px] text-[#2A1B5C] mt-10 mb-4">Whitepaper summary</h2>
                  <dl className="bg-white border border-[#D8D8DE] rounded-[10px] divide-y divide-[#EBEBF0] mb-2">
                    {wp.summary.map(([k, v]) => (
                      <div key={k} className="grid grid-cols-[120px_1fr] gap-4 px-5 py-3">
                        <dt className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#5B3FBE]">{k}</dt>
                        <dd className="text-[14px] text-[#3F3F4A] leading-[1.55]">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </>
              )}

              {wp.faq && (
                <>
                  <h2 className="font-[family-name:var(--font-head)] font-bold text-[22px] text-[#2A1B5C] mt-10 mb-4">Frequently asked questions</h2>
                  <div className="space-y-3">
                    {wp.faq.map((f) => (
                      <details key={f.q} className="bg-white border border-[#D8D8DE] rounded-[10px] px-5 py-4 group">
                        <summary className="cursor-pointer font-semibold text-[15px] text-[#2A1B5C] list-none flex justify-between gap-4">
                          {f.q}
                          <span className="text-[#D4A537] group-open:rotate-45 transition-transform">+</span>
                        </summary>
                        <p className="text-[14px] text-[#3F3F4A] leading-[1.65] mt-3">{f.a}</p>
                      </details>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Right: sticky download + related */}
            <div className="space-y-6">
              <div className="bg-white border border-[#D8D8DE] border-t-[3px] border-t-[#D4A537] rounded-[12px] p-7 text-center">
                <p className="text-[13px] font-semibold text-[#2A1B5C] mb-1">{wp.title}</p>
                <p className="text-[12px] text-[#9A9AA8] mb-5">{wp.pages} · Free PDF</p>
                <a
                  href={wp.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="block bg-[#D4A537] text-[#2A1B5C] font-bold text-[13px] uppercase tracking-[0.08em] py-3 rounded-full no-underline hover:scale-[1.02] transition-transform mb-3"
                >
                  Download PDF →
                </a>
                <Link
                  href="/insights/whitepapers"
                  className="block text-[12px] text-[#5B3FBE] hover:underline no-underline"
                >
                  ← All whitepapers
                </Link>
              </div>

              {/* Newsletter opt-in */}
              <NewsletterFormWP source={`whitepaper-${wp.slug ?? slug}`} variant="whitepaper" />

              {others.length > 0 && (
                <div>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#9A9AA8] mb-3">Also available</p>
                  {others.map((o) => (
                    <Link
                      key={o.slug}
                      href={`/insights/whitepapers/${o.slug}`}
                      className="block bg-white border border-[#D8D8DE] rounded-[10px] p-5 mb-3 no-underline hover:border-[#5B3FBE] transition-colors group"
                    >
                      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#5B3FBE] mb-1">{o.category}</p>
                      <p className="text-[13px] font-semibold text-[#2A1B5C] leading-[1.4] group-hover:text-[#5B3FBE] transition-colors">{o.title}</p>
                      <p className="text-[11px] text-[#9A9AA8] mt-1">{o.pages}</p>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-[#2A1B5C] py-16">
        <div className="max-w-[1120px] mx-auto px-8 text-center">
          <h2 className="font-[family-name:var(--font-head)] font-bold text-[clamp(24px,3.5vw,36px)] text-[#F7F3EA] mb-4">
            Want to talk through what you read?
          </h2>
          <p className="text-[16px] text-[#C8B8FF] max-w-[480px] mx-auto mb-8">
            Book a free 30-minute discovery call. We&apos;ll map the whitepaper findings to your specific business.
          </p>
          <Link
            href="/contact"
            className="inline-block bg-[#D4A537] text-[#2A1B5C] font-bold text-[13px] uppercase tracking-[0.08em] px-10 py-4 rounded-full no-underline hover:scale-[1.02] transition-transform"
          >
            Book a discovery call →
          </Link>
        </div>
      </section>
    </>
  );
}
