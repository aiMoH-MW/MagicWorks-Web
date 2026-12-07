/**
 * replace-cover-image.mjs
 *
 * Replaces the cover (feature) image of a published blog post and keeps it live.
 *
 * Usage:  node scripts/replace-cover-image.mjs <document-id> "<image path relative to the MagicWorks Web folder>" ["alt text"]
 * Example:
 *   node scripts/replace-cover-image.mjs insight-mohan-planning-2027-ai-roadmap-before-budget "Docs/Blogs/Mohan/MagicWorks_Mohan_December_AI_Content_Package/featured_images/02_2027_AI_Roadmap_v2.png"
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

const [id, rel, altArg] = process.argv.slice(2);
if (!id || !rel || id.startsWith("drafts.")) {
  console.error('Usage: node scripts/replace-cover-image.mjs <document-id without "drafts."> "<image path>" ["alt text"]');
  process.exit(1);
}

const file = path.join(ROOT, rel);
if (!fs.existsSync(file)) { console.error(`❌  Image not found: ${file}`); process.exit(1); }

const doc = await client.getDocument(id);
if (!doc) { console.error(`❌  Published document ${id} not found`); process.exit(1); }

console.log(`📤  Uploading ${path.basename(file)}…`);
const asset = await client.assets.upload("image", fs.createReadStream(file), { filename: path.basename(file) });

const alt = altArg || doc.coverImage?.alt || doc.title;
await client.patch(id).set({ coverImage: { _type: "image", asset: { _type: "reference", _ref: asset._id }, alt } }).commit();
console.log(`✅  Cover image replaced on "${doc.title}" (live within about 5 minutes)`);
