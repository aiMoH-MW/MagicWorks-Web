import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import GateForm from "./_GateForm";

const URL_PATH = "/insights/reports/ai-90-day-execution-playbook";
const FULL_URL = `https://magicworksitsolutions.com${URL_PATH}`;

// Goes live on Thu 14 Jan 2027, 9:00 AM IST. Before then the page returns 404.
// The page is re-checked every hour, so it appears within an hour of release with no new deploy.
const RELEASE_AT ="2027-01-14T03:30:00.000Z";
export const revalidate = 3600;

export const metadata: Metadata = {
  title: { absolute: "90-Day AI Execution Playbook: Free Guide | MagicWorks" },
  description:
    "Free playbook for Indian CEOs, CTOs and COOs: turn your 2027 AI roadmap into results with a 13-week cadence, three decision gates and a practical value model.",
  alternates: { canonical: URL_PATH },
  openGraph: {
    title: "The 90-Day AI Execution Playbook",
    description:
      "Turning your 2027 roadmap into results. A 13-week cadence, three decision gates, a value model and working sheets for steering meetings.",
    type: "website",
    url: FULL_URL,
  },
};

const PILLARS = [
  { num: "01", title: "Convert the roadmap into a funded portfolio", body: "Define execution units, not technology categories, and score competing initiatives on value, readiness and time to evidence." },
  { num: "02", title: "Protect the quarter from overload", body: "Reserve capacity, not just money, so a few well-run trials are not starved by everything else on the roadmap." },
  { num: "03", title: "Run a 13-week delivery cadence", body: "A week-by-week rhythm from baseline and access to a controlled live trial and a decision pack." },
  { num: "04", title: "Three decision gates: day 30, 60 and 90", body: "What evidence each gate needs, and whether to authorise, continue, narrow, pause, scale or stop." },
  { num: "05", title: "A practical value model", body: "Count net value after review time, exceptions and operating cost, with the denominator always shown." },
  { num: "+", title: "Risk, adoption and working sheets", body: "A risk and adoption checklist plus appendices you can use as live records in steering meetings.", gold: true },
];

const LEARNINGS = [
  "How to turn an approved AI roadmap into a few accountable workstreams",
  "A weighted selection score for competing initiatives",
  "A 13-week delivery cadence for the first quarter",
  "What evidence to demand at day 30, day 60 and day 90",
  "How to calculate net value, not just time saved",
  "The risk and adoption checks to run before you scale",
  "What a one-page day-90 decision pack should show",
  "When to fund, narrow, pause or stop an initiative",
];

const FAQ = [
  { q: "What is the 90-Day AI Execution Playbook?", a: "A 17-page executive field guide by Mohan Chute for Indian businesses. It turns an approved 2027 AI roadmap into a quarter-sized execution system: a portfolio selection method, a 13-week delivery cadence, three decision gates, a practical value model, a risk and adoption checklist, and working sheets for steering meetings." },
  { q: "Who is it written for?", a: "CEOs, CTOs, COOs and finance leaders who have already decided where AI belongs in their 2027 roadmap, particularly in Indian manufacturing and professional services businesses." },
  { q: "Does every AI project have to prove value in 90 days?", a: "No. Ninety days is a management discipline, not a universal deadline. Where a project needs longer, the playbook shows how to agree an honest intermediate proof point and a bounded next decision." },
  { q: "Is it really free?", a: "Yes. Enter your details and download the PDF. We may occasionally share relevant insights, and you can unsubscribe anytime." },
  { q: "How does it relate to the AI Pilot to Scale Playbook?", a: "This playbook covers the first quarter of turning a roadmap into evidence. The AI Pilot to Scale Playbook picks up once one pilot has worked and covers moving it into company-wide operation." },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": FULL_URL,
      name: "The 90-Day AI Execution Playbook",
      description: "An executive field guide to prioritising AI investments, running controlled trials and making evidence-backed funding decisions.",
      isPartOf: { "@id": "https://magicworksitsolutions.com/#website" },
      inLanguage: "en-IN",
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://magicworksitsolutions.com/" },
        { "@type": "ListItem", position: 2, name: "Insights", item: "https://magicworksitsolutions.com/insights" },
        { "@type": "ListItem", position: 3, name: "Reports", item: "https://magicworksitsolutions.com/insights/reports" },
        { "@type": "ListItem", position: 4, name: "90-Day AI Execution Playbook", item: FULL_URL },
      ],
    },
    {
      "@type": "Report",
      name: "The 90-Day AI Execution Playbook",
      headline: "Turning your 2027 roadmap into results",
      about: ["Artificial intelligence", "AI strategy", "AI execution", "AI investment", "Operations"],
      audience: { "@type": "Audience", audienceType: "CEOs, CTOs, COOs and finance leaders at Indian businesses" },
      numberOfPages: 17,
      datePublished: "2027-01-14",
      inLanguage: "en-IN",
      isAccessibleForFree: true,
      author: { "@type": "Person", name: "Mohan Chute", url: "https://magicworksitsolutions.com/authors/mohan-chute" },
      publisher: { "@id": "https://magicworksitsolutions.com/#organization" },
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQ.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
  ],
};

