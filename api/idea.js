// POST /api/idea  { items: [catalog ids], other: [names], grade, lang }
// -> { exp: experiment in the library format (English), ckb: { key: Sorani } }
// The idea is generated in English (where the model is strongest), checked
// against safety rules here on the server, then machine-translated if needed.
import { gemini, readBody, clean } from "./_gemini.js";
import { translateMap } from "./_translate.js";
import { ITEMS, BASICS, ITEM_IDS, TOPIC_IDS, itemById } from "../js/catalog.js";
import { expStrings } from "../js/content-keys.js";

const ACTIONS = {
  pour: "pour a liquid (l) into the container (c); it = what you pour from",
  add: "add a powder or small thing (it) into the container with a spoon or shaker",
  drop: "put an object (it) into the liquid; end = sink | float | mid",
  remove: "take an object (it) back out of the container",
  stir: "stir the container with a spoon",
  wait: "wait and watch (a clock is shown)",
  look: "look closely at the container",
  shake: "close a jar and shake it",
  squeeze: "squeeze lemon juice into the container",
  drip: "drip a few drops of a liquid (it)",
  tear: "tear something (it) into small pieces by hand",
  place: "put something (it) into the container or on the table",
  touch: "touch the water in a plate with a finger",
  grow: "blow up a balloon",
  rub: "rub a balloon on hair or wool",
  cover: "put a card on top of a full glass"
};
const CONTAINERS = ["glass", "bottle", "bowl", "plate", "jar", "none"];
const LIQUIDS = ["water", "salty", "vinegar", "purple", "pink", "green", "yellow", "fizzy", "oilwater", "cloudy", "tea", "milk"];
const ENDS = ["sink", "float", "mid", "scatter"];

// Words that must never appear in materials or instructions.
const BANNED = /\b(fire|flames?|candles?|matches|matchsticks?|lighters?|stove|oven|microwave|boil(ing|ed)?|kettle|hot water|knife|knives|scissors|blades?|razors?|cutter|bleach|chlorine|ammonia|peroxide|acetone|alcohol|ethanol|methanol|petrol|gasoline|kerosene|lighter fluid|medicines?|pills?|tablets?|drugs?|batter(y|ies)|sockets?|outlets?|mains|heater|hair ?dryer|iron(ing)? board|aerosol|spray paint|dry ice|superglue|mercury|drain cleaner|glass bottle|break the glass|smash|taste|drink it|eat it|swallow)\b/i;

const SYSTEM = `You are Zana, the partridge science guide of Taqiga, a free website that helps children in the Kurdistan Region of Iraq do safe science experiments at home, because most of their schools have no lab.

Invent ONE experiment that uses only the items the child has (listed in the message) plus things every home has: ${BASICS.join(", ")}. You may use at most one extra common item if it really helps; put it in "needs" like the others.

SAFETY (never break these):
- No fire, candles, matches, lighters, stove, oven, microwave, kettle, boiling or hot water. Warm tap water is the warmest allowed.
- No knives, scissors or anything sharp. Tear things by hand.
- No bleach, cleaning products, medicine, alcohol, fuel, batteries or wall electricity. A few drops of dish soap are fine.
- Nothing is eaten, drunk or tasted. Glass can be used but never heated, broken or squeezed.
- For grade 6 or below set "adult": true.

SCIENCE MUST BE TRUE:
- Only describe results that really happen in a normal kitchen. Do not invent colour changes, reactions or effects.
- Choose a classic, well-known experiment (indicators, density, surface tension, capillary action, static, air pressure, dissolving, crystals, seeds) that these items can really do.
- The thing the child sees must be clear and visible within the time given. The predict answer must match "happens".
- The experiment must test something: change one thing and compare, or watch a real change.

WRITING (plain English, the child's level):
- title: short and fun (max 6 words). hook: a question that makes them curious.
- 3 to 7 steps. Each step is ONE action in ONE or two short sentences (max 25 words), starting with a verb.
- needs: every item used, each with a simple quantity ("2 spoons of salt").
- predict: a question, exactly 3 options, "a" = index of the right one.
- happens: what they will see. why.simple: for ages 9 to 12. why.mid: names the science idea. why.deep: adds the proper terms or an equation.
- life: where this happens in real life. next: one way to change the experiment.
- careful: one safety sentence, or "".

PICTURES: every step needs a picture "s" built from these parts:
- a (action): ${Object.entries(ACTIONS).map(([k, v]) => `${k} = ${v}`).join("; ")}
- c (container): ${CONTAINERS.join(", ")}
- l (liquid colour in the container after this step): ${LIQUIDS.join(", ")} ("" if empty)
- from (liquid colour before this step, only when the colour changes), lv (how full, 0 to 1), lv0 (how full before pouring), it (item id used in this step), end (${ENDS.join(", ")} or "")
Keep the pictures consistent from step to step (same container and level).

Item ids you may use: ${ITEM_IDS.join(", ")}.
If no safe, interesting experiment is possible with these items, set title to "NONE".`;

