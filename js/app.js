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
  have: new Set(load("taqiga_have", [])),
  seen: new Set(),
  photo: null, photoStatus: "idle", photoResult: null,
  topic: "all", filter: "all",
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
const needsAdult = (e) => !!e.adult;

function metaLine(e, grades) {
  const bits = [topicName(e.topic), t("meta.min", { n: e.minutes })];
  if (e.wait) bits[1] += " " + t("meta.wait", { t: X(e, "wait", e.wait) });
  if (grades) bits.push(t("meta.grades", { a: e.grades[0], b: e.grades[1] }));
  bits.push(t(`mess.${e.mess ?? 1}`));
  return bits.filter(Boolean).map(esc).join(" · ");
}
const coverOf = (e) => (e.steps[e.cover ?? e.steps.length - 1] || e.steps[e.steps.length - 1]).s;

/* ------------------------------------------------------------------ motion (GSAP, optional) */
const RM = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
let plugged = false;
function motion() {
  const g = window.gsap; if (!g) return null;
  if (!plugged) { try { g.registerPlugin(...[window.Flip, window.DrawSVGPlugin].filter(Boolean)); } catch {} plugged = true; }
  return RM() ? null : g;
}
function zanaLife(root = document) {
  const g = motion(); if (!g) return;
  $$(".zana", root).forEach((z) => {
    if (z._life) return; z._life = true;
    g.to($(".z-body", z), { scaleY: 1.03, transformOrigin: "50% 100%", duration: 1.5, yoyo: true, repeat: -1, ease: "sine.inOut" });
    const blink = () => { if (!z.isConnected) return; g.to($(".z-eye", z), { scaleY: 0.1, transformOrigin: "50% 50%", duration: 0.07, yoyo: true, repeat: 1 }); setTimeout(blink, 1800 + Math.random() * 3400); };
    const look = () => { if (!z.isConnected) return; g.to($(".z-head", z), { rotation: g.utils.random([-9, -4, 0, 5]), transformOrigin: "45% 90%", duration: 0.45, ease: "back.out(2)" }); setTimeout(look, 2200 + Math.random() * 3000); };
    setTimeout(blink, 900 + Math.random() * 1500); setTimeout(look, 1600 + Math.random() * 2000);
  });
}
function zanaHop(z) {
  const g = motion(); if (!g || !z) return;
  g.timeline().to(z, { y: -18, duration: 0.18, ease: "power2.out" }).to(z, { y: 0, duration: 0.5, ease: "bounce.out" });
  g.fromTo($(".z-wing", z), { rotation: 0 }, { rotation: -28, transformOrigin: "15% 50%", duration: 0.09, yoyo: true, repeat: 5 });
}
function reveal(root = document) {
  const g = motion(); const els = $$("[data-reveal]", root); if (!g || !els.length) return;
  g.set(els, { opacity: 0, y: 28 });
  const io = new IntersectionObserver((ens) => ens.forEach((en) => {
    if (!en.isIntersecting) return; io.unobserve(en.target);
    g.to(en.target, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", delay: (+en.target.dataset.reveal || 0) * 0.12 });
  }), { rootMargin: "0px 0px -8% 0px" });
  els.forEach((el) => io.observe(el)); cleanup.push(() => io.disconnect());
}
let toastTimer;
function toast(html, href) {
  const el = $("#toast"); if (!el) return;
  el.innerHTML = `<a href="${href || "#/"}" class="toast-in">${kew("kew-xs")}<span>${html}</span></a>`;
  el.classList.add("show"); clearTimeout(toastTimer);
  const g = motion(); if (g) { g.fromTo(el.firstChild, { y: 40, opacity: 0, scale: 0.9 }, { y: 0, opacity: 1, scale: 1, duration: 0.45, ease: "back.out(2)" }); zanaLife(el); }
  toastTimer = setTimeout(() => el.classList.remove("show"), 3600);
}

/* ------------------------------------------------------------------ matching */
const RANK = { ready: 0, almost: 1, some: 2, none: 3 };
function statusOf(e) {
  const req = [...new Set(e.needs.map((n) => n.id))].filter((id) => itemById[id] && !BASICS.includes(id));
  const have = req.filter((id) => state.have.has(id));
  const missing = req.filter((id) => !state.have.has(id));
  let st = "none";
  if (!missing.length) st = "ready";
  else if (missing.length === 1 && have.length) st = "almost";
  else if (have.length) st = "some";
  return { e, req, have, missing, st };
}
function ranked(list_ = LIBRARY) {
  const all = list_.map((e, i) => ({ ...statusOf(e), i }));
  if (!state.have.size) return all;
  return all.sort((a, b) => RANK[a.st] - RANK[b.st] || b.have.length - a.have.length || a.i - b.i);
}
function pillText(s) {
  if (s.st === "ready") return t("st.ready");
  if (s.st === "almost") return t("st.almost");
  if (s.st === "some") return t("st.some", { h: s.have.length, m: s.req.length });
  return "";
}

/* ------------------------------------------------------------------ pieces */
function needsRow(s) {
  if (!s.req.length) return `<p class="needs-basic">${t("st.basic")}</p>`;
  return `<ul class="needs">${s.req.map((id) => `<li data-id="${id}" class="${state.have.has(id) ? "have" : "miss"}" title="${esc(itemName(id))}">${icon(id, "ic-s")}<span class="sr">${esc(itemName(id))}</span></li>`).join("")}</ul>`;
}
function card(e, s = statusOf(e)) {
  return `<a class="xcard st-${s.st}" data-st="${s.st}" href="#/x/${esc(e.id)}" data-id="${esc(e.id)}">
    <span class="pill">${pillText(s)}</span>
    <span class="card-art">${scene(coverOf(e), { still: true, label: X(e, "title", e.title) })}</span>
    <span class="card-body">
      <h3>${esc(X(e, "title", e.title))}</h3>
      <span class="card-hook">${esc(X(e, "hook", e.hook))}</span>
      ${needsRow(s)}
      <span class="card-meta">${metaLine(e)}</span>
    </span></a>`;
}
function playOnHover(root) {
  root.addEventListener("pointerover", (ev) => { const c = ev.target.closest(".xcard"); if (c) $(".sc", c)?.classList.remove("still"); });
  root.addEventListener("pointerout", (ev) => { const c = ev.target.closest(".xcard"); if (c && !c.contains(ev.relatedTarget)) $(".sc", c)?.classList.add("still"); });
}
function tile(it) {
  const on = state.have.has(it.id);
  return `<button type="button" class="tile${state.seen.has(it.id) ? " seen" : ""}" aria-pressed="${on}" data-item="${it.id}" data-name="${esc((itemName(it.id) + " " + it.en + " " + it.id).toLowerCase())}">${icon(it.id)}<span>${esc(itemName(it.id))}</span></button>`;
}
function libraryHTML(asPage) {
  const list_ = LIBRARY.filter((e) => state.topic === "all" || e.topic === state.topic);
  const H = asPage ? "h1" : "h2";
  return `<div class="sec-head"><${H} id="main-h">${t("lib.title")}</${H}><p class="lead">${t("lib.lead")}</p></div>
    <div class="chips" role="group" aria-label="${esc(t("lib.all"))}">
      <button type="button" class="chip" data-topic="all" aria-pressed="${state.topic === "all"}">${t("lib.all")}</button>
      ${TOPICS.filter((tp) => LIBRARY.some((e) => e.topic === tp.id)).map((tp) => `<button type="button" class="chip" data-topic="${tp.id}" aria-pressed="${state.topic === tp.id}">${esc(topicName(tp.id))}</button>`).join("")}
    </div>
    <p class="count-line">${t("lib.count", { n: list_.length })}</p>
    ${list_.length ? `<div class="grid">${ranked(list_).map((s) => card(s.e, s)).join("")}</div>` : `<p class="empty">${t("lib.empty")}</p>`}`;
}
function bindLibrary(root, asPage) {
  playOnHover(root);
  $$(".chip", root).forEach((b) => b.addEventListener("click", () => {
    state.topic = b.dataset.topic; root.innerHTML = libraryHTML(asPage); bindLibrary(root, asPage);
    motion()?.from($$(".xcard", root), { opacity: 0, y: 16, duration: 0.35, stagger: 0.03 });
  }));
}

/* ------------------------------------------------------------------ home */
const FEATURED = [["balloon-gas", 3], ["floating-egg", 5], ["cabbage-colours", 6], ["walking-water", 3]];
function viewHome() {
  const f = FEATURED[0];
  const html = `
  <section class="hero">
    <div class="wrap hero-in">
      <div class="hero-copy">
        <h1 id="main-h">${t("home.title")}</h1>
        <svg class="squiggle" viewBox="0 0 300 18" preserveAspectRatio="none" aria-hidden="true"><path d="M4 12C40 3 70 17 110 9s70-7 110 1 60 2 76-5"/></svg>
        <p class="lead">${t("home.lead")}</p>
        <div class="hero-actions">
          <label class="btn primary big">${camIcon()}<span>${t("home.cta.photo")}</span><input class="photoIn" type="file" accept="image/*" capture="environment" hidden></label>
          <button type="button" class="btn big" id="pickBtn">${t("home.cta.pick")}<span class="arr-down" aria-hidden="true"></span></button>
        </div>
        <ul class="facts">
          <li>${t("home.fact1", { n: LIBRARY.length })}</li><li>${t("home.fact2")}</li><li>${t("home.fact3")}</li>
        </ul>
      </div>
      <div class="hero-art">
        <a class="stage" id="stage" href="#/x/${f[0]}">${stageHTML(0)}</a>
        <div class="hero-zana">${kew()}<p class="bubble">${t("zana.hi")}</p></div>
      </div>
    </div>
  </section>
  <section class="lab" id="lab">
    <div class="wrap lab-in">
      <aside class="pantry" aria-labelledby="lab-h">
        <div class="pantry-head"><h2 id="lab-h">${t("lab.title")}</h2><span class="picked" id="picked"></span></div>
        <p class="hint">${t("lab.lead")}</p>
        <div class="pantry-tools">
          <label class="btn photo-btn">${camIcon()}<span>${t("home.photo")}</span><input class="photoIn" type="file" accept="image/*" capture="environment" hidden></label>
          <input type="search" id="find" class="find" placeholder="${esc(t("lab.find"))}" aria-label="${esc(t("lab.find"))}" autocomplete="off">
        </div>
        <div id="photoPanel" aria-live="polite">${photoPanel()}</div>
        ${["kitchen", "house"].map((g) => `<div class="tgroup"><h3 class="group-h">${t("group." + g)}</h3><div class="tiles">${ITEMS.filter((i) => i.group === g).map(tile).join("")}</div></div>`).join("")}
        <p class="hint" id="nofind" hidden>${t("lab.nofind")}</p>
        <div class="pantry-foot"><button type="button" class="link-btn" id="clearAll">${t("home.clear")}</button></div>
      </aside>
      <section class="board" id="board" aria-labelledby="res-h">
        <div class="board-head">
          <h2 id="res-h">${t("res.title")}</h2>
          <p class="res-count" id="resCount" aria-live="polite"></p>
          <div class="chips" id="resFilters" role="group">${["all", "ready", "almost"].map((k) => `<button type="button" class="chip" data-f="${k}" aria-pressed="${state.filter === k}">${t("res.f." + k)} <b></b></button>`).join("")}</div>
        </div>
        <div class="grid xgrid" id="xgrid">${ranked().map((s) => card(s.e, s)).join("")}</div>
        <p class="empty" id="resEmpty" hidden>${t("res.empty")}</p>
        <div class="ai-box" id="aiBox" hidden>
          <div class="ai-kew">${kew()}</div>
          <div><h3>${t("ai.title")}</h3><p>${t("ai.lead")}</p>
          <button type="button" class="btn primary" id="aiBtn">${t("ai.ask")}</button>
          <p class="ai-status" id="aiStatus" aria-live="polite"></p></div>
        </div>
      </section>
    </div>
  </section>
  <section class="how">
    <div class="wrap">
      <h2 data-reveal>${t("how.title")}</h2>
      <ol class="how-list">${[["floating-egg", 1], ["balloon-gas", 3], ["cabbage-colours", 6]].map(([id, k], i) => `<li data-reveal="${i}"><div class="how-art">${scene(libById[id].steps[k].s)}</div><h3><span class="how-n">${num(i + 1)}</span>${t(`how.${i + 1}.t`)}</h3><p>${t(`how.${i + 1}`)}</p></li>`).join("")}</ol>
    </div>
  </section>
  <section class="band"><div class="wrap band-in" data-reveal><div><h2>${t("band.title")}</h2><p>${t("band.text")}</p></div><a class="btn big" href="#/teachers">${t("band.btn")}<span class="arr-next" aria-hidden="true"></span></a></div></section>
  <div class="dock" id="dock" hidden><button type="button" class="btn primary" id="dockBtn"></button></div>`;
  return { html, title: t("home.title"), bind: bindHome };
}
function stageHTML(i) {
  const [id, k] = FEATURED[i % FEATURED.length], e = libById[id];
  return `<span class="stage-art">${scene(e.steps[k].s, { label: X(e, "title", e.title) })}</span><span class="stage-cap"><span class="live-dot" aria-hidden="true"></span>${esc(t("home.now", { t: X(e, "title", e.title) }))}</span>`;
}
function camIcon() { return `<svg viewBox="0 0 24 24" class="i" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>`; }

function bindHome() {
  const g = motion();
  zanaLife();
  reveal();
  updateLab(false);
  playOnHover($("#xgrid"));
  // hero entrance
  if (g) {
    g.timeline({ defaults: { ease: "power3.out" } })
      .from(".hero h1", { y: 30, opacity: 0, duration: 0.7 })
      .fromTo(".squiggle path", { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.8, ease: "power2.inOut" }, "-=0.3")
      .from(".hero .lead, .hero-actions, .facts li", { y: 18, opacity: 0, duration: 0.5, stagger: 0.08 }, "-=0.6")
      .from(".stage", { rotation: -4, y: 30, opacity: 0, duration: 0.7 }, 0.15)
      .from(".hero-zana", { scale: 0.4, opacity: 0, transformOrigin: "50% 100%", duration: 0.7, ease: "back.out(2.2)" }, 0.5)
      .from(".hero-zana .bubble", { scale: 0, opacity: 0, transformOrigin: "50% 100%", duration: 0.4, ease: "back.out(3)" }, 0.95);
  }
  // featured experiment on the stage changes every 6 s
  let si = 0;
  const iv = setInterval(() => {
    const st = $("#stage"); if (!st) return;
    si++; const [id] = FEATURED[si % FEATURED.length];
    const swap = () => { st.innerHTML = stageHTML(si); st.href = `#/x/${id}`; };
    if (g) g.to(st, { opacity: 0, y: 8, duration: 0.25, onComplete: () => { swap(); g.to(st, { opacity: 1, y: 0, duration: 0.35 }); } });
    else swap();
  }, 6000);
  cleanup.push(() => clearInterval(iv));

  $("#pickBtn").addEventListener("click", () => { $("#lab").scrollIntoView({ behavior: RM() ? "auto" : "smooth" }); setTimeout(() => $(".tile")?.focus({ preventScroll: true }), 500); });
  $$(".tile").forEach((b) => b.addEventListener("click", () => toggleItem(b.dataset.item)));
  $("#clearAll").addEventListener("click", () => { state.have.clear(); state.seen.clear(); saveHave(); $$(".tile").forEach((b) => { b.setAttribute("aria-pressed", "false"); b.classList.remove("seen"); }); updateLab(); });
  $$(".photoIn").forEach((inp) => inp.addEventListener("change", (ev) => {
    const f = ev.target.files?.[0]; ev.target.value = "";
    if (!f) return;
    if (inp.closest(".hero")) $("#lab").scrollIntoView({ behavior: RM() ? "auto" : "smooth" });
    onPhoto(f);
  }));
  $("#find").addEventListener("input", (ev) => {
    const q = ev.target.value.trim().toLowerCase();
    $$(".tile").forEach((b) => { b.hidden = !!q && !b.dataset.name.includes(q); });
    $$(".tgroup").forEach((gr) => { gr.hidden = !$$(".tile", gr).some((b) => !b.hidden); });
    $("#nofind").hidden = !q || $$(".tile").some((b) => !b.hidden);
  });
  $$("#resFilters .chip").forEach((b) => b.addEventListener("click", () => {
    state.filter = b.dataset.f;
    $$("#resFilters .chip").forEach((x) => x.setAttribute("aria-pressed", x === b));
    updateLab();
  }));
  $("#aiBtn").addEventListener("click", askKew);
  $("#dockBtn").addEventListener("click", () => $("#board").scrollIntoView({ behavior: RM() ? "auto" : "smooth" }));
  const io = new IntersectionObserver(([en]) => { state.boardVisible = en.isIntersecting; updateDock(); }, { threshold: 0.02 });
  io.observe($("#board")); cleanup.push(() => io.disconnect());
}
function toggleItem(id) {
  state.have.has(id) ? state.have.delete(id) : state.have.add(id);
  state.seen.delete(id);
  saveHave();
  const b = $(`.tile[data-item="${id}"]`);
  if (b) {
    b.setAttribute("aria-pressed", state.have.has(id)); b.classList.remove("seen");
    motion()?.fromTo(b, { scale: 0.88 }, { scale: 1, duration: 0.4, ease: "back.out(3)", clearProps: "transform" });
  }
  updateLab();
}

// Re-rank the experiment cards in place. Flip animates every card from its
// old spot to its new one, so kids can see their taps change the list.
function updateLab(animate = true) {
  const grid = $("#xgrid"); if (!grid) return;
  const g = animate ? motion() : null, F = window.Flip;
  const cards = $$(".xcard", grid);
  const flip = g && F ? F.getState(cards) : null;
  const byId = Object.fromEntries(cards.map((c) => [c.dataset.id, c]));
  const list_ = ranked(), n = { ready: 0, almost: 0 }, fresh = [];
  for (const s of list_) {
    const el = byId[s.e.id]; if (!el) continue;
    const was = el.dataset.st;
    if (s.st in n) n[s.st]++;
    if (animate && was !== s.st && s.st === "ready" && s.req.length) fresh.push(s.e);
    el.className = `xcard st-${s.st}`; el.dataset.st = s.st;
    $(".pill", el).textContent = pillText(s);
    $$(".needs li", el).forEach((li) => { li.className = state.have.has(li.dataset.id) ? "have" : "miss"; });
    el.hidden = state.have.size > 0 && state.filter !== "all" && s.st !== state.filter;
    grid.appendChild(el);
  }
  if (flip) {
    F.from(flip, {
      duration: 0.6, ease: "power3.inOut", absolute: true, stagger: 0.015,
      onEnter: (els) => g.fromTo(els, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.4 }),
      onLeave: (els) => g.to(els, { opacity: 0, scale: 0.85, duration: 0.3 })
    });
    fresh.forEach((e) => g.fromTo(`.xcard[data-id="${e.id}"] .pill`, { scale: 0.3 }, { scale: 1, duration: 0.5, delay: 0.45, ease: "back.out(3)" }));
  }
  const has = state.have.size > 0;
  $("#picked").textContent = has ? t("lab.picked", { n: state.have.size }) : "";
  $("#resCount").textContent = has ? t("res.count", { r: n.ready, a: n.almost }) : t("res.start");
  $("#resFilters").hidden = !has;
  const cnt = { all: LIBRARY.length, ready: n.ready, almost: n.almost };
  $$("#resFilters .chip").forEach((b) => { $("b", b).textContent = num(cnt[b.dataset.f]); });
  $("#resEmpty").hidden = !cards.every((c) => c.hidden);
  $("#aiBox").hidden = !has;
  if (fresh.length) {
    toast(esc(t("toast.ready", { t: X(fresh[0], "title", fresh[0].title) })), `#/x/${fresh[0].id}`);
    zanaHop($(".hero-zana .zana")); zanaHop($(".ai-kew .zana"));
  }
  updateDock();
}
function updateDock() {
  const d = $("#dock"); if (!d) return;
  const ready = LIBRARY.filter((e) => statusOf(e).st === "ready").length;
  const wasHidden = d.hidden, txt = ready ? t("dock.see", { n: ready }) : t("dock.none");
  d.hidden = !state.have.size || state.boardVisible || innerWidth > 1060;
  const btn = $("#dockBtn"), changed = btn.dataset.t !== txt;
  btn.innerHTML = `<span class="dock-n">${num(ready)}</span>${esc(txt)}<span class="arr-down" aria-hidden="true"></span>`;
  btn.dataset.t = txt;
  if (!d.hidden && (changed || wasHidden)) motion()?.fromTo(btn, { y: wasHidden ? 60 : 0, scale: wasHidden ? 1 : 1.12 }, { y: 0, scale: 1, duration: 0.45, ease: "back.out(2.5)" });
}

