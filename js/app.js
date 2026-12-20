import { ITEMS, BASICS, DANGER, TOPICS, itemById, dangerById, topicById } from "./catalog.js";
import { LIBRARY, libById } from "./library.js";
import { scene, icon, logoMark, kew } from "./art.js";
import { t, tr, num, list, isKu, getLang, setLang, ensureLang, addTranslations } from "./i18n.js";

const REPO = "https://github.com/sarahtechly/taqiga";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

/* ------------------------------------------------------------------ state */
const state = {
  grade: load("taqiga_grade", 6),
  have: new Set(load("taqiga_have", [])),
  seen: new Set(),
  photo: null, photoStatus: "idle", photoResult: null,
  topic: "all", libGrade: 0,
  guesses: load("taqiga_guesses", {}),
  done: load("taqiga_done", []),
  ai: (() => { try { return JSON.parse(sessionStorage.getItem("taqiga_ai")) || {}; } catch { return {}; } })(),
  aiBusy: false, aiMsg: ""
};
Object.values(state.ai).forEach((x) => addTranslations(x.ckb));
const saveHave = () => save("taqiga_have", [...state.have]);
const getExp = (id) => libById[id] || state.ai[id]?.exp;

/* ------------------------------------------------------------------ text helpers */
const X = (e, k, en, v) => tr(`exp.${e.id}.${k}`, en, v);
const itemName = (id) => tr(`item.${id}`, itemById[id]?.en || id);
const topicName = (id) => tr(`topic.${id}`, topicById[id]?.en || "");
const level = (g) => (g <= 6 ? "simple" : g <= 9 ? "mid" : "deep");
const needsAdult = (e) => e.adult || state.grade <= 6;

function metaLine(e) {
  const bits = [t("meta.min", { n: e.minutes })];
  if (e.wait) bits[0] += " " + t("meta.wait", { t: X(e, "wait", e.wait) });
  bits.push(t("meta.grades", { a: e.grades[0], b: e.grades[1] }));
  bits.push(t(`mess.${e.mess ?? 1}`));
  return bits.map(esc).join(" · ");
}
const coverOf = (e) => (e.steps[e.cover ?? e.steps.length - 1] || e.steps[e.steps.length - 1]).s;

/* ------------------------------------------------------------------ matching */
function matches() {
  const ready = [], almost = [];
  for (const e of LIBRARY) {
    if (state.grade < e.grades[0] || state.grade > e.grades[1]) continue;
    const req = [...new Set(e.needs.map((n) => n.id))].filter((id) => !BASICS.includes(id));
    const missing = req.filter((id) => !state.have.has(id));
    const used = req.length - missing.length;
    if (req.length && !used) continue;
    if (!missing.length) ready.push({ e, used });
    else if (missing.length === 1) almost.push({ e, used, missing });
  }
  ready.sort((a, b) => b.used - a.used);
  almost.sort((a, b) => b.used - a.used);
  return { ready, almost };
}

/* ------------------------------------------------------------------ pieces */
function card(e, extra = "") {
  return `<a class="card" href="#/x/${esc(e.id)}">
    <div class="card-art">${scene(coverOf(e), { still: true, label: X(e, "title", e.title) })}</div>
    <div class="card-body">
      <p class="eyebrow">${esc(topicName(e.topic))}</p>
      <h3>${esc(X(e, "title", e.title))}</h3>
      <p class="card-hook">${esc(X(e, "hook", e.hook))}</p>
      <p class="card-meta">${metaLine(e)}</p>${extra}
    </div></a>`;
}
function tile(it) {
  const on = state.have.has(it.id);
  return `<button type="button" class="tile${state.seen.has(it.id) ? " seen" : ""}" aria-pressed="${on}" data-item="${it.id}">${icon(it.id)}<span>${esc(itemName(it.id))}</span></button>`;
}
function libraryHTML(asPage) {
  const list_ = LIBRARY.filter((e) => (state.topic === "all" || e.topic === state.topic) && (!state.libGrade || (state.libGrade >= e.grades[0] && state.libGrade <= e.grades[1])));
  const H = asPage ? "h1" : "h2";
  return `<div class="sec-head"><${H} id="lib-h">${t("lib.title")}</${H}><p class="lead">${t("lib.lead")}</p></div>
    <div class="filters">
      <div class="chips" role="group" aria-label="${esc(t("lib.all"))}">
        <button type="button" class="chip" data-topic="all" aria-pressed="${state.topic === "all"}">${t("lib.all")}</button>
        ${TOPICS.map((tp) => `<button type="button" class="chip" data-topic="${tp.id}" aria-pressed="${state.topic === tp.id}">${esc(topicName(tp.id))}</button>`).join("")}
      </div>
      <label class="sel">${t("home.grade")}
        <select id="libGrade"><option value="0">–</option>${[4, 5, 6, 7, 8, 9, 10, 11, 12].map((g) => `<option value="${g}"${state.libGrade === g ? " selected" : ""}>${num(g)}</option>`).join("")}</select>
      </label>
    </div>
    <p class="count-line">${t("lib.count", { n: list_.length })}</p>
    ${list_.length ? `<div class="grid">${list_.map((e) => card(e)).join("")}</div>` : `<p class="empty">${t("lib.empty")}</p>`}`;
}
function bindLibrary(root, asPage) {
  const rerender = () => { root.innerHTML = libraryHTML(asPage); bindLibrary(root, asPage); };
  $$(".chip", root).forEach((b) => b.addEventListener("click", () => { state.topic = b.dataset.topic; rerender(); }));
  $("#libGrade", root)?.addEventListener("change", (ev) => { state.libGrade = +ev.target.value; rerender(); });
}