export default function AI90DayExecutionPlaybookPage() {
  if (Date.now() < Date.parse(RELEASE_AT)) notFound();

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Hero + Gate */}
      <section className="bg-[#2A1B5C] text-[#F7F3EA] py-28 pb-20 min-h-[480px] relative overflow-hidden">
        <svg className="absolute right-[-220px] bottom-[-260px] w-[640px] h-[640px] pointer-events-none" viewBox="0 0 640 640" aria-hidden="true">
          <circle cx="320" cy="320" r="310" fill="none" stroke="#7C63D8" strokeWidth="1.5" opacity="0.4" />
          <circle cx="320" cy="320" r="225" fill="none" stroke="#D4A537" strokeWidth="1.5" opacity="0.7" />
          <circle cx="320" cy="320" r="140" fill="none" stroke="#7C63D8" strokeWidth="1.5" opacity="0.4" />
        </svg>
        <div className="max-w-[1120px] mx-auto px-8 relative">
          <nav className="flex flex-wrap items-center gap-2 text-[13px] text-[#C8B8FF] mb-6">
            <Link href="/" className="hover:text-[#D4A537] transition-colors no-underline text-[#C8B8FF]">Home</Link>
            <span className="opacity-50">/</span>
            <Link href="/insights" className="hover:text-[#D4A537] transition-colors no-underline text-[#C8B8FF]">Insights</Link>
            <span className="opacity-50">/</span>
            <Link href="/insights/reports" className="hover:text-[#D4A537] transition-colors no-underline text-[#C8B8FF]">Reports</Link>
            <span className="opacity-50">/</span>
            <span className="text-[#F7F3EA]">90-Day AI Execution Playbook</span>
          </nav>

          <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-16 items-center">
            <div>
              <span className="block font-bold text-[12px] uppercase tracking-[0.18em] text-[#D4A537] mb-4">Free Playbook · 2027</span>
              <h1 className="font-[family-name:var(--font-head)] font-bold text-[clamp(30px,4.4vw,46px)] leading-[1.12] text-[#F7F3EA] my-4">
                The 90-Day AI Execution Playbook
              </h1>
              <p className="text-[18px] leading-[1.55] text-[#C8B8FF] max-w-[520px] mb-8">
                Turning your 2027 roadmap into results. An executive field guide to prioritising AI investments, running
                controlled trials and making evidence-backed funding decisions. By Mohan Chute.
              </p>
              <div className="flex flex-wrap gap-2.5 mb-8">
                {["17 pages", "25 min read", "CEOs, CTOs, COOs & finance leaders"].map((c) => (
                  <span key={c} className="text-[12px] font-semibold text-[#F7F3EA] bg-white/[0.08] border border-white/[0.16] rounded-full px-3.5 py-[7px]">
                    {c}
                  </span>
                ))}
              </div>
              <ul className="list-none space-y-1">
                {["A 13-week delivery cadence for the first quarter", "Three decision gates at day 30, 60 and 90", "A value model and working sheets for steering meetings"].map((b) => (
                  <li key={b} className="relative pl-6 py-1.5 text-[15px] text-[#F7F3EA]">
                    <span className="absolute left-0 top-[13px] w-2 h-2 rounded-full bg-[#D4A537]" />
                    {b}
                  </li>
                ))}
              </ul>
            </div>
            <div id="get">
              <div className="bg-white rounded-[14px] border-t-[4px] border-t-[#D4A537] shadow-[0_24px_60px_rgba(0,0,0,0.28)] p-12">
                <GateForm />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What is inside */}
      <section className="py-24">
        <div className="max-w-[1120px] mx-auto px-8">
          <div className="max-w-[680px] mb-12">
            <span className="block font-bold text-[12px] uppercase tracking-[0.18em] text-[#5B3FBE] mb-3">What is inside</span>
            <h2 className="font-[family-name:var(--font-head)] font-bold text-[clamp(24px,3vw,30px)] text-[#2A1B5C] mt-3">
              From an approved roadmap to evidence in one quarter.
            </h2>
            <p className="text-[18px] leading-[1.55] text-[#3F3F4A] mt-3">
              Each workstream gets a business owner, a spending ceiling and an evidence deadline.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {PILLARS.map((p) => (
              <div key={p.num} className={`bg-white border border-[#D8D8DE] border-t-[3px] ${p.gold ? "border-t-[#D4A537]" : "border-t-[#5B3FBE]"} rounded-[10px] p-8`}>
                <div className="font-[family-name:var(--font-head)] font-bold text-[14px] text-[#D4A537]">{p.num}</div>
                <h3 className="font-[family-name:var(--font-head)] font-bold text-[17px] text-[#2A1B5C] mt-1.5 mb-2">{p.title}</h3>
                <p className="text-[14px] text-[#3F3F4A]">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What you will learn */}
      <section className="bg-[#EDE9F7] py-24">
        <div className="max-w-[1120px] mx-auto px-8">
          <div className="max-w-[680px] mb-12">
            <span className="block font-bold text-[12px] uppercase tracking-[0.18em] text-[#5B3FBE] mb-3">What you will learn</span>
            <h2 className="font-[family-name:var(--font-head)] font-bold text-[clamp(24px,3vw,30px)] text-[#2A1B5C] mt-3">
              Fund fewer things, with a clearer reason to exist.
            </h2>
          </div>
          <div className="grid md:grid-cols-2 gap-x-16 gap-y-1">
            {LEARNINGS.map((l) => (
              <div key={l} className="relative pl-8 py-2 text-[15.5px] text-[#1A1A22]">
                <span className="absolute left-0 top-[14px] w-[9px] h-[9px] rounded-full border-2 border-[#5B3FBE]" />
                {l}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Who it is for */}
      <section className="py-24">
        <div className="max-w-[1120px] mx-auto px-8">
          <div className="bg-white border border-[#D8D8DE] border-l-[4px] border-l-[#D4A537] rounded-[10px] p-12">
            <h2 className="font-[family-name:var(--font-head)] font-bold text-[24px] text-[#2A1B5C] mb-3">Who it is for</h2>
            <p className="text-[18px] leading-[1.55] text-[#3F3F4A] max-w-[720px]">
              CEOs, CTOs, COOs and finance leaders at Indian businesses, especially manufacturing and professional services,
              who have decided where AI belongs in their 2027 roadmap and now need it to produce evidence. Read{" "}
              <Link href="/blog/fy27-28-ai-budget-proof-within-90-days" className="text-[#5B3FBE] underline">
                Planning Your FY27-28 AI Budget
              </Link>{" "}
              for the short version, and the{" "}
              <Link href="/insights/reports/ai-pilot-to-scale-playbook" className="text-[#5B3FBE] underline">
                AI Pilot to Scale Playbook
              </Link>{" "}
              for what comes after a successful pilot.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="pb-24">
        <div className="max-w-[1120px] mx-auto px-8">
          <div className="max-w-[680px] mb-10">
            <span className="block font-bold text-[12px] uppercase tracking-[0.18em] text-[#5B3FBE] mb-3">Questions</span>
            <h2 className="font-[family-name:var(--font-head)] font-bold text-[clamp(24px,3vw,30px)] text-[#2A1B5C] mt-3">Before you download</h2>
          </div>
          <div>
            {FAQ.map(({ q, a }) => (
              <details key={q} className="group border-t border-[#D8D8DE] last:border-b">
                <summary className="flex justify-between items-center gap-6 py-6 cursor-pointer list-none [&::-webkit-details-marker]:hidden font-[family-name:var(--font-head)] font-bold text-[18px] text-[#2A1B5C]">
                  {q}
                  <span className="flex-none w-5 h-5 relative">
                    <span className="absolute top-[9px] left-0 w-5 h-[2px] bg-[#D4A537]" />
                    <span className="absolute top-0 left-[9px] w-[2px] h-5 bg-[#D4A537] transition-transform duration-200 group-open:scale-y-0" />
                  </span>
                </summary>
                <p className="text-[15.5px] text-[#3F3F4A] pb-6 leading-[1.6]">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-[#EDE9F7] py-24 text-center">
        <div className="max-w-[1120px] mx-auto px-8">
          <h2 className="font-[family-name:var(--font-head)] font-bold text-[clamp(24px,3vw,30px)] text-[#2A1B5C] max-w-[600px] mx-auto">
            Turn your 2027 roadmap into results.
          </h2>
          <div className="w-16 h-[3px] bg-[#D4A537] mx-auto my-6" />
          <p className="text-[#3F3F4A] max-w-[520px] mx-auto mb-8">Download the playbook and run your first quarter on evidence.</p>
          <a href="#get" className="inline-block bg-[#D4A537] text-[#2A1B5C] font-bold text-[13px] uppercase tracking-[0.08em] px-8 py-[15px] rounded-full hover:scale-[1.02] transition-transform no-underline">
            Get the playbook
          </a>
        </div>
      </section>
    </>
  );
}