const STR = { type: "STRING" };
const SCHEMA = {
  type: "OBJECT",
  properties: {
    title: STR, hook: STR,
    topic: { type: "STRING", enum: TOPIC_IDS },
    minutes: { type: "INTEGER" }, mess: { type: "INTEGER" }, adult: { type: "BOOLEAN" },
    needs: { type: "ARRAY", items: { type: "OBJECT", properties: { id: { type: "STRING", enum: ITEM_IDS }, q: STR }, required: ["id", "q"] } },
    predict: { type: "OBJECT", properties: { q: STR, o: { type: "ARRAY", items: STR }, a: { type: "INTEGER" } }, required: ["q", "o", "a"] },
    steps: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          text: STR, tip: STR, careful: STR,
          s: {
            type: "OBJECT",
            properties: {
              a: { type: "STRING", enum: Object.keys(ACTIONS) },
              c: { type: "STRING", enum: CONTAINERS },
              l: STR, from: STR, lv: { type: "NUMBER" }, lv0: { type: "NUMBER" }, it: STR, end: STR
            },
            required: ["a", "c"]
          }
        },
        required: ["text", "s"]
      }
    },
    careful: STR, happens: STR,
    why: { type: "OBJECT", properties: { simple: STR, mid: STR, deep: STR }, required: ["simple", "mid", "deep"] },
    life: STR, next: STR
  },
  required: ["title", "hook", "topic", "needs", "predict", "steps", "happens", "why", "life", "next"]
};

const num = (v, lo, hi, d) => (Number.isFinite(+v) ? Math.min(hi, Math.max(lo, +v)) : d);

