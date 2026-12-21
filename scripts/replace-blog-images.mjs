/**
 * replace-blog-images.mjs
 *
 * Replaces BOTH images of a published blog post and keeps it live:
 *   - feature image (article banner, ideally 2500 x 1000)  -> coverImage
 *   - card image (blog listing card, ideally 1200 x 800)    -> cardImage
 *
 * Usage:
 *   node scripts/replace-blog-images.mjs <document-id> "<feature image path>" "<card image path>"
 * Paths can be absolute, or relative to the "MagicWorks Web" folder.
 * Works on published posts and on unpublished drafts (scheduled posts).
 * Images are sized automatically: feature -> 2500 x 1000, card -> 1200 x 800
 * (the card is cropped from the left so a left-aligned headline stays in frame).
 *
 * Requires .env.local with NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET, SANITY_API_TOKEN
 */
import { createClient } from "@sanity/client";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";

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

const published = await client.getDocument(id);
const draft = await client.getDocument(`drafts.${id}`);
const doc = draft ?? published;
if (!doc) { console.error(`❌  Document ${id} not found (published or draft)`); process.exit(1); }

async function upload(rel, width, height, position) {
  const file = path.resolve(ROOT, rel);
  if (!fs.existsSync(file)) { console.error(`❌  Image not found: ${file}`); process.exit(1); }
  const name = path.basename(file).replace(/\.[^.]+$/, "") + `-${width}x${height}.png`;
  console.log(`📤  Resizing to ${width} x ${height} and uploading ${name}…`);
  const buf = await sharp(file).resize(width, height, { fit: "cover", position }).png().toBuffer();
  return (await client.assets.upload("image", buf, { filename: name }))._id;
}

const coverId = await upload(coverRel, 2500, 1000, "centre");
const cardId = await upload(cardRel, 1200, 800, "left");
const alt = doc.coverImage?.alt || doc.title;
const images = {
  coverImage: { _type: "image", asset: { _type: "reference", _ref: coverId }, alt },
  cardImage: { _type: "image", asset: { _type: "reference", _ref: cardId }, alt },
};

if (draft) await client.patch(draft._id).set(images).commit();
if (published) await client.patch(id).set(images).commit();
console.log(published
  ? `✅  Feature and card images replaced on "${doc.title}" (live within about 5 minutes)`
  : `✅  Feature and card images set on the draft "${doc.title}" (they go live when it is published)`);
