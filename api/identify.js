// POST /api/identify  { image: base64 JPEG/PNG/WebP, mime }
// -> { items: [catalog ids], danger: [danger ids], other: [short English names] }
import { gemini, readBody, clean } from "./_gemini.js";
import { ITEMS, DANGER, ITEM_IDS, DANGER_IDS } from "../js/catalog.js";

const MAX_IMAGE = 3_000_000; // base64 chars (~2.2 MB); the site sends ~100-300 KB

const SYSTEM = `You look at a photo taken by a child of things at home, for a kids' science website.
Say which of these household items are clearly visible. Use ONLY these ids:
${ITEMS.map((i) => `${i.id} = ${i.en}`).join("\n")}

Also list dangerous things that are visible, using ONLY these ids:
${DANGER.map((d) => `${d.id} = ${d.en}`).join("\n")}
(A bottle with an unknown or cleaning label counts as "cleaner". A kettle, stove or socket in the background counts too.)

"other": up to 6 other clearly visible objects that might be useful for a simple science experiment, as short lowercase English names. Leave out people, screens and furniture.
Rules: only list what you can actually see. If you are not sure, leave it out. If the photo shows a person, ignore the person completely. If the photo is dark, blurry or shows no objects, return empty lists.`;

const SCHEMA = {
  type: "OBJECT",
  properties: {
    items: { type: "ARRAY", items: { type: "STRING", enum: ITEM_IDS } },
    danger: { type: "ARRAY", items: { type: "STRING", enum: DANGER_IDS } },
    other: { type: "ARRAY", items: { type: "STRING" } }
  },
  required: ["items", "danger", "other"]
};

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "method" });
  const b = readBody(req);
  const image = typeof b.image === "string" && b.image.length > 100 && b.image.length <= MAX_IMAGE ? b.image : null;
  const mime = ["image/jpeg", "image/png", "image/webp"].includes(b.mime) ? b.mime : "image/jpeg";
  if (!image) return res.status(400).json({ error: "no_image" });
  try {
    const out = await gemini({
      system: SYSTEM,
      parts: [{ text: "Which items are in this photo?" }, { inlineData: { mimeType: mime, data: image } }],
      schema: SCHEMA,
      budgetMs: 35000,
      perCallMs: 20000,
      temperature: 0.1
    });
    const uniq = (a, ok) => [...new Set((Array.isArray(a) ? a : []).filter((x) => ok.includes(x)))];
    return res.status(200).json({
      items: uniq(out.items, ITEM_IDS),
      danger: uniq(out.danger, DANGER_IDS),
      other: (Array.isArray(out.other) ? out.other : []).map((x) => clean(x, 40)).filter(Boolean).slice(0, 6)
    });
  } catch (e) {
    console.error("identify failed:", e.message);
    return res.status(e.code === "no_key" ? 503 : 502).json({ error: e.code || "ai_failed" });
  }
}