function sanitize(raw, grade) {
  if (!raw || typeof raw !== "object") return null;
  const title = clean(raw.title, 80);
  if (!title || /^none$/i.test(title)) return null;
  const needs = (Array.isArray(raw.needs) ? raw.needs : [])
    .filter((n) => n && itemById[n.id]).slice(0, 8)
    .map((n) => ({ id: n.id, q: clean(n.q, 90) || itemById[n.id].en }));
  const steps = (Array.isArray(raw.steps) ? raw.steps : []).slice(0, 8).map((st) => {
    const s = st?.s || {};
    const sp = {
      a: ACTIONS[s.a] ? s.a : "look",
      c: CONTAINERS.includes(s.c) ? s.c : "glass"
    };
    if (LIQUIDS.includes(s.l)) sp.l = s.l;
    if (LIQUIDS.includes(s.from) && s.from !== s.l) sp.from = s.from;
    const lv = num(s.lv, 0, 1, sp.l ? 0.6 : 0);
    sp.lv = sp.a === "pour" ? [num(s.lv0, 0, 1, 0), Math.max(lv, 0.2)] : lv;
    if (itemById[s.it]) sp.it = s.it;
    if (ENDS.includes(s.end)) sp.end = s.end;
    const out = { s: sp, text: clean(st?.text, 260) };
    if (clean(st?.tip)) out.tip = clean(st.tip, 200);
    if (clean(st?.careful)) out.careful = clean(st.careful, 200);
    return out;
  }).filter((st) => st.text);
  const p = raw.predict || {};
  const opts = (Array.isArray(p.o) ? p.o : []).map((o) => clean(o, 80)).filter(Boolean).slice(0, 3);
  if (!needs.length || steps.length < 2 || opts.length < 2) return null;
  const why = raw.why || {};
  const e = {
    id: "ai-" + Math.random().toString(36).slice(2, 9),
    ai: true,
    topic: TOPIC_IDS.includes(raw.topic) ? raw.topic : "mixtures",
    grades: [Math.max(4, grade - 1), Math.min(12, grade + 2)],
    minutes: num(raw.minutes, 3, 60, 10),
    mess: num(raw.mess, 0, 3, 1),
    adult: grade <= 6 ? true : !!raw.adult,
    title, hook: clean(raw.hook, 160),
    needs,
    predict: { q: clean(p.q, 160), o: opts, a: num(p.a, 0, opts.length - 1, 0) },
    steps,
    cover: steps.length - 1,
    careful: clean(raw.careful, 200),
    happens: clean(raw.happens, 300),
    why: { simple: clean(why.simple, 400), mid: clean(why.mid, 500), deep: clean(why.deep, 600) },
    life: clean(raw.life, 260),
    next: clean(raw.next, 260)
  };
  // safety: banned words in anything the child will do or use
  const doing = [e.title, e.hook, ...e.needs.map((n) => n.q), ...e.steps.map((s) => `${s.text} ${s.tip || ""}`)].join(" \n ");
  if (BANNED.test(doing)) { console.warn("idea rejected by safety filter:", doing.match(BANNED)?.[0]); return { rejected: true }; }
  return e;
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "method" });
  const b = readBody(req);
  const grade = num(parseInt(b.grade, 10), 4, 12, 6);
  const items = [...new Set((Array.isArray(b.items) ? b.items : []).filter((id) => ITEM_IDS.includes(id)))].slice(0, 30);
  const other = (Array.isArray(b.other) ? b.other : []).map((x) => clean(x, 40)).filter(Boolean).slice(0, 6);
  const lang = b.lang === "en" ? "en" : "ckb";
  if (!items.length && !other.length) return res.status(400).json({ error: "no_items" });

  const ask = `Grade: ${grade}\nItems the child has: ${items.map((id) => `${id} (${itemById[id].en})`).join(", ") || "none"}\n` +
    (other.length ? `Other things in their photo (only use if clearly safe): ${other.join(", ")}\n` : "") +
    `Invent one experiment that uses as many of these items as makes sense.`;

  const started = Date.now();
  let exp = null, rejected = false;
  try {
    for (let tries = 0; tries < 2 && !exp; tries++) {
      const raw = await gemini({ system: SYSTEM, parts: [{ text: ask }], schema: SCHEMA, budgetMs: 30000, perCallMs: 22000, temperature: 0.8 });
      const r = sanitize(raw, grade);
      if (r?.rejected) { rejected = true; continue; }
      exp = r;
      if (Date.now() - started > 30000) break;
    }
  } catch (e) {
    console.error("idea failed:", e.message);
    return res.status(e.code === "no_key" ? 503 : 502).json({ error: e.code || "ai_failed" });
  }
  if (!exp) return res.status(422).json({ error: rejected ? "unsafe" : "no_idea" });

  let ckb = {};
  if (lang === "ckb") {
    try { ckb = await translateMap(expStrings(exp), { budgetMs: Math.max(8000, 55000 - (Date.now() - started)) }); }
    catch (e) { console.error("idea translation failed:", e.message); }
  }
  return res.status(200).json({ exp, ckb });
}