/* ---- photo */
function photoPanel() {
  if (!state.photo) return "";
  const r = state.photoResult;
  let msg = "";
  if (state.photoStatus === "looking") msg = `<p class="status working">${t("photo.looking")}</p>`;
  else if (state.photoStatus === "fail") msg = `<p class="status">${t("photo.fail")}</p>`;
  else if (r) {
    msg = r.items.length ? `<p class="status">${t("photo.found", { n: r.items.length })}</p><ul class="found">${r.items.map((id) => `<li>${icon(id, "ic-s")}${esc(itemName(id))}</li>`).join("")}</ul>` : `<p class="status">${t("photo.none")}</p>`;
    if (r.danger?.length) msg += `<div class="danger"><h3>${t("photo.danger")}</h3><ul>${r.danger.map((id) => `<li><strong>${esc(tr(`danger.${id}`, dangerById[id]?.en))}</strong> ${esc(tr(`danger.${id}.why`, dangerById[id]?.why))}</li>`).join("")}</ul></div>`;
    if (r.other?.length) msg += `<p class="hint">${esc(t("photo.other", { items: list(r.other) }))}</p>`;
  }
  return `<div class="photo-panel${state.photoStatus === "looking" ? " scanning" : ""}"><div class="shot"><img src="${state.photo}" alt=""><span class="scan" aria-hidden="true"></span></div><div class="photo-msg">${msg}<button type="button" class="link-btn" id="photoX">${t("photo.remove")}</button></div></div>`;
}
function refreshPhoto() {
  const p = $("#photoPanel"); if (!p) return;
  p.innerHTML = photoPanel();
  $("#photoX")?.addEventListener("click", () => { state.photo = null; state.photoResult = null; state.photoStatus = "idle"; refreshPhoto(); });
  motion()?.from($$(".found li", p), { scale: 0.5, opacity: 0, duration: 0.4, stagger: 0.08, ease: "back.out(2.5)" });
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
    refreshPhoto();
    updateLab();
    return;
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
function aiUI() {
  const b = $("#aiBtn"), s = $("#aiStatus"); if (!b) return;
  b.disabled = state.aiBusy; s.textContent = state.aiMsg; s.classList.toggle("working", state.aiBusy);
  $("#aiBox")?.classList.toggle("thinking", state.aiBusy);
}
async function askKew() {
  if (state.aiBusy) return;
  state.aiBusy = true; state.aiMsg = t("ai.asking"); aiUI();
  try {
    const r = await post("/api/idea", { items: [...state.have], other: state.photoResult?.other || [], lang: getLang() }, 58000);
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
    aiUI();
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
          <p class="meta">${metaLine(e, true)}</p>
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
      const g = motion();
      if (g) {
        const fwd = n >= (lastStep[e.id] || 0) ? 1 : -1, side = (isKu() ? -1 : 1) * fwd;
        g.from(".guide-art", { x: 60 * side, opacity: 0, duration: 0.45, ease: "power3.out" });
        g.from(".guide-text > *", { y: 16, opacity: 0, duration: 0.4, stagger: 0.06, delay: 0.1 });
        if (fwd > 0) g.from(`.segs span:nth-child(${n})`, { scaleX: 0, transformOrigin: isKu() ? "100% 50%" : "0% 50%", duration: 0.5, ease: "power2.out" });
      }
      lastStep[e.id] = n;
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
  const lv = "simple";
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
const lastStep = {};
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
  const g = motion();
  if (window.gsap) window.gsap.killTweensOf($$("#app *"));
  renderShell(v.guide);
  $("#app").innerHTML = v.html;
  v.bind?.();
  zanaLife($("#app"));
  if (g && p[0] !== undefined && !v.guide) g.from("#app > *", { opacity: 0, y: 14, duration: 0.4, ease: "power2.out", stagger: 0.05, clearProps: "all" });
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