/* ------------------------------------------------------------------ views */
function viewHome() {
  const groups = ["kitchen", "house"];
  const html = `
  <section class="start">
    <div class="wrap start-in">
      <div class="start-copy">
        <h1 id="main-h">${t("home.title")}</h1>
        <p class="lead">${t("home.lead")}</p>
        <div class="grade">
          <span class="label">${t("home.grade")}</span>
          <div class="grade-row" role="radiogroup" aria-label="${esc(t("home.grade"))}">
            ${[4, 5, 6, 7, 8, 9, 10, 11, 12].map((g) => `<button type="button" role="radio" aria-checked="${state.grade === g}" data-grade="${g}">${num(g)}</button>`).join("")}
          </div>
        </div>
      </div>
      <div class="start-kew" aria-hidden="true">${kew()}<p class="bubble">${t("kew.hi")}</p></div>
    </div>
  </section>
  <section class="picker">
    <div class="wrap">
      <div class="photo-row">
        <label class="btn photo-btn">${camIcon()}<span>${t("home.photo")}</span><input id="photoIn" type="file" accept="image/*" capture="environment" hidden></label>
        <p class="hint">${t("home.photo.hint")}</p>
      </div>
      <div id="photoPanel" aria-live="polite">${photoPanel()}</div>
      ${groups.map((g) => `<h2 class="group-h">${t("group." + g)}</h2><div class="tiles">${ITEMS.filter((i) => i.group === g).map(tile).join("")}</div>`).join("")}
      <div class="picker-foot"><p class="hint">${t("home.basics")}</p><button type="button" class="link-btn" id="clearAll">${t("home.clear")}</button></div>
    </div>
  </section>
  <section class="results" id="results"><div class="wrap" id="resultsIn"></div></section>
  <section class="library" id="library"><div class="wrap" id="libIn">${libraryHTML(false)}</div></section>
  <div class="dock" id="dock" hidden><a class="btn primary" href="#results" id="dockBtn"></a></div>`;
  return { html, title: t("home.title"), bind: bindHome };
}
function camIcon() { return `<svg viewBox="0 0 24 24" class="i" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>`; }

