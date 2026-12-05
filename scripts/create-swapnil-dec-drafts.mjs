/**
 * create-swapnil-dec-drafts.mjs
 *
 * Creates Swapnil Ughade's December 2026 marketplace articles in Sanity as DRAFTS
 * (auto-published on the day; manual fallback with publish-draft.mjs):
 *
 *   trends   2027 Marketplace Trends in India                   -> Thu  3 Dec 2026, 8:00 AM IST
 *   pricing  Marketplace Pricing Models in India                -> Tue  8 Dec 2026, 8:00 AM IST
 *   hiring   The Marketplace Hiring Plan for 2027               -> Fri 11 Dec 2026, 8:00 AM IST
 *   board    Marketplace Founders: Board Meeting Review         -> Mon 21 Dec 2026, 8:00 AM IST
 *
 * ORDER MATTERS: hiring links to pricing, so publish in date order.
 * Each post gets the 2500x1000 banner as coverImage and the 1200x800 thumbnail as cardImage.
 *
 * Source: Docs/Blogs/Swapnil/Dec/<folder>/, converted by scripts/swapnil-dec/_convert.py.
 *
 * Run all:  node scripts/create-swapnil-dec-drafts.mjs
 * Run one:  node scripts/create-swapnil-dec-drafts.mjs trends
 * Publish:  node scripts/publish-draft.mjs insight-swapnil-2027-marketplace-trends-india-edtech-b2b-sourcing-wellness
 *           node scripts/publish-draft.mjs insight-swapnil-marketplace-pricing-models-india-commission-subscription-hybrid
 *           node scripts/publish-draft.mjs insight-swapnil-marketplace-hiring-plan-2027-first-roles-after-product-market-fi
 * Requires .env.local with NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET, SANITY_API_TOKEN
 */

import { createClient } from "@sanity/client";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";
import { readFileSync } from "fs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "../.."); // "MagicWorks Web" folder (contains Docs/)

const envPath = path.join(__dirname, "../.env.local");
if (!fs.existsSync(envPath)) { console.error("❌  .env.local not found"); process.exit(1); }

const env = {};
for (const line of readFileSync(envPath, "utf8").split("\n")) {
  const [kk, ...v] = line.split("=");
  if (kk?.trim() && v.length) env[kk.trim()] = v.join("=").trim().replace(/^['"]|['"]$/g, "");
}

const PROJECT_ID = env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const DATASET    = env.NEXT_PUBLIC_SANITY_DATASET ?? "production";
const TOKEN      = env.SANITY_API_TOKEN;

if (!PROJECT_ID) { console.error("❌  NEXT_PUBLIC_SANITY_PROJECT_ID missing"); process.exit(1); }
if (!TOKEN)      { console.error("❌  SANITY_API_TOKEN missing"); process.exit(1); }

const client = createClient({ projectId: PROJECT_ID, dataset: DATASET, apiVersion: "2024-01-01", token: TOKEN, useCdn: false });

const KEYS = ["trends", "pricing", "hiring", "board"];

async function createOne(key, author) {
  const data = JSON.parse(readFileSync(path.join(__dirname, "swapnil-dec", `${key}.json`), "utf8"));

  if (data.title.length > 120) throw new Error(`Title too long (${data.title.length})`);
  if (data.seoTitle.length > 60) throw new Error(`SEO title too long (${data.seoTitle.length}/60)`);
  if (data.excerpt.length > 155) throw new Error(`Excerpt too long (${data.excerpt.length}/155)`);
  if (JSON.stringify(data).includes("—")) throw new Error("Em dash found in content (site rule: none)");

  console.log(`\n=== ${data.title} ===`);
  const upload = async (rel, filename) => {
    const p = path.join(ROOT, rel);
    if (!fs.existsSync(p)) { console.error(`❌  Image not found: ${p}`); process.exit(1); }
    console.log(`📤  Uploading ${filename}…`);
    return (await client.assets.upload("image", fs.createReadStream(p), { filename }))._id;
  };
  const coverId = await upload(data.image, `${data.slug}.jpg`);
  const cardId = await upload(data.card, `${data.slug}-card${path.extname(data.card)}`);

  const doc = {
    _id: `drafts.${data.id}`,
    _type: "insight",
    title: data.title,
    seoTitle: data.seoTitle,
    slug: { _type: "slug", current: data.slug },
    excerpt: data.excerpt,
    author: { _type: "reference", _ref: author._id },
    publishedAt: data.publishedAt,
    categories: ["industry-insights"],
    category: "industry-insights", // legacy field still required by the deployed schema
    pillar: "platform-consultation",
    coverImage: { _type: "image", asset: { _type: "reference", _ref: coverId }, alt: data.imageAlt },
    cardImage: { _type: "image", asset: { _type: "reference", _ref: cardId }, alt: data.imageAlt },
    body: data.body,
    faq: data.faq,
    tags: data.tags,
    isGated: false,
  };

  const created = await client.createOrReplace(doc);
  console.log(`✅  Draft created: ${created._id}  (live date ${data.publishedAt})`);
  console.log(`    Publish with: node scripts/publish-draft.mjs ${data.id}`);
}

async function main() {
  const only = process.argv[2];
  const keys = only ? [only] : KEYS;
  for (const k of keys) if (!KEYS.includes(k)) { console.error(`❌  Unknown article "${k}". Use ${KEYS.join(", ")}.`); process.exit(1); }

  const author = await client.fetch(
    `*[_type == "teamMember" && (slug.current == "swapnil-ughade" || name match "Swapnil*")][0]{ _id, name }`
  );
  if (!author) { console.error("❌  Could not find the Swapnil Ughade teamMember record."); process.exit(1); }
  console.log(`👤  Author: ${author.name} (${author._id})`);

  for (const k of keys) await createOne(k, author);
  console.log("\n✅  Done.\n");
}

main().catch((err) => { console.error("\n❌  Fatal:", err.message); process.exit(1); });
