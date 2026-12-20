// English -> Sorani Kurdish (Central Kurdish, Arabic script) machine translation with Gemini.
import { gemini } from "./_gemini.js";
import { normalizeKu } from "../js/ku-normalize.js";

const GLOSSARY = {
  "Taqiga": "تاقیگە",
  "Zana": "زانا",
  "experiment": "تاقیکردنەوە",
  "vinegar": "سرکە",
  "baking soda": "جۆش",
  "salt": "خوێ",
  "sugar": "شەکر",
  "lemon": "لیمۆ",
  "egg": "هێلکە",
  "balloon": "بالۆن",
  "spoon": "کەوچک",
  "glass or cup": "پەرداخ یان کوپ",
  "bottle": "بوتڵ",
  "water": "ئاو",
  "tap water": "ئاوی بۆری",
  "red cabbage": "کەلەمی سوور",
  "raisins": "مێوژ",
  "black pepper": "بیبەری ڕەش",
  "an adult": "کەسێکی گەورە",
  "grade": "پۆل"
};

export const TRANSLATE_PROMPT = `You translate a children's science website from English into Central Kurdish (Sorani), written in Arabic script.
Readers are children aged 9 to 17 in the Kurdistan Region of Iraq, and their teachers.

Rules:
- Write natural, simple, warm Sorani, the way a good Kurdish teacher talks to a child. Use informal "تۆ".
- Use correct Kurdish letters: ێ ۆ ڵ ڕ ڤ ە ی ک گ. Never use Arabic ي ك ة or Persian forms.
- Prefer everyday Kurdish words. Avoid Arabic or Persian words when a common Kurdish word exists.
- Keep {placeholders} exactly as they are, e.g. {n}, {items}, {a}, {b}.
- Write numbers with Kurdish digits (٠١٢٣٤٥٦٧٨٩), but keep chemical formulas, units and symbols in Latin (NaHCO₃, CO₂, g/cm³, °C, kPa, pH, H⁺).
- Keep the same meaning and roughly the same length. Do not add or drop information. Short UI labels stay short.
- Scientific terms: use the term Kurdish schools use, and if unsure add the English term in brackets once.
- Use this glossary: ${Object.entries(GLOSSARY).map(([e, k]) => `${e} = ${k}`).join("; ")}.

You get a JSON array of {"k": key, "v": English text}. Return a JSON array with the same keys, in the same order, where "v" is the Sorani translation.`;

const SCHEMA = {
  type: "ARRAY",
  items: { type: "OBJECT", properties: { k: { type: "STRING" }, v: { type: "STRING" } }, required: ["k", "v"] }
};

const placeholders = (s) => (s.match(/\{\w+\}/g) || []).sort().join(",");

// map: { key: English }. Returns { key: Sorani } for every key it could translate.
export async function translateMap(map, { models, budgetMs = 50000 } = {}) {
  const entries = Object.entries(map).filter(([, v]) => typeof v === "string" && v.trim());
  if (!entries.length) return {};
  const out = await gemini({
    system: TRANSLATE_PROMPT,
    parts: [{ text: JSON.stringify(entries.map(([k, v]) => ({ k, v }))) }],
    schema: SCHEMA,
    models,
    budgetMs,
    perCallMs: Math.min(40000, budgetMs),
    temperature: 0.2
  });
  const res = {};
  const arr = Array.isArray(out) ? out : Array.isArray(out?.items) ? out.items : [];
  for (const row of arr) {
    if (!row || typeof row.k !== "string" || typeof row.v !== "string") continue;
    if (!(row.k in map)) continue;
    const v = normalizeKu(row.v.trim());
    if (!v || placeholders(v) !== placeholders(map[row.k])) continue; // broken placeholders: keep English
    if (!/[\u0600-\u06FF]/.test(v)) continue; // not actually Kurdish
    res[row.k] = v;
  }
  return res;
}
