/**
 * create-mohan-dec-drafts.mjs
 *
 * Creates Mohan Chute's December 2026 AI articles in Sanity as DRAFTS (not live
 * until published on the day; auto-publish tasks are set up for each date):
 *
 *   01  What Changed in AI for Indian Businesses in 2026     -> Wed  2 Dec 2026, 9:00 AM IST
 *   02  Planning Your 2027 AI Roadmap                        -> Mon  7 Dec 2026, 9:00 AM IST
 *   03  The AI Pilot-to-Scale Playbook                       -> Thu 10 Dec 2026, 9:00 AM IST
 *   04  The AI Headcount Question                            -> Mon 14 Dec 2026, 9:00 AM IST
 *   05  How to Brief Your Board on AI                        -> Tue 22 Dec 2026, 9:00 AM IST
 *
 * Dates follow Purva's December 2026 content requirement sheet. The podcast
 * (06, Episode 1, 15 Dec) is a recording script for YouTube/Spotify and is not
 * created here.
 *
 * Source: Docs/Blogs/Mohan/MagicWorks_Mohan_December_AI_Content_Package, converted by
 * scripts/mohan-dec/_convert.py into scripts/mohan-dec/0N.json.
 *
 * Run all:  node scripts/create-mohan-dec-drafts.mjs
 * Run one:  node scripts/create-mohan-dec-drafts.mjs 03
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

const KEYS = ["01", "02", "03", "04", "05"];
const AUTHOR_ID = "author-mohan-chute";

async function upload(rel) {
  const abs = path.join(ROOT, rel);
  if (!fs.existsSync(abs)) { console.error(`❌  Image not found: ${abs}`); process.exit(1); }
  console.log(`📤  Uploading ${path.basename(abs)}…`);
  const asset = await client.assets.upload("image", fs.createReadStream(abs), { filename: path.basename(abs) });
  return asset._id;
}

async function createOne(key) {
  const data = JSON.parse(readFileSync(path.join(__dirname, "mohan-dec", `${key}.json`), "utf8"));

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