function bindHome() {
  renderResults();
  bindLibrary($("#libIn"), false);
  $$(".grade-row [data-grade]").forEach((b) => b.addEventListener("click", () => {
    state.grade = +b.dataset.grade; save("taqiga_grade", state.grade);
    $$(".grade-row [data-grade]").forEach((x) => x.setAttribute("aria-checked", x === b));
    renderResults();
  }));
  $$(".tile").forEach((b) => b.addEventListener("click", () => toggleItem(b.dataset.item)));
  $("#clearAll").addEventListener("click", () => { state.have.clear(); state.seen.clear(); saveHave(); $$(".tile").forEach((b) => { b.setAttribute("aria-pressed", "false"); b.classList.remove("seen"); }); renderResults(); });
  $("#photoIn").addEventListener("change", (ev) => { const f = ev.target.files?.[0]; if (f) onPhoto(f); ev.target.value = ""; });
  $("#dockBtn").addEventListener("click", (ev) => { ev.preventDefault(); $("#results").scrollIntoView({ behavior: "smooth" }); });
  const io = new IntersectionObserver(([en]) => { state.resultsVisible = en.isIntersecting; updateDock(); }, { threshold: 0.05 });
  io.observe($("#results"));
}
function toggleItem(id) {
  state.have.has(id) ? state.have.delete(id) : state.have.add(id);
  state.seen.delete(id);
  saveHave();
  const b = $(`.tile[data-item="${id}"]`);
  if (b) { b.setAttribute("aria-pressed", state.have.has(id)); b.classList.remove("seen"); }
  renderResults();
}
function updateDock() {
  const d = $("#dock"); if (!d) return;
  const { ready, almost } = matches();
  const n = ready.length + almost.length;
  d.hidden = !state.have.size || state.resultsVisible || !n;
  $("#dockBtn").textContent = `${t("home.show")} (${num(n)})`;
}
function renderResults() {
  const box = $("#resultsIn"); if (!box) return;
  updateDock();
  if (!state.have.size) { box.innerHTML = `<h2>${t("results.title")}</h2><p class="empty">${t("results.empty")}</p>`; return; }
  const { ready, almost } = matches();
  let h = `<h2>${t("results.title")}</h2>`;
  if (ready.length) h += `<h3 class="res-h">${t("results.ready")} <span class="n">${num(ready.length)}</span></h3><div class="grid">${ready.map(({ e }) => card(e)).join("")}</div>`;
  if (almost.length) h += `<h3 class="res-h">${t("results.almost")} <span class="n">${num(almost.length)}</span></h3><div class="grid">${almost.map(({ e, missing }) => card(e, `<p class="card-need">${icon(missing[0], "ic-s")}${esc(t("results.need", { items: list(missing.map(itemName)) }))}</p>`)).join("")}</div>`;
  if (!ready.length && !almost.length) h += `<p class="empty">${t("results.nomatch")}</p>`;
  h += `<div class="ai-box">
      <div class="ai-kew" aria-hidden="true">${kew()}</div>
      <div><h3>${t("ai.title")}</h3><p>${t("ai.lead")}</p>
      <button type="button" class="btn" id="aiBtn"${state.aiBusy ? " disabled" : ""}>${t("ai.ask")}</button>
      <p class="ai-status" id="aiStatus" aria-live="polite">${esc(state.aiMsg)}</p></div></div>`;
  box.innerHTML = h;
  $("#aiBtn").addEventListener("click", askKew);
}

/* ---- photo */
function photoPanel() {
  if (!state.photo) return "";
  const r = state.photoResult;
  let msg = "";
  if (state.photoStatus === "looking") msg = `<p class="status working">${t("photo.looking")}</p>`;
  else if (state.photoStatus === "fail") msg = `<p class="status">${t("photo.fail")}</p>`;
  else if (r) {
    msg = r.items.length ? `<p class="status">${t("photo.found", { n: r.items.length })}</p>` : `<p class="status">${t("photo.none")}</p>`;
    if (r.danger?.length) msg += `<div class="danger"><h3>${t("photo.danger")}</h3><ul>${r.danger.map((id) => `<li><strong>${esc(tr(`danger.${id}`, dangerById[id]?.en))}</strong> ${esc(tr(`danger.${id}.why`, dangerById[id]?.why))}</li>`).join("")}</ul></div>`;
    if (r.other?.length) msg += `<p class="hint">${esc(t("photo.other", { items: list(r.other) }))}</p>`;
  }
  return `<div class="photo-panel"><img src="${state.photo}" alt=""><div>${msg}<button type="button" class="link-btn" id="photoX">${t("photo.remove")}</button></div></div>`;
}
function refreshPhoto() {
  const p = $("#photoPanel"); if (!p) return;
  p.innerHTML = photoPanel();
  $("#photoX")?.addEventListener("click", () => { state.photo = null; state.photoResult = null; state.photoStatus = "idle"; refreshPhoto(); });
}
async function onPhoto(file) {
  try { state.photo = await shrink(file, 1024, 0.8); } catch { return; }
  state.photoStatus = "looking"; state.photoResult = null; refreshPhoto();
  try {
    const r = await post("/api/identify", { image: state.photo.split(",")[1], mime: "image/jpeg" }, 40000);
    const items = (r.items || []).filter((id) => itemById[id] && !BASICS.includes(id));
    state.photoResult = { items, danger: (r.danger || []).filter((d) => dangerById[d]), other: (r.other || []).slice(0, 8) };
    items.forEach((id) => { state.have.add(id); state.seen.add(id); });
    saveHave();
    $$(".tile").forEach((b) => { b.setAttribute("aria-pressed", state.have.has(b.dataset.item)); b.classList.toggle("seen", state.seen.has(b.dataset.item)); });
    state.photoStatus = "done";
    renderResults();
  } catch { state.photoStatus = "fail"; }
  refreshPhoto();
}
function shrink(file, max, q) {
  return new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); res(c.toDataURL("image/jpeg", q));
    };
    img.onerror = rej; img.src = url;
  });
}
async function post(url, body, ms) {
  const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: ctl.signal });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const err = new Error(j.error || "failed"); err.code = j.error; throw err; }
    return j;
  } finally { clearTimeout(tm); }
}

