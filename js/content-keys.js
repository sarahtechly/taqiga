// Turns English content into flat { key: "English text" } maps.
// The same keys are used by the translation script, the AI server and the browser.
import { UI } from "./strings.js";
import { ITEMS, DANGER, TOPICS } from "./catalog.js";
import { LIBRARY } from "./library.js";

export function expStrings(e) {
  const m = {}, p = `exp.${e.id}`;
  const put = (k, v) => { if (typeof v === "string" && v.trim()) m[`${p}.${k}`] = v; };
  for (const k of ["title", "hook", "careful", "happens", "life", "next", "wait"]) put(k, e[k]);
  (e.needs || []).forEach((n, i) => put(`needs.${i}`, n.q));
  if (e.predict) { put("predict.q", e.predict.q); (e.predict.o || []).forEach((o, i) => put(`predict.o.${i}`, o)); }
  (e.steps || []).forEach((s, i) => { put(`steps.${i}.text`, s.text); put(`steps.${i}.tip`, s.tip); put(`steps.${i}.careful`, s.careful); });
  if (e.why) for (const k of ["simple", "mid", "deep"]) put(`why.${k}`, e.why[k]);
  return m;
}

export function catalogStrings() {
  const m = {};
  ITEMS.forEach((i) => (m[`item.${i.id}`] = i.en));
  DANGER.forEach((d) => { m[`danger.${d.id}`] = d.en; m[`danger.${d.id}.why`] = d.why; });
  TOPICS.forEach((t) => (m[`topic.${t.id}`] = t.en));
  return m;
}

export function uiStrings() {
  const m = {};
  for (const [k, v] of Object.entries(UI)) m[`ui.${k}`] = v;
  return m;
}

export function allStrings() {
  return Object.assign({}, uiStrings(), catalogStrings(), ...LIBRARY.map(expStrings));
}
