/**
 * replace-blog-images.mjs
 *
 * Replaces BOTH images of a published blog post and keeps it live:
 *   - feature image (article banner, ideally 2500 x 1000)  -> coverImage
 *   - card image (blog listing card, ideally 1200 x 800)    -> cardImage
 *
 * Usage:
 *   node scripts/replace-blog-images.mjs <document-id> "<feature image path>" "<card image path>"
 * Paths are relative to the "MagicWorks Web" folder.
 *
 * Requires .env.local with NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET, SANITY_API_TOKEN
 */
import { createClient } from "@sanity/client";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "../..");

const env = {};
for (const line of fs.readFileSync(path.join(__dirname, "../.env.local"), "utf8").split("\n")) {
  const [k, ...v] = line.split("=");
  if (k?.trim() && v.length) env[k.trim()] = v.join("=").trim().replace(/^['"]|['"]$/g, "");
}
const client = createClient({
  projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: env.NEXT_PUBLIC_SANITY_DATASET ?? "production",
  apiVersion: "2024-01-01",
  token: env.SANITY_API_TOKEN,
  useCdn: false,
});

const [id, coverRel, cardRel] = process.argv.slice(2);
if (!id || !coverRel || !cardRel || id.startsWith("drafts.")) {
  console.error('Usage: node scripts/replace-blog-images.mjs <document-id> "<feature image path>" "<card image path>"');
  process.exit(1);
}

const doc = await client.getDocument(id);
if (!doc) { console.error(`❌  Published document ${id} not found`); process.exit(1); }

async function upload(rel) {
  const file = path.join(ROOT, rel);
  if (!fs.existsSync(file)) { console.error(`❌  Image not found: ${file}`); process.exit(1); }
  console.log(`📤  Uploading ${path.basename(file)}…`);
  return (await client.assets.upload("image", fs.createReadStream(file), { filename: path.basename(file) }))._id;
}

const coverId = await upload(coverRel);
const cardId = await upload(cardRel);
const alt = doc.coverImage?.alt || doc.title;

await client.patch(id).set({
  coverImage: { _type: "image", asset: { _type: "reference", _ref: coverId }, alt },
  cardImage: { _type: "image", asset: { _type: "reference", _ref: cardId }, alt },
}).commit();
console.log(`✅  Feature and card images replaced on "${doc.title}" (live within about 5 minutes)`);