/* ---- AI idea */
async function askKew() {
  if (state.aiBusy) return;
  state.aiBusy = true; state.aiMsg = t("ai.asking"); renderResults();
  $("#aiStatus")?.classList.add("working");
  try {
    const r = await post("/api/idea", { items: [...state.have], other: state.photoResult?.other || [], grade: state.grade, lang: getLang() }, 58000);
    const e = r.exp;
    if (!e?.id || !Array.isArray(e.steps) || !e.steps.length) throw new Error("bad");
    e.ai = true;
    state.ai[e.id] = { exp: e, ckb: r.ckb || {} };
    try { sessionStorage.setItem("taqiga_ai", JSON.stringify(state.ai)); } catch {}
    addTranslations(r.ckb);
    state.aiBusy = false; state.aiMsg = "";
    location.hash = `#/x/${e.id}`;
  } catch (err) {
    state.aiBusy = false;
    state.aiMsg = t(err.code === "unsafe" ? "ai.unsafe" : "ai.fail");
    renderResults();
  }
}

/* ---- experiment page */
function viewExp(e) {
  const g = state.guesses[e.id];
  const html = `
  <article class="exp">
    <div class="wrap">
      <a class="back" href="#/experiments">${t("exp.back")}</a>
      <header class="exp-head">
        <div class="exp-art">${scene(coverOf(e), { label: X(e, "title", e.title) })}</div>
        <div class="exp-intro">
          ${e.ai ? `<p class="ai-flag">${t("ai.badge")}</p>` : ""}
          <p class="eyebrow">${esc(topicName(e.topic))}</p>
          <h1 id="main-h">${esc(X(e, "title", e.title))}</h1>
          <p class="hook">${esc(X(e, "hook", e.hook))}</p>
          <p class="meta">${metaLine(e)}</p>
          ${needsAdult(e) ? `<p class="adult">${adultIcon()}${t("exp.adult")}</p>` : ""}
          <div class="actions"><a class="btn primary go" href="#/x/${esc(e.id)}/1">${t("exp.start")}</a><button type="button" class="btn" id="printBtn">${t("exp.print")}</button></div>
        </div>
      </header>
      ${e.ai ? `<p class="ai-note">${t("ai.check")}</p>` : ""}
      <div class="exp-cols">
        <section class="panel need">
          <h2>${t("exp.need")}</h2>
          <ul>${e.needs.map((n, i) => `<li>${icon(n.id, "ic-m")}<span>${esc(X(e, `needs.${i}`, n.q))}</span></li>`).join("")}</ul>
        </section>
        <section class="panel guess">
          <h2>${t("exp.guess")}</h2>
          <p>${t("exp.guess.lead")}</p>
          <p class="q">${esc(X(e, "predict.q", e.predict.q))}</p>
          <div class="opts">${e.predict.o.map((o, i) => `<button type="button" class="opt" data-g="${i}" aria-pressed="${g === i}">${esc(X(e, `predict.o.${i}`, o))}</button>`).join("")}</div>
          <p class="after" id="guessAfter"${g == null ? " hidden" : ""}>${t("exp.guess.after")}</p>
        </section>
      </div>
      ${e.careful ? `<aside class="careful"><h2>${warnIcon()}${t("exp.careful")}</h2><p>${esc(X(e, "careful", e.careful))}</p></aside>` : ""}
      <section class="overview">
        <h2>${t("exp.steps")}</h2>
        <ol>${e.steps.map((s, i) => `<li><a href="#/x/${esc(e.id)}/${i + 1}"><span class="ov-art">${scene(s.s, { still: true })}</span><span class="ov-n">${num(i + 1)}</span><span class="ov-t">${esc(X(e, `steps.${i}.text`, s.text))}</span></a></li>`).join("")}</ol>
      </section>
      <div class="actions end"><a class="btn primary go" href="#/x/${esc(e.id)}/1">${t("exp.start")}</a></div>
    </div>
  </article>`;
  return {
    html, title: X(e, "title", e.title),
    bind() {
      $$(".opt").forEach((b) => b.addEventListener("click", () => {
        state.guesses[e.id] = +b.dataset.g; save("taqiga_guesses", state.guesses);
        $$(".opt").forEach((x) => x.setAttribute("aria-pressed", x === b));
        $("#guessAfter").hidden = false;
      }));
      $("#printBtn").addEventListener("click", () => openSheet(e));
    }
  };
}
function adultIcon() { return `<svg viewBox="0 0 24 24" class="i" aria-hidden="true"><circle cx="9" cy="7" r="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 20c0-4 3-6 6-6s6 2 6 6" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="10" r="2.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15 20c0-3 1-4.5 2.5-4.5S21 17 21 20" fill="none" stroke="currentColor" stroke-width="2"/></svg>`; }
function warnIcon() { return `<svg viewBox="0 0 24 24" class="i" aria-hidden="true"><path d="M12 3l10 18H2z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M12 10v5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="18" r="1.2" fill="currentColor"/></svg>`; }

