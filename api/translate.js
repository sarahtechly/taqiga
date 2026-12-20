// POST /api/translate  { strings: { key: English } }  (needs the x-translate-token header)
// Used only by scripts/translate.mjs to (re)build js/locale-ckb.js. Not for the public.
import { readBody } from "./_gemini.js";
import { translateMap } from "./_translate.js";
import { SMART } from "./_gemini.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "method" });
  const token = process.env.TRANSLATE_TOKEN;
  if (!token || req.headers["x-translate-token"] !== token) return res.status(401).json({ error: "unauthorized" });
  const { strings } = readBody(req);
  if (!strings || typeof strings !== "object") return res.status(400).json({ error: "no_strings" });
  const entries = Object.entries(strings).filter(([k, v]) => typeof k === "string" && typeof v === "string").slice(0, 80);
  if (JSON.stringify(entries).length > 24000) return res.status(413).json({ error: "too_big" });
  try {
    const out = await translateMap(Object.fromEntries(entries), { models: SMART, budgetMs: 55000 });
    return res.status(200).json({ strings: out });
  } catch (e) {
    console.error("translate failed:", e.message);
    return res.status(502).json({ error: e.code || "ai_failed" });
  }
}
