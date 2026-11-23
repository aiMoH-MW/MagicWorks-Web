/**
 * publish-purva-who-owns-the-middle.mjs
 *
 * Publishes Purva Desai's blog "Marketing Craft and Marketing Systems: Who Owns the Middle?"
 * LIVE immediately (publishedAt = the moment you run it).
 *
 * Source: Docs/Blogs/Purva/Section_Marketing_Craft_and_Systems_Who_Owns_the_Middle_Blog/
 *   - Cover (article banner, 2500 x 1000): Marketing_Craft_and_Systems_Who_Owns_the_Middle_Blog.jpg
 *   - Card  (listing card,    1200 x 800): Section_Marketing_Craft_and_Systems_Who_Owns_the_Middle_Blog.jpg
 *
 * Run:  node scripts/publish-purva-who-owns-the-middle.mjs
 * Requires .env.local with NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET, SANITY_API_TOKEN
 */

import { createClient } from "@sanity/client";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";
import { readFileSync } from "fs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "../.."); // "MagicWorks Web" folder (contains Docs/)
const SRC = path.join(ROOT, "Docs/Blogs/Purva/Section_Marketing_Craft_and_Systems_Who_Owns_the_Middle_Blog");

const envPath = path.join(__dirname, "../.env.local");
if (!fs.existsSync(envPath)) { console.error("❌  .env.local not found"); process.exit(1); }
const env = {};
for (const line of readFileSync(envPath, "utf8").split("\n")) {
  const [kk, ...v] = line.split("=");
  if (kk?.trim() && v.length) env[kk.trim()] = v.join("=").trim().replace(/^['"]|['"]$/g, "");
}
const PROJECT_ID = env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const DATASET = env.NEXT_PUBLIC_SANITY_DATASET ?? "production";
const TOKEN = env.SANITY_API_TOKEN;
if (!PROJECT_ID || !TOKEN) { console.error("❌  Sanity env vars missing"); process.exit(1); }
const client = createClient({ projectId: PROJECT_ID, dataset: DATASET, apiVersion: "2024-01-01", token: TOKEN, useCdn: false });

// ── Portable Text helpers ────────────────────────────────────────────────
let n = 0;
const k = () => `wom${String(++n).padStart(3, "0")}`;
const span = (text, marks = []) => ({ _type: "span", _key: k(), text, marks });
const block = (style, children, markDefs = [], extra = {}) => ({ _type: "block", _key: k(), style, markDefs, children, ...extra });
const p = (text) => block("normal", [span(text)]);
const h2 = (text) => block("h2", [span(text)]);
const h3 = (text) => block("h3", [span(text)]);
const bullet = (text) => block("normal", [span(text)], [], { listItem: "bullet", level: 1 });
const numBold = (bold, rest) => block("normal", [span(bold, ["strong"]), span(" " + rest)], [], { listItem: "number", level: 1 });
const linked = (parts) => {
  const markDefs = [];
  const children = parts.map((pt) => {
    if (typeof pt === "string") return span(pt);
    const key = k();
    markDefs.push({ _key: key, _type: "link", href: pt.href });
    return span(pt.text, [key]);
  });
  return block("normal", children, markDefs);
};
const table = (colLabel, colA, colB, rows) => ({
  _type: "comparisonTable", _key: k(), colLabel, colA, colB,
  rows: rows.map(([metric, a, b]) => ({ _type: "row", _key: k(), metric, a, b })),
});

// ── Content ──────────────────────────────────────────────────────────────
const POST = {
  id: "insight-purva-marketing-craft-systems-who-owns-the-middle",
  slug: "marketing-craft-and-marketing-systems-who-owns-the-middle",
  title: "Marketing Craft and Marketing Systems: Who Owns the Middle?",
  seoTitle: "Marketing Craft and Marketing Systems: Who Owns the Middle?",
  excerpt: "Marketing is splitting into craft and systems. See who should own the middle, how AI changes it, and five steps you can start this week.",
  coverFile: "Marketing_Craft_and_Systems_Who_Owns_the_Middle_Blog.jpg",
  coverAlt: "Two overlapping circular rings in indigo and violet meeting at a single gold point, showing marketing craft and marketing systems coming together",
  cardFile: "Section_Marketing_Craft_and_Systems_Who_Owns_the_Middle_Blog.jpg",
  cardAlt: "Who Owns the Middle? Marketing craft and marketing systems coming together",
  tags: ["marketing craft and marketing systems", "who owns the middle of marketing", "who should own AI in marketing", "marketing operations vs CMO", "B2B marketing leadership structure"],
};

const body = [
  p("Craft gives your brand meaning. Systems give it momentum. The middle gives it direction."),
  p("Look at how marketing teams are organised today and you will notice a pattern. The work is settling into two disciplines, marketing craft and marketing systems, each with its own skills, tools and leaders. This shift has been building for years. AI is now making it easier to see."),
  p("It is a healthy development. Deeper specialisation produces sharper creative work and sturdier systems. It also raises one question that deserves a clear answer: who owns the middle, the place where the two disciplines meet and turn into revenue?"),
  p("This article explains what each discipline brings, what the middle really is, and why AI raises its importance. You will also see how to assign ownership in a way that suits your business, and a short plan you can start this week."),

  h2("Two disciplines, two sets of strengths"),
  p("Think of marketing systems as the science. It covers data, technology, AI, measurement, acquisition and retention. The people here enjoy clean dashboards, tested hypotheses and repeatable processes. Their gift is making results predictable and scalable."),
  p("Think of marketing craft as the art. It covers brand, positioning, customer understanding, creative and strategy. The people here enjoy a sharp insight, a memorable idea and a story that makes a buyer feel understood. Their gift is making a business matter to the people it serves."),
  block("normal", [span("Marketing systems (the science):", ["strong"]), span(" data and analytics, technology and automation, AI, measurement, acquisition and retention.")], [], { listItem: "bullet", level: 1 }),
  block("normal", [span("Marketing craft (the art):", ["strong"]), span(" brand, positioning, customer understanding, creative and strategy.")], [], { listItem: "bullet", level: 1 }),
  p("Some topics sit in both camps. Customer understanding, for example, needs research craft and data discipline together. Treat the two lists as two centres of gravity rather than two sealed boxes."),

  h2("Why specialisation is good news"),
  p("Specialisation lets people go deep. A systems specialist can build a measurement model that a generalist would never have time to design. A craft specialist can spend weeks understanding why buyers hesitate, then turn that into a positioning line that does real work."),
  p("Deep skill is a competitive advantage, and it is worth protecting. The opportunity is to pair each specialist with a clear way of working together. Teams that do this keep the depth and gain alignment."),
  p("Research on B2B growth points the same way. Work by Les Binet and Peter Field with the LinkedIn B2B Institute found that B2B effectiveness tends to peak when roughly 46% of budget goes to brand building and 54% to activation (Binet and Field, LinkedIn B2B Institute, 2019). The exact ratio varies by category and context, so treat it as a guide rather than a rule. The useful lesson is that craft and systems both earn their share, and someone needs to decide the balance."),

  h2("What the middle actually is"),
  p("The middle is the set of decisions that neither discipline can make alone. It includes questions such as these:"),
  bullet("Which audience do we prioritise this quarter, and why?"),
  bullet("Which metric tells us our positioning is working?"),
  bullet("What should automation handle, and what should stay human?"),
  bullet("How do we split budget between building the brand and capturing demand?"),
  bullet("Which tools earn a place in the stack, and what will we use them for?"),
  p("When these decisions have an owner, craft and systems amplify each other. When they do not, two quiet patterns tend to appear. Both are easy to spot early, which is good news."),
  h3("Pattern one: efficient systems, unclear direction"),
  p("A well-built system optimises whatever it is pointed at. If the direction is vague, it becomes very efficient at pursuing the wrong goal. Cost per lead improves while lead quality stays flat. The dashboard looks healthy, and the sales team still asks for better enquiries."),
  h3("Pattern two: strong craft, loose operations"),
  p("A great idea needs a route to revenue. Without tracking, clean handoffs and consistent follow-up, even a beautiful campaign leaves little evidence of what it achieved. The creative team feels proud, and the finance team cannot see the link to pipeline."),
  p("Both patterns are signals, not failures. They tell you the middle is ready for an owner."),

  h2("A useful data point: technology without shared direction"),
  p("Gartner's 2023 Marketing Technology Survey of 405 marketing leaders found that organisations used only 33% of their martech stack's capabilities on average. That compares with 42% in 2022 and 58% in 2020. In the same research, technology took about a quarter of marketing budgets (Gartner, 2023)."),
  p("Gartner named complexity, customer data challenges and inflexible governance as the most common impediments. Our reading is that this is also a middle opportunity. Tools are often chosen on the systems side, while the craft side defines what those tools should help customers feel and do. When both voices shape tool selection and the roadmap, utilisation has a much better chance to rise."),
  p("The same research carries encouraging news. Organisations using more than half of their stack were significantly less likely to be asked to cut martech budgets (Gartner, 2023). Better use earns trust and continued investment."),

  h2("Why AI raises the importance of the middle"),
  p("AI touches both disciplines. It drafts content, builds audiences, analyses performance and automates follow-up. That makes it everybody's tool, and so it can easily become nobody's responsibility. Many teams ask who should own AI. A more useful question is where AI decisions get made."),
  p("AI decisions have two halves. The craft half asks: what do we want to say, to whom, and in what voice? The systems half asks: what data feeds this, how do we measure it, and what are the guardrails? An AI programme with only the systems half produces fast, generic output. One with only the craft half produces strong ideas that cannot scale."),
  p("At MagicWorks, we describe this as human strategy, machine acceleration. People set the direction. Machines carry it further and faster. That sentence works only when direction and acceleration are planned together, and that planning happens in the middle."),
  linked([
    "Search visibility is a good example. AI answer engines favour content that is clearly positioned, which is craft, and well structured, which is systems. Our work in ",
    { text: "search and answer engine optimisation", href: "/services/digital-marketing/seo-aeo" },
    " and ",
    { text: "thought leadership for generative engines", href: "/services/digital-marketing/thought-leadership-geo" },
    " sits in exactly this overlap.",
  ]),
  p("This is why AI belongs in the middle rather than inside a single team. Placing it there lets every function benefit and keeps accountability clear."),

  h2("Who should own the middle? Five candidates compared"),
  p("Each candidate brings a real strength. The best choice depends on which strength your business needs most at its current stage, and which supporting strengths you pair with it."),
  table("Candidate", "Natural strength", "Best paired with", [
    ["CMO", "Owns strategy, brand and budget, and answers for growth", "A strong systems lead who turns strategy into measurement"],
    ["CRO", "Owns revenue and sees the full pipeline", "A craft voice that protects positioning and brand beyond the quarter"],
    ["RevOps", "Owns process, data and the handoffs between marketing and sales", "Craft input on messaging and customer understanding"],
    ["Marketing ops", "Owns tools, workflows and reporting", "A senior sponsor who sets direction and priorities"],
    ["A new integrator role", "Built for the middle, with fluency in both disciplines", "Clear authority, a shared scorecard and executive backing"],
  ]),
  p("No single title wins everywhere. Size and stage matter. In a smaller team, the CMO or Head of Marketing usually carries the middle naturally. As the team grows and the systems side deepens, a dedicated integrator, such as a Head of Marketing Strategy and Operations, starts to pay off."),

  h2("One person or shared accountability?"),
  p("Our answer is both, applied to different things. Give one person ownership of the middle. Share accountability for the outcomes it produces."),
  p("One owner matters because decisions in the middle need a tiebreaker. When the brand view and the performance view differ, someone should be able to decide, explain the reasoning and move forward. Without that person, decisions wait for consensus and momentum slows."),
  p("Shared accountability matters because results come from both sides. Craft and systems leaders should be measured on the same outcomes: qualified pipeline, customer retention and revenue per marketing rupee. When both carry the same scorecard, collaboration becomes the natural choice."),
  p("Does this person need to be an expert in both disciplines? No. They need enough fluency to ask good questions on both sides, respect for both specialisms and the authority to align them. Curiosity matters more than a perfect CV."),

  h2("Three working agreements that make the middle work"),
  h3("1. One shared scorecard"),
  p("Build a single scorecard that mixes craft indicators and systems indicators. Branded search demand, enquiry quality, sales cycle length, win rate, cost per qualified opportunity and retention can sit together. Both teams review the same page every month."),
  h3("2. A monthly bridge review"),
  p("Hold one standing 60-minute meeting where craft and systems leads review the scorecard, agree one priority and decide what to stop. Keep the agenda short: what we learned, what we will change and who owns it."),
  h3("3. An AI use-case register"),
  p("List every AI use in marketing in one shared document. For each one, record the craft brief (audience, message and voice), the systems guardrail (data source, measure and review step) and a named owner. The register keeps AI work visible, consistent and easy to improve."),

  h2("Where to start this week"),
  p("You do not need a reorganisation to begin. Five small steps are enough to make the middle visible."),
  numBold("Map your middle.", "List the five decisions that currently fall between craft and systems in your team. Note who makes each one today."),
  numBold("Name an owner.", "Pick one person to own those decisions for the next quarter. Write the decision rights on a single page."),
  numBold("Draft the scorecard.", "Choose six to eight indicators, half from craft and half from systems. Agree where each number will come from."),
  numBold("Start the AI register.", "Add every AI tool your team uses today, with an owner for each."),
  numBold("Book the first bridge review.", "Place it on the calendar within four weeks and invite both leads."),
  p("Small, visible steps build trust quickly. Within one quarter, you will have a clearer picture of how craft and systems support each other in your business."),

  h2("The opportunity ahead"),
  p("Marketing is becoming richer, not more fragmented. Craft gives your business meaning. Systems give it momentum. The middle gives it direction. Businesses that name an owner for the middle, give it a shared scorecard and place AI inside it will compound results faster than those that leave it to chance."),
  p("At MagicWorks, we bring both disciplines together for growth-minded businesses, with strategy, creative, web engineering and automation working as one system. If you would like to see how the middle looks in your own marketing, we would be glad to help."),
  { _type: "callout", _key: k(), variant: "info", title: "Ready to strengthen the middle of your marketing?",
    body: "Book a discovery call or get a free audit, and we will show you where craft and systems can work better together." },
  linked([{ text: "Book a discovery call", href: "/contact" }, " or ", { text: "get a free audit", href: "/contact" }, "."]),

  h2("Sources"),
  block("normal", [
    span("Gartner, \"Gartner Survey Finds 63% of Marketing Leaders Plan to Invest in Generative AI in the Next 24 Months\", press release, 23 August 2023 (2023 Marketing Technology Survey of 405 marketing leaders, conducted May and June 2023). Primary source: "),
    span("gartner.com", ["src1"]), span("."),
  ], [{ _key: "src1", _type: "link", href: "https://www.gartner.com/en/newsroom/press-releases/2023-08-23-gartner-survey-finds-63-percent-of-marketing-leaders-plan-to-invest-in-generative-ai-in-the-next-24-months" }], { listItem: "number", level: 1 }),
  block("normal", [
    span("LinkedIn B2B Institute, with Les Binet and Peter Field, \"How B2B marketing really drives growth\", LinkedIn Marketing Solutions blog, 2019 (46% brand building to 54% activation guidance for B2B). Primary source: "),
    span("business.linkedin.com", ["src2"]), span("."),
  ], [{ _key: "src2", _type: "link", href: "https://business.linkedin.com/en-uk/marketing-solutions/blog/posts/B2B-Marketing/2019/How-B2B-marketing-really-drives-growth" }], { listItem: "number", level: 1 }),
];

const faq = [
  { _key: k(), question: "What is the difference between marketing craft and marketing systems?", answer: "Marketing craft covers brand, positioning, customer understanding, creative and strategy. It decides what you say and to whom. Marketing systems cover data, technology, AI, measurement, acquisition and retention. They decide how reliably and how widely your message reaches people and how you measure the result." },
  { _key: k(), question: "Who should own AI in a marketing team?", answer: "Assign AI decisions to the middle, with one accountable owner and input from both craft and systems. A shared AI use-case register helps. Each entry records the creative brief, the data and measurement guardrails and a named owner." },
  { _key: k(), question: "Should the CMO or marketing operations own the middle?", answer: "Either can, depending on your stage. In smaller teams, the CMO or Head of Marketing usually carries it. In larger teams, a dedicated integrator role often works well, supported by marketing operations. Whoever owns it needs authority over priorities and a scorecard shared with both sides." },
  { _key: k(), question: "How can a growing business in India manage this without hiring a new role?", answer: "Start with the three working agreements: a shared scorecard, a monthly bridge review and an AI use-case register. Assign them to your Head of Marketing or founder as a defined responsibility for one quarter. A specialist partner can also bring both craft and systems skills while your internal team grows." },
];

// ── Publish ──────────────────────────────────────────────────────────────
async function upload(file) {
  const abs = path.join(SRC, file);
  if (!fs.existsSync(abs)) { console.error(`❌  Image not found: ${abs}`); process.exit(1); }
  console.log(`📤  Uploading ${file}…`);
  const asset = await client.assets.upload("image", fs.createReadStream(abs), { filename: file });
  return asset._id;
}

async function main() {
  if (POST.seoTitle.length > 60) throw new Error(`SEO title too long (${POST.seoTitle.length}/60)`);
  if (POST.excerpt.length > 155) throw new Error(`Excerpt too long (${POST.excerpt.length}/155)`);
  if (JSON.stringify({ POST, body, faq }).match(/[—–]/)) throw new Error("Em or en dash found in content");

  const author = await client.fetch(`*[_type == "teamMember" && (slug.current == "purva-desai" || name == "Purva Desai")][0]{ _id, name }`);
  if (!author) { console.error("❌  Could not find the Purva Desai teamMember record."); process.exit(1); }
  console.log(`👤  Author: ${author.name}`);

  const coverId = await upload(POST.coverFile);
  const cardId = await upload(POST.cardFile);

  const doc = {
    _id: POST.id,
    _type: "insight",
    title: POST.title,
    seoTitle: POST.seoTitle,
    slug: { _type: "slug", current: POST.slug },
    excerpt: POST.excerpt,
    author: { _type: "reference", _ref: author._id },
    publishedAt: new Date().toISOString(),
    categories: ["digital-marketing"],
    category: "digital-marketing",
    pillar: "digital-marketing",
    coverImage: { _type: "image", asset: { _type: "reference", _ref: coverId }, alt: POST.coverAlt },
    cardImage: { _type: "image", asset: { _type: "reference", _ref: cardId }, alt: POST.cardAlt },
    body,
    faq,
    tags: POST.tags,
    isGated: false,
  };

  await client.transaction().createOrReplace(doc).delete(`drafts.${POST.id}`).commit();
  console.log(`\n✅  LIVE: https://magicworksitsolutions.com/blog/${POST.slug}`);
  console.log("    (the blog list refreshes within about 5 minutes)");
}

main().catch((err) => { console.error("\n❌  Fatal:", err.message); process.exit(1); });