/* ---- guided steps */
function viewStep(e, n) {
  const m = e.steps.length;
  if (!(n >= 1 && n <= m)) n = 1;
  const s = e.steps[n - 1], i = n - 1;
  const used = stepItems(e, s);
  const prev = n > 1 ? `#/x/${e.id}/${n - 1}` : `#/x/${e.id}`;
  const next = n < m ? `#/x/${e.id}/${n + 1}` : `#/x/${e.id}/done`;
  const html = `
  <div class="guide">
    <div class="guide-bar">
      <div class="wrap guide-bar-in">
        <a class="close" href="#/x/${esc(e.id)}" aria-label="${esc(t("step.close"))}">×</a>
        <span class="g-title">${esc(X(e, "title", e.title))}</span>
        <span class="g-count">${t("step.of", { n, m })}</span>
      </div>
      <div class="segs" aria-hidden="true">${e.steps.map((_, k) => `<span class="${k < n ? "on" : ""}"></span>`).join("")}</div>
    </div>
    <div class="wrap guide-main">
      <figure class="guide-art">${scene(s.s, { label: X(e, `steps.${i}.text`, s.text) })}</figure>
      <div class="guide-text">
        <p class="big-n" aria-hidden="true">${num(n)}</p>
        <h1 id="main-h" class="step-text">${esc(X(e, `steps.${i}.text`, s.text))}</h1>
        ${s.careful ? `<p class="careful-inline">${warnIcon()}${esc(X(e, `steps.${i}.careful`, s.careful))}</p>` : ""}
        ${s.tip ? `<p class="tip"><strong>${t("step.tip")}:</strong> ${esc(X(e, `steps.${i}.tip`, s.tip))}</p>` : ""}
        ${used.length ? `<div class="forthis"><span class="label">${t("step.forthis")}</span><ul>${used.map((id) => `<li>${icon(id, "ic-s")}${esc(itemName(id))}</li>`).join("")}</ul></div>` : ""}
      </div>
    </div>
    <nav class="guide-nav"><div class="wrap guide-nav-in">
      <a class="btn" href="${prev}" id="prevBtn"><span class="arr-back"></span>${t("step.back")}</a>
      <a class="btn primary" href="${next}" id="nextBtn">${n < m ? t("step.next") : t("step.finish")}<span class="arr-next"></span></a>
    </div></nav>
  </div>`;
  return {
    html, title: `${t("step.of", { n, m })} · ${X(e, "title", e.title)}`, guide: true,
    bind() {
      const onKey = (ev) => {
        const fwd = isKu() ? "ArrowLeft" : "ArrowRight", back = isKu() ? "ArrowRight" : "ArrowLeft";
        if (ev.key === fwd) location.hash = next; else if (ev.key === back) location.hash = prev; else if (ev.key === "Escape") location.hash = `#/x/${e.id}`;
      };
      document.addEventListener("keydown", onKey); cleanup.push(() => document.removeEventListener("keydown", onKey));
      let x0 = null;
      const art = $(".guide-main");
      art.addEventListener("touchstart", (ev) => { x0 = ev.touches[0].clientX; }, { passive: true });
      art.addEventListener("touchend", (ev) => {
        if (x0 == null) return; const dx = ev.changedTouches[0].clientX - x0; x0 = null;
        if (Math.abs(dx) < 60) return;
        const forward = isKu() ? dx > 0 : dx < 0;
        location.hash = forward ? next : prev;
      });
    }
  };
}
function stepItems(e, s) {
  const ids = new Set();
  if (s.s?.it && itemById[s.s.it]) ids.add(s.s.it);
  const c = s.s?.c;
  if (c && itemById[c] && c !== "none") ids.add(c);
  if (s.s?.ic) s.s.ic.filter(Boolean).forEach((x) => ids.add(x));
  const needIds = new Set(e.needs.map((n) => n.id));
  return [...ids].filter((id) => needIds.has(id) || id === c);
}

