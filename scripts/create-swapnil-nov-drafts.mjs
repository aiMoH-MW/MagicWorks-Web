/**
 * create-swapnil-nov-drafts.mjs
 *
 * Creates Swapnil Ughade's three November 2026 marketplace articles in Sanity as
 * DRAFTS (not visible on the live site until promoted with publish-draft.mjs):
 *
 *   dpdp            B2B Sourcing Marketplaces and India's DPDP Act    -> Thu 12 Nov 2026, 8:00 AM IST
 *   unit-economics  Marketplace Unit Economics: The Three Numbers      -> Thu 19 Nov 2026, 8:00 AM IST
 *   pivot           When to Pivot a Marketplace Business Model         -> Thu 26 Nov 2026, 8:00 AM IST
 *
 * ORDER MATTERS: unit-economics links to dpdp, and pivot links to unit-economics,
 * so publish them in date order.
 *
 * Source: Docs/Blogs/Swapnil/Nov/<folder>/<folder>_v2.md (+ .jpg cover), converted by
 * scripts/swapnil-nov/_convert.py into scripts/swapnil-nov/*.json.
 *
 * Run all:  node scripts/create-swapnil-nov-drafts.mjs
 * Run one:  node scripts/create-swapnil-nov-drafts.mjs dpdp
 * Publish:  node scripts/publish-draft.mjs insight-swapnil-b2b-sourcing-marketplaces-dpdp-act-platform-founders
 *           node scripts/publish-draft.mjs insight-swapnil-marketplace-unit-economics-three-numbers-seed-round
 *           node scripts/publish-draft.mjs insight-swapnil-when-to-pivot-marketplace-business-model-five-warning-signs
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

const KEYS = ["dpdp", "unit-economics", "pivot"];

async function createOne(key, author) {
  const data = JSON.parse(readFileSync(path.join(__dirname, "swapnil-nov", `${key}.json`), "utf8"));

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
    categories: ["industry-insights"],
    pillar: "platform-consultation",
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
    `*[_type == "teamMember" && (slug.current == "swapnil-ughade" || name match "Swapnil*")][0]{ _id, name }`
  );
  if (!author) { console.error("❌  Could not find the Swapnil Ughade teamMember record."); process.exit(1); }
  console.log(`👤  Author: ${author.name} (${author._id})`);

  for (const k of keys) await createOne(k, author);
  console.log("\n✅  Done.\n");
}

main().catch((err) => { console.error("\n❌  Fatal:", err.message); process.exit(1); });
