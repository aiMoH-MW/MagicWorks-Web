/**
 * create-purva-nov-dec-drafts.mjs
 *
 * Creates Purva Desai's three Nov/Dec 2026 articles in Sanity as DRAFTS (not visible on
 * the live site until promoted with publish-draft.mjs):
 *
 *   after-diwali  After Diwali: What to Do With Your Google and Meta Budgets   -> Tue 17 Nov 2026, 9:00 AM IST
 *   reels-leads   Why Your Reels Get Views but Few Enquiries                   -> Tue 24 Nov 2026, 9:00 AM IST
 *   budget-2027   The 2027 Digital Marketing Budget for Indian B2B             -> Tue  1 Dec 2026, 9:00 AM IST
 *
 * Source: Docs/Blogs/Purva/Nov-Dec-2026/<folder>/*.docx (+ .jpg cover), converted by
 * scripts/purva-nov/_convert.py into scripts/purva-nov/*.json.
 *
 * Run all:  node scripts/create-purva-nov-dec-drafts.mjs
 * Run one:  node scripts/create-purva-nov-dec-drafts.mjs after-diwali
 * Publish:  node scripts/publish-draft.mjs insight-purva-after-diwali-google-meta-budgets-november
 *           node scripts/publish-draft.mjs insight-purva-reels-views-few-enquiries-short-video-lead-gap
 *           node scripts/publish-draft.mjs insight-purva-2027-digital-marketing-budget-indian-b2b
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

const KEYS = ["after-diwali", "reels-leads", "budget-2027"];

async function createOne(key, author) {
  const data = JSON.parse(readFileSync(path.join(__dirname, "purva-nov", `${key}.json`), "utf8"));

  if (data.title.length > 120) throw new Error(`Title too long (${data.title.length})`);
  if (data.seoTitle.length > 60) throw new Error(`SEO title too long (${data.seoTitle.length}/60)`);
  if (data.excerpt.length > 155) throw new Error(`Excerpt too long (${data.excerpt.length}/155)`);
  if (JSON.stringify(data).includes("—")) throw new Error("Em dash found in content (site rule: none)");

  const imagePath = path.join(ROOT, data.image);
  if (!fs.existsSync(imagePath)) { console.error(`❌  Cover image not found: ${imagePath}`); process.exit(1); }

  console.log(`\n=== ${data.title} ===`);
  console.log("📤  Uploading cover image…");
  const asset = await client.assets.upload("image", fs.createReadStream(imagePath), { filename: `${data.slug}.jpg` });
  console.log(`✅  Image uploaded: ${asset._id}`);

  const doc = {
    _id: `drafts.${data.id}`,
    _type: "insight",
    title: data.title,
    seoTitle: data.seoTitle,
    slug: { _type: "slug", current: data.slug },
    excerpt: data.excerpt,
    author: { _type: "reference", _ref: author._id },
    publishedAt: data.publishedAt,
    categories: ["digital-marketing"],
    pillar: "digital-marketing",
    coverImage: { _type: "image", asset: { _type: "reference", _ref: asset._id }, alt: data.imageAlt },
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
    `*[_type == "teamMember" && (slug.current == "purva-desai" || name == "Purva Desai")][0]{ _id, name }`
  );
  if (!author) { console.error("❌  Could not find the Purva Desai teamMember record."); process.exit(1); }
  console.log(`👤  Author: ${author.name} (${author._id})`);

  for (const k of keys) await createOne(k, author);
  console.log("\n✅  Done.\n");
}

main().catch((err) => { console.error("\n❌  Fatal:", err.message); process.exit(1); });
