// Small Gemini REST client with model fallback, per-call timeouts and JSON repair.
// The API key lives only in the GEMINI_API_KEY environment variable on the server.

export const FAST = ["gemini-flash-lite-latest", "gemini-3.5-flash-lite", "gemini-flash-latest"];
export const SMART = ["gemini-flash-latest", "gemini-flash-lite-latest", "gemini-3.5-flash-lite"];

const toAscii = (s) => s.replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660)).replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x06f0));
function parseJson(text) {
  let t = String(text || "").trim().replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "");
  const a = Math.min(...["{", "["].map((ch) => { const i = t.indexOf(ch); return i < 0 ? Infinity : i; }));
  const b = Math.max(t.lastIndexOf("}"), t.lastIndexOf("]"));
  if (a !== Infinity && b > a) t = t.slice(a, b + 1);
  const fixed = t.replace(/([:\[,]\s*)([٠-٩۰-۹]+)(?=\s*[,}\]])/g, (_, p, n) => p + toAscii(n));
  for (const c of [t, fixed]) { try { return JSON.parse(c); } catch {} }
  throw new Error("AI did not return valid JSON");
}

async function callOnce({ key, model, system, parts, schema, timeoutMs, temperature }) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  const t0 = Date.now();
  const generationConfig = { responseMimeType: "application/json" };
  if (schema) generationConfig.responseSchema = schema;
  if (temperature != null) generationConfig.temperature = temperature;
  let res;
  try {
    res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      signal: ctrl.signal,
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: "user", parts }], generationConfig })
    });
  } catch (e) {
    const err = new Error(e.name === "AbortError" ? `timeout after ${timeoutMs} ms` : e.message);
    err.status = e.name === "AbortError" ? 504 : 0;
    throw err;
  } finally { clearTimeout(timer); }
  const body = await res.json().catch(() => ({}));
  console.log(`gemini ${model} -> ${res.status} in ${Date.now() - t0} ms`);
  if (!res.ok) {
    const err = new Error(body?.error?.message || `HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  const text = (body?.candidates?.[0]?.content?.parts || []).filter((p) => !p.thought && p.text).map((p) => p.text).join("");
  if (!text) { const err = new Error("empty answer"); err.status = 0; throw err; }
  return parseJson(text);
}

// Tries each model in turn. Busy (503/429) gets one quick retry; a schema the
// model rejects (400) is retried once without the schema.
export async function gemini({ system, parts, schema, models = FAST, budgetMs = 50000, perCallMs = 25000, temperature }) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) { const e = new Error("GEMINI_API_KEY is not set"); e.code = "no_key"; throw e; }
  const list = [...new Set([process.env.GEMINI_MODEL, ...models].filter(Boolean))];
  const started = Date.now();
  let last;
  for (const model of list) {
    let useSchema = schema;
    for (let attempt = 0; attempt < 2; attempt++) {
      const left = budgetMs - (Date.now() - started);
      if (left < 4000) break;
      try {
        return await callOnce({ key, model, system, parts, schema: useSchema, timeoutMs: Math.min(perCallMs, left), temperature });
      } catch (e) {
        last = e;
        console.error(`gemini ${model} attempt ${attempt + 1} failed:`, e.status || "", String(e.message).slice(0, 160));
        if (e.status === 401 || e.status === 403) throw e;
        if (e.status === 400 && useSchema && attempt === 0) { useSchema = undefined; continue; }
        if ((e.status === 503 || e.status === 429) && attempt === 0) { await new Promise((r) => setTimeout(r, 1000)); continue; }
        break;
      }
    }
  }
  throw last || new Error("AI failed");
}

export function readBody(req) {
  let b = req.body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch { b = {}; } }
  return b && typeof b === "object" ? b : {};
}
export const clean = (v, max = 200) => (typeof v === "string" ? v.replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max) : "");