/* ---- result */
function viewDone(e) {
  const g = state.guesses[e.id];
  const lv = level(state.grade);
  const doneCount = state.done.length;
  const html = `
  <article class="result">
    <div class="wrap">
      <a class="back" href="#/x/${esc(e.id)}">${esc(X(e, "title", e.title))}</a>
      <div class="result-head">
        <div class="exp-art">${scene(coverOf(e))}</div>
        <div>
          <h1 id="main-h">${t("result.title")}</h1>
          <p class="happens">${esc(X(e, "happens", e.happens))}</p>
          ${g != null ? `<p class="guess-fb ${g === e.predict.a ? "yes" : "no"}">${esc(t("result.guessed", { g: X(e, `predict.o.${g}`, e.predict.o[g]) }))}<br><strong>${t(g === e.predict.a ? "result.right" : "result.wrong")}</strong></p>` : ""}
        </div>
      </div>
      <section class="panel why">
        <h2>${t("result.why")}</h2>
        <div class="levels" role="tablist">${["simple", "mid", "deep"].map((k) => `<button type="button" role="tab" class="lvl" data-l="${k}" aria-selected="${k === lv}">${t("result.level." + k)}</button>`).join("")}</div>
        <p class="why-text" id="whyText">${esc(X(e, `why.${lv}`, e.why[lv]))}</p>
      </section>
      <div class="exp-cols">
        <section class="panel"><h2>${t("result.life")}</h2><p>${esc(X(e, "life", e.life))}</p></section>
        <section class="panel"><h2>${t("result.next")}</h2><p>${esc(X(e, "next", e.next))}</p></section>
      </div>
      <div class="finish" id="finishBox">
        ${state.done.includes(e.id) ? `<p class="done-msg">${kew("kew-s")}${t("result.finished", { n: doneCount })}</p>` : `<button type="button" class="btn primary" id="finishBtn">${t("result.finish")}</button>`}
        <div class="actions"><a class="btn" href="#/x/${esc(e.id)}/1">${t("result.again")}</a><button type="button" class="btn" id="shareBtn">${t("result.share")}</button><button type="button" class="btn" id="printBtn">${t("exp.print")}</button><a class="btn" href="#/experiments">${t("result.more")}</a></div>
      </div>
    </div>
  </article>`;
  return {
    html, title: t("result.title"),
    bind() {
      $$(".lvl").forEach((b) => b.addEventListener("click", () => {
        $$(".lvl").forEach((x) => x.setAttribute("aria-selected", x === b));
        $("#whyText").textContent = X(e, `why.${b.dataset.l}`, e.why[b.dataset.l]);
      }));
      $("#finishBtn")?.addEventListener("click", () => {
        if (!state.done.includes(e.id)) { state.done.push(e.id); save("taqiga_done", state.done); }
        $("#finishBtn").outerHTML = `<p class="done-msg pop">${kew("kew-s")}${t("result.finished", { n: state.done.length })}</p>`;
        confetti();
      });
      $("#shareBtn").addEventListener("click", async () => {
        const url = location.href.replace(/\/done$/, "");
        try { if (navigator.share) await navigator.share({ title: X(e, "title", e.title), url }); else { await navigator.clipboard.writeText(url); $("#shareBtn").textContent = t("result.copied"); } } catch {}
      });
      $("#printBtn").addEventListener("click", () => openSheet(e));
    }
  };
}
function confetti() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = document.createElement("div"); box.className = "confetti"; box.setAttribute("aria-hidden", "true");
  const cols = ["#E8553A", "#F2C53D", "#9CC5B0", "#8EC5FF"];
  for (let i = 0; i < 40; i++) { const s = document.createElement("i"); s.style.cssText = `left:${Math.random() * 100}%;background:${cols[i % 4]};animation-delay:${Math.random() * 0.5}s;transform:rotate(${Math.random() * 360}deg)`; box.appendChild(s); }
  document.body.appendChild(box); setTimeout(() => box.remove(), 2600);
}

