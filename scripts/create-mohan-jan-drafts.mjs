/**
 * create-mohan-jan-drafts.mjs
 *
 * Creates Mohan Chute's January 2027 articles in Sanity as DRAFTS:
 *
 *   ai-ambition  Your AI Ambition Is Bigger Than Your Budget          -> Tue  5 Jan 2027, 9:00 AM IST
 *   fy27-budget  Planning Your FY27-28 AI Budget: Proof Within 90 Days -> Mon 11 Jan 2027, 9:00 AM IST
 *
 * Feature image (2500x1000) -> coverImage, card image (1200x800) -> cardImage.
 * Source: Docs/Blogs/Mohan/Jan-27/<slug>/, converted by scripts/mohan-jan/_convert.py.
 *
 * Run:      node scripts/create-mohan-jan-drafts.mjs
 * Publish:  node scripts/publish-draft.mjs insight-mohan-ai-ambition-bigger-than-budget-what-gets-funded
 *           node scripts/publish-draft.mjs insight-mohan-fy27-28-ai-budget-proof-within-90-days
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

const KEYS = ["ai-ambition", "fy27-budget"];
const AUTHOR_ID = "author-mohan-chute";

async function upload(rel) {
  const abs = path.join(ROOT, rel);
  if (!fs.existsSync(abs)) { console.error(`❌  Image not found: ${abs}`); process.exit(1); }
  console.log(`📤  Uploading ${path.basename(abs)}…`);
  const asset = await client.assets.upload("image", fs.createReadStream(abs), { filename: path.basename(abs) });
  return asset._id;
}

async function createOne(key) {
  const data = JSON.parse(readFileSync(path.join(__dirname, "mohan-jan", `${key}.json`), "utf8"));

  if (data.title.length > 100) throw new Error(`Title too long (${data.title.length}/100)`);
  if (data.seoTitle.length > 60) throw new Error(`SEO title too long (${data.seoTitle.length}/60)`);
  if (data.excerpt.length > 155) throw new Error(`Excerpt too long (${data.excerpt.length}/155)`);
  if (JSON.stringify(data).includes("—")) throw new Error("Em dash found in content (site rule: none)");

  console.log(`\n=== ${key}: ${data.title} ===`);

  const body = [];
  for (const block of data.body) {
    if (block._type === "image") {
      const ref = await upload(block.__file);
      body.push({ _type: "image", _key: block._key, asset: { _type: "reference", _ref: ref }, alt: block.alt });
    } else {
      body.push(block);
    }
  }
  const coverId = await upload(data.image);
  const cardId = await upload(data.card);

  const doc = {
    _id: `drafts.${data.id}`,
    _type: "insight",
    title: data.title,
    seoTitle: data.seoTitle,
    slug: { _type: "slug", current: data.slug },
    excerpt: data.excerpt,
    author: { _type: "reference", _ref: AUTHOR_ID },
    publishedAt: data.publishedAt,
    categories: ["ai-automation"],
    category: "ai-automation", // legacy field still required by the deployed schema
    pillar: "ai-consultation",
    coverImage: { _type: "image", asset: { _type: "reference", _ref: coverId }, alt: data.imageAlt },
    cardImage: { _type: "image", asset: { _type: "reference", _ref: cardId }, alt: data.imageAlt },
    tags: data.tags,
    body,
    faq: data.faq,
    isGated: false,
  };

  const created = await client.createOrReplace(doc);
  console.log(`✅  Draft created: ${created._id}  (live date ${data.publishedAt})`);
  console.log(`    Publish manually if needed: node scripts/publish-draft.mjs ${data.id}`);
}

async function main() {
  const only = process.argv[2];
  const keys = only ? [only] : KEYS;
  for (const k of keys) if (!KEYS.includes(k)) { console.error(`❌  Unknown article "${k}". Use ${KEYS.join(", ")}.`); process.exit(1); }

  const author = await client.fetch(`*[_id == $id][0]{ _id, name }`, { id: AUTHOR_ID });
  if (!author) { console.error(`❌  Author ${AUTHOR_ID} not found`); process.exit(1); }
  console.log(`👤  Author: ${author.name}`);

  for (const k of keys) await createOne(k);
  console.log("\n✅  Done.\n");
}

main().catch((err) => { console.error("\n❌  Fatal:", err.message); process.exit(1); });
