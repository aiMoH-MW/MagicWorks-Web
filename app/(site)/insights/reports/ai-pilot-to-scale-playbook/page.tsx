import type { Metadata } from "next";
import Link from "next/link";
import GateForm from "./_GateForm";

const URL_PATH = "/insights/reports/ai-pilot-to-scale-playbook";
const FULL_URL = `https://magicworksitsolutions.com${URL_PATH}`;

export const metadata: Metadata = {
  title: "AI Pilot to Scale Playbook: Free Guide for COOs",
  description:
    "Free playbook for Indian businesses: six scale gates, a 90 day plan and a rollout decision memo to move one AI pilot into company wide operation with control.",
  alternates: { canonical: URL_PATH },
  openGraph: {
    title: "The AI Pilot to Scale Playbook",
    description:
      "How to move one successful AI pilot into dependable company wide operation. Six gates, a 90 day plan and a rollout decision memo.",
    type: "website",
    url: FULL_URL,
  },
};

const PILLARS = [
  {
    num: "01",
    title: "Define the repeatable unit of work",
    body: "Clarify where the workflow begins, which cases qualify, and when control returns to a human.",
  },
  {
    num: "02",
    title: "Rebuild the data path",
    body: "Map source systems, transformations, permissions, logging and the authoritative records.",
  },
  {
    num: "03",
    title: "Assign operational ownership",
    body: "Name the business, data, technology, risk and support owners before the rollout starts.",
  },
  {
    num: "04",
    title: "Measure net value",
    body: "Count real production benefit after review time, exception load, support and operating cost.",
  },
  {
    num: "05",
    title: "Build controls around failure",
    body: "Test ordinary, rare and adverse cases, then define escalation and fallback rules.",
  },
  {
    num: "06",
    title: "Change the work with the people who do it",
    body: "Train by role, measure adoption and fix friction before calling the rollout complete.",
    gold: true,
  },
];

const LEARNINGS = [
  "Why a successful pilot is not yet a production operating model",
  "The six gates to clear before each rollout wave",
  "How to work out net capacity, not just time saved",
  "How to run a 90 day expansion plan in waves",
  "Which stop rules should pause a rollout",
  "What a rollout decision memo and steering group checklist look like",
  "How to count the full operating cost of an AI process",
  "Plain English answers to the questions boards and finance leads ask",
];

const FAQ = [
  {
    q: "What is the AI Pilot to Scale Playbook?",
    a: "A practical operator playbook for Indian businesses that have completed one promising AI pilot. It sets out six gates to test readiness, a 90 day expansion plan, a rollout decision memo and a steering group checklist. It is 14 pages.",
  },
  {
    q: "Who is it written for?",
    a: "COOs, process owners, finance leads and technology teams at midmarket Indian companies, especially manufacturers and professional services firms, that need a disciplined path from one pilot to wider use.",
  },
  {
    q: "Is it really free?",
    a: "Yes. You enter your details and download the PDF. We may occasionally share relevant insights, and you can unsubscribe anytime.",
  },
  {
    q: "Does it help if we have not run a pilot yet?",
    a: "It starts after one bounded pilot. If you are still choosing a first use case, read the AI Readiness Playbook first, then come back to this one.",
  },
  {
    q: "Is it tied to any vendor or tool?",
    a: "No. The playbook is vendor neutral. It covers evidence, ownership, controls and economics, which apply whichever tool you use.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": FULL_URL,
      name: "The AI Pilot to Scale Playbook",
      description:
        "A practical playbook for moving one successful AI pilot into dependable company wide operation. Six gates, a 90 day plan and a rollout decision memo.",
      isPartOf: {
        "@type": "WebSite",
        name: "MagicWorks IT Solutions",
        url: "https://magicworksitsolutions.com",
      },
      inLanguage: "en-IN",
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://magicworksitsolutions.com/" },
        { "@type": "ListItem", position: 2, name: "Insights", item: "https://magicworksitsolutions.com/insights" },
        { "@type": "ListItem", position: 3, name: "Reports", item: "https://magicworksitsolutions.com/insights/reports" },
        { "@type": "ListItem", position: 4, name: "AI Pilot to Scale Playbook", item: FULL_URL },
      ],
    },
    {
      "@type": "Report",
      name: "The AI Pilot to Scale Playbook",
      headline: "Moving one successful pilot into company wide operation",
      about: ["Artificial intelligence", "AI pilots", "AI rollout", "Operations", "Change management"],
      audience: {
        "@type": "Audience",
        audienceType: "COOs, process owners, finance leads and technology teams at Indian businesses",
      },
      numberOfPages: 14,
      inLanguage: "en-IN",
      isAccessibleForFree: true,
      author: { "@type": "Person", name: "Mohan Chute" },
      publisher: {
        "@type": "Organization",
        name: "MagicWorks IT Solutions Pvt. Ltd.",
        url: "https://magicworksitsolutions.com",
      },
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQ.map(({ q, a }) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    },
  ],
};

export default function AIPilotToScalePlaybookPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero + Gate */}
      <section className="bg-[#2A1B5C] text-[#F7F3EA] py-28 pb-20 min-h-[480px] relative overflow-hidden">
        <svg
          className="absolute right-[-220px] bottom-[-260px] w-[640px] h-[640px] pointer-events-none"
          viewBox="0 0 640 640"
          aria-hidden="true"
        >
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
            <span className="text-[#F7F3EA]">AI Pilot to Scale Playbook</span>
          </nav>

          <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-16 items-center">
            <div>
              <span className="block font-bold text-[12px] uppercase tracking-[0.18em] text-[#D4A537] mb-4">
                Free Playbook · 2026
              </span>
              <h1 className="font-[family-name:var(--font-head)] font-bold text-[clamp(30px,4.4vw,46px)] leading-[1.12] text-[#F7F3EA] my-4">
                The AI Pilot to Scale Playbook
              </h1>
              <p className="text-[18px] leading-[1.55] text-[#C8B8FF] max-w-[520px] mb-8">
                Moving one successful pilot into company wide operation, without losing control,
                quality or commercial discipline. Written by Mohan Chute for Indian operators.
              </p>
              <div className="flex flex-wrap gap-2.5 mb-8">
                {["14 pages", "20 min read", "COOs, process owners & finance leads"].map((c) => (
                  <span
                    key={c}
                    className="text-[12px] font-semibold text-[#F7F3EA] bg-white/[0.08] border border-white/[0.16] rounded-full px-3.5 py-[7px]"
                  >
                    {c}
                  </span>
                ))}
              </div>
              <ul className="list-none space-y-1">
                {[
                  "Six gates to test scale readiness",
                  "A 90 day expansion plan with stop rules",
                  "A rollout decision memo and steering group checklist",
                ].map((b) => (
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
            <span className="block font-bold text-[12px] uppercase tracking-[0.18em] text-[#5B3FBE] mb-3">
              What is inside
            </span>
            <h2 className="font-[family-name:var(--font-head)] font-bold text-[clamp(24px,3vw,30px)] text-[#2A1B5C] mt-3">
              Six gates between a pilot win and normal work.
            </h2>
            <p className="text-[18px] leading-[1.55] text-[#3F3F4A] mt-3">
              Each gate should be evidenced before the next wave of the rollout expands.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {PILLARS.map((p) => (
              <div
                key={p.num}
                className={`bg-white border border-[#D8D8DE] border-t-[3px] ${
                  p.gold ? "border-t-[#D4A537]" : "border-t-[#5B3FBE]"
                } rounded-[10px] p-8`}
              >
                <div className="font-[family-name:var(--font-head)] font-bold text-[14px] text-[#D4A537]">
                  {p.num}
                </div>
                <h3 className="font-[family-name:var(--font-head)] font-bold text-[17px] text-[#2A1B5C] mt-1.5 mb-2">
                  {p.title}
                </h3>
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
            <span className="block font-bold text-[12px] uppercase tracking-[0.18em] text-[#5B3FBE] mb-3">
              What you will learn
            </span>
            <h2 className="font-[family-name:var(--font-head)] font-bold text-[clamp(24px,3vw,30px)] text-[#2A1B5C] mt-3">
              Scale only when the result can survive ordinary days.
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
            <h2 className="font-[family-name:var(--font-head)] font-bold text-[24px] text-[#2A1B5C] mb-3">
              Who it is for
            </h2>
            <p className="text-[18px] leading-[1.55] text-[#3F3F4A] max-w-[720px]">
              COOs, process owners, finance leads and technology teams at midmarket Indian
              companies who have finished one promising AI pilot and need a clear, disciplined
              way to decide whether and how to expand it. Read the{" "}
              <Link href="/blog/ai-pilot-to-scale-playbook" className="text-[#5B3FBE] underline">
                companion article
              </Link>{" "}
              for the short version.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="pb-24">
        <div className="max-w-[1120px] mx-auto px-8">
          <div className="max-w-[680px] mb-10">
            <span className="block font-bold text-[12px] uppercase tracking-[0.18em] text-[#5B3FBE] mb-3">
              Questions
            </span>
            <h2 className="font-[family-name:var(--font-head)] font-bold text-[clamp(24px,3vw,30px)] text-[#2A1B5C] mt-3">
              Before you download
            </h2>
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
            Turn one pilot into dependable operations.
          </h2>
          <div className="w-16 h-[3px] bg-[#D4A537] mx-auto my-6" />
          <p className="text-[#3F3F4A] max-w-[520px] mx-auto mb-8">
            Download the playbook and decide your next wave on evidence.
          </p>
          <a
            href="#get"
            className="inline-block bg-[#D4A537] text-[#2A1B5C] font-bold text-[13px] uppercase tracking-[0.08em] px-8 py-[15px] rounded-full hover:scale-[1.02] transition-transform no-underline"
          >
            Get the playbook
          </a>
        </div>
      </section>
    </>
  );
}
