// MagicWorks newsletter issues shown at /newsletter and /newsletter/<slug>.
// Each issue's web edition lives in content/newsletters/<slug>.html, generated from the
// email HTML by scripts/newsletters/_convert.py. Newest issue first.

export type NewsletterIssue = {
  slug: string;
  issue: number;
  title: string;
  headline: string;
  summary: string; // also the meta description (max 155 characters)
};

export const NEWSLETTERS: NewsletterIssue[] = [
  {
    slug: "2026-in-review-2027-ahead",
    issue: 7,
    title: "2026 in Review, 2027 Ahead",
    headline: "2026 was the year AI stopped being optional. Here is what 2027 decides.",
    summary: "A short, honest look back at what changed in 2026, and the three things worth planning for in 2027. No hype, just what the data points to.",
  },
  {
    slug: "ai-that-actually-works",
    issue: 6,
    title: "AI That Actually Works",
    headline: "Everyone bought the AI tools. Almost nobody changed the work.",
    summary: "Adoption is nearly universal now. Real productivity is not. The difference is not the software you bought, it is how the work itself changes.",
  },
  {
    slug: "judgment-vs-execution",
    issue: 5,
    title: "Judgment vs Execution",
    headline: "AI made execution cheap. Judgment is now the expensive part.",
    summary: "Anyone can execute now. Knowing what is worth doing is the hard part, and the valuable one. A read on judgment in the age of cheap execution.",
  },
  {
    slug: "thought-leadership-and-geo",
    issue: 4,
    title: "Thought Leadership and GEO",
    headline: "AI already knows who the expert is. It just might not be you.",
    summary: "Buyers now ask AI who the expert is, and it answers with names. Here is how senior leaders get named, and how to make sure one of them is yours.",
  },
  {
    slug: "speed-and-structure",
    issue: 3,
    title: "Speed and Structure",
    headline: "Your website has two audiences. One of them is not human.",
    summary: "One visitor is an impatient human burning your ad spend. The other is an AI agent reading your code. Most websites fail both. Here is the fix.",
  },
  {
    slug: "the-ai-search-shift",
    issue: 2,
    title: "The AI Search Shift",
    headline: "Your customers now ask a machine. Are you in the answer?",
    summary: "Search stopped being a list of links. It is now an answer, and your business is either in it or invisible. What that shift means for you.",
  },
  {
    slug: "the-intelligence-loop",
    issue: 1,
    title: "The Intelligence Loop",
    headline: "The rules of digital visibility just changed. Here is what is moving.",
    summary: "Our inaugural issue: the coming Google Ads change in India, a 90-day playbook, the GEO opportunity, and three signals Indian businesses cannot miss.",
  },
];

export const issueLabel = (n: number) => `Issue ${String(n).padStart(2, "0")}`;