/* ---- worksheet */
function openSheet(e) {
  const d = $("#sheet");
  d.innerHTML = `
    <div class="sheet-tools"><button type="button" class="btn primary" id="sheetPrint">${t("sheet.print")}</button><button type="button" class="btn" id="sheetClose">${t("sheet.close")}</button></div>
    <div class="ws" dir="${isKu() ? "rtl" : "ltr"}">
      <div class="ws-top">${logoMark()}<strong>${t("brand")}</strong><span>${esc(topicName(e.topic))} · ${t("meta.grades", { a: e.grades[0], b: e.grades[1] })}</span></div>
      <h1>${esc(X(e, "title", e.title))}</h1>
      <p class="ws-hook">${esc(X(e, "hook", e.hook))}</p>
      <div class="ws-fields"><span>${t("sheet.name")}: ______________</span><span>${t("sheet.class")}: ______</span><span>${t("sheet.date")}: ________</span></div>
      <h2>${t("exp.need")}</h2>
      <ul class="ws-need">${e.needs.map((n, i) => `<li>☐ ${esc(X(e, `needs.${i}`, n.q))}</li>`).join("")}</ul>
      <h2>${t("sheet.guess")}</h2>
      <p>${esc(X(e, "predict.q", e.predict.q))}</p>
      <ul class="ws-opts">${e.predict.o.map((o, i) => `<li>☐ ${esc(X(e, `predict.o.${i}`, o))}</li>`).join("")}</ul>
      <h2>${t("exp.steps")}</h2>
      <ol class="ws-steps">${e.steps.map((s, i) => `<li><span class="ws-art">${scene(s.s, { still: true })}</span><span>${esc(X(e, `steps.${i}.text`, s.text))}</span></li>`).join("")}</ol>
      ${e.careful ? `<p class="ws-careful"><strong>${t("exp.careful")}:</strong> ${esc(X(e, "careful", e.careful))}</p>` : ""}
      <h2>${t("sheet.saw")}</h2><div class="ws-box"></div>
      <h2>${t("sheet.why")}</h2><div class="ws-lines"><span></span><span></span><span></span></div>
      <p class="ws-foot">${t("footer.safety")} · taqiga-sandy.vercel.app</p>
    </div>`;
  d.showModal();
  $("#sheetPrint").addEventListener("click", () => window.print());
  $("#sheetClose").addEventListener("click", () => d.close());
}

/* ---- teachers & about */
function viewTeachers() {
  const html = `<article class="page"><div class="wrap narrow">
    <h1 id="main-h">${t("teach.title")}</h1>
    <p class="lead">${t("teach.lead")}</p>
    <h2>${t("teach.how")}</h2>
    <ol class="steps-list">${[1, 2, 3, 4].map((k) => `<li>${t("teach.how" + k)}</li>`).join("")}</ol>
    <h2>${t("teach.safety")}</h2>
    <ul class="ticks">${[1, 2, 3, 4].map((k) => `<li>${t("teach.safety" + k)}</li>`).join("")}</ul>
    <h2>${t("teach.sheets")}</h2>
    <ul class="sheet-list">${LIBRARY.map((e) => `<li><span class="sl-art">${scene(coverOf(e), { still: true })}</span><span class="sl-t"><a href="#/x/${e.id}">${esc(X(e, "title", e.title))}</a><small>${esc(topicName(e.topic))} · ${t("meta.grades", { a: e.grades[0], b: e.grades[1] })}</small></span><button type="button" class="btn small" data-sheet="${e.id}">${t("exp.print")}</button></li>`).join("")}</ul>
  </div></article>`;
  return { html, title: t("teach.title"), bind() { $$("[data-sheet]").forEach((b) => b.addEventListener("click", () => openSheet(libById[b.dataset.sheet]))); } };
}
function viewAbout() {
  const sec = (k) => `<h2>${t(`about.${k}`)}</h2><p>${t(`about.${k}.text`)}</p>`;
  const html = `<article class="page"><div class="wrap narrow">
    <h1 id="main-h">${t("about.title")}</h1>
    ${sec("problem")}<p class="src">${t("about.problem.src")}</p>
    <div class="stats"><p><strong>~${num(80)}${isKu() ? "٪" : "%"}</strong><span>${t("about.stat1")}</span></p><p><strong>${num(81)}${isKu() ? "٪" : "%"}</strong><span>${t("about.stat2")}</span></p></div>
    ${sec("idea")}${sec("ai")}${sec("lang")}
    <div class="about-kew">${kew()}<div>${sec("kew")}</div></div>
    <p class="made">${t("about.made")}</p>
  </div></article>`;
  return { html, title: t("about.title") };
}
function viewLibrary() {
  return { html: `<section class="library page"><div class="wrap" id="libIn">${libraryHTML(true)}</div></section>`, title: t("lib.title"), bind() { bindLibrary($("#libIn"), true); } };
}
function viewNotFound(msg) {
  return { html: `<article class="page"><div class="wrap narrow"><h1 id="main-h">${esc(msg || t("notfound"))}</h1><p><a class="btn" href="#/">${t("home.link")}</a></p></div></article>`, title: t("notfound") };
}

/* ------------------------------------------------------------------ shell */
function renderShell(guide) {
  const cur = location.hash.split("/")[1] || "";
  $("#top").innerHTML = `<div class="wrap top-in">
    <a class="brand" href="#/">${logoMark()}<span>${t("brand")}</span></a>
    <button type="button" class="menu-btn" id="menuBtn" aria-expanded="false" aria-controls="nav"><span></span><span class="sr">${t("nav.menu")}</span></button>
    <nav id="nav" class="nav">
      <a href="#/experiments"${cur === "experiments" ? ' aria-current="page"' : ""}>${t("nav.experiments")}</a>
      <a href="#/teachers"${cur === "teachers" ? ' aria-current="page"' : ""}>${t("nav.teachers")}</a>
      <a href="#/about"${cur === "about" ? ' aria-current="page"' : ""}>${t("nav.about")}</a>
      <button type="button" class="lang" id="langBtn" lang="${isKu() ? "en" : "ckb"}">${isKu() ? "English" : "کوردی"}</button>
    </nav></div>`;
  $("#menuBtn").addEventListener("click", () => {
    const open = $("#nav").classList.toggle("open");
    $("#menuBtn").setAttribute("aria-expanded", open);
  });
  $("#langBtn").addEventListener("click", async () => { await setLang(isKu() ? "en" : "ckb"); route(true); });
  $("#foot").innerHTML = `<div class="wrap foot-in">
    <div><a class="brand" href="#/">${logoMark()}<span>${t("brand")}</span></a><p>${t("tagline")}</p></div>
    <p>${t("footer.safety")}</p>
    <p><a href="${REPO}" rel="noopener">${t("footer.code")}</a> · <a href="#/about">${t("nav.about")}</a></p></div>`;
  document.body.classList.toggle("in-guide", !!guide);
  $(".skip").textContent = t("skip");
}

let cleanup = [];
let lastPath = "";
async function route(keepScroll) {
  cleanup.forEach((f) => f()); cleanup = [];
  await ensureLang();
  const path = location.hash.replace(/^#/, "") || "/";
  if (path === "results") return; // in-page anchor
  const p = path.split("/").filter(Boolean);
  let v;
  if (!p.length) v = viewHome();
  else if (p[0] === "experiments") v = viewLibrary();
  else if (p[0] === "teachers") v = viewTeachers();
  else if (p[0] === "about") v = viewAbout();
  else if (p[0] === "x") {
    const e = getExp(p[1]);
    if (!e) v = viewNotFound(p[1]?.startsWith("ai-") ? t("ai.gone") : null);
    else if (!p[2]) v = viewExp(e);
    else if (p[2] === "done") v = viewDone(e);
    else v = viewStep(e, parseInt(p[2], 10));
  } else v = viewNotFound();
  renderShell(v.guide);
  $("#app").innerHTML = v.html;
  v.bind?.();
  if (state.photo && $("#photoPanel")) refreshPhoto();
  document.title = `${v.title} · ${t("brand")}`;
  if (!keepScroll && path !== lastPath) {
    window.scrollTo(0, 0);
    $("#main-h")?.setAttribute("tabindex", "-1");
    if (lastPath) $("#main-h")?.focus({ preventScroll: true });
  }
  lastPath = path;
}

window.addEventListener("hashchange", () => route());
route();
