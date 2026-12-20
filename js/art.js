// Hand-drawn style illustrations for Taqiga: item icons and animated step scenes.
// Rule: SVG attributes always describe the END of a step; CSS animations play
// from the start towards that end. So a still picture (thumbnails, print,
// reduced motion) always shows the result of the step.

const INK = "#1B1B1F";
const K = `stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"`;
const KS = (w) => `stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
let uid = 0;
const nid = (p) => `${p}${++uid}`;

export const LIQ = {
  water: "#BFE0F5", salty: "#CFE5EE", vinegar: "#EFE3B8", purple: "#8A5AAE", pink: "#E77FAE",
  green: "#5FAE8A", yellow: "#F2C53D", fizzy: "#E2F0D4", oilwater: "#F2C53D", cloudy: "#F3E2A6",
  tea: "#C98A45", milk: "#FBF7EE", oil: "#F7DB78"
};
const liq = (k) => LIQ[k] || LIQ.water;

// deterministic pseudo-random, so pictures look the same every time
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

/* ---------------------------------------------------------------- icons */

function bottleShape(fill, extra = "", cap = "#9CC5B0") {
  return `<path d="M26 10h12v6c7 3 10 7 10 13v25a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4V29c0-6 3-10 10-13z" fill="${fill}" ${K}/>
  <rect x="24" y="4" width="16" height="7" rx="2" fill="${cap}" ${K}/>${extra}`;
}
function shaker(fill, dots) {
  return `<path d="M20 26q0-14 12-14t12 14v28a4 4 0 0 1-4 4H24a4 4 0 0 1-4-4z" fill="${fill}" ${K}/>
  <path d="M20 26h24" ${K}/><circle cx="28" cy="19" r="1.3" fill="${dots}"/><circle cx="32" cy="16.5" r="1.3" fill="${dots}"/><circle cx="36" cy="19" r="1.3" fill="${dots}"/>`;
}

const ICONS = {
  water: `<path d="M16 14h26l3 6v34a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4z" fill="#E4F2FB" ${K}/><path d="M17 28h27v26a3 3 0 0 1-3 3H20a3 3 0 0 1-3-3z" fill="#BFE0F5"/><path d="M16 28c5-3 9 3 14 0s9 3 15 0" fill="none" ${K}/><path d="M42 14l8-5" ${K}/><path d="M45 24c9 0 9 18 0 18" fill="none" ${K}/><path d="M16 14h26l3 6v34a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4z" fill="none" ${K}/>`,
  glass: `<path d="M15 10h34l-4 45a4 4 0 0 1-4 4H23a4 4 0 0 1-4-4z" fill="#EEF6FB"/><path d="M17.3 30h29.4l-2.2 25a3 3 0 0 1-3 3H22.5a3 3 0 0 1-3-3z" fill="#BFE0F5"/><path d="M15 10h34l-4 45a4 4 0 0 1-4 4H23a4 4 0 0 1-4-4z" fill="none" ${K}/>`,
  bowl: `<path d="M7 26h50c0 18-11 30-25 30S7 44 7 26z" fill="#F6E7C8" ${K}/><path d="M12 33c10 3 30 3 40 0" fill="none" ${KS(2)} opacity=".5"/>`,
  plate: `<ellipse cx="32" cy="38" rx="27" ry="10" fill="#FFFDF8" ${K}/><ellipse cx="32" cy="37" rx="17" ry="5.5" fill="none" ${KS(2)} opacity=".5"/>`,
  spoon: `<path d="M52 9L30 31" ${KS(4.5)}/><ellipse cx="22" cy="40" rx="9" ry="13" transform="rotate(45 22 40)" fill="#D9DCE1" ${K}/>`,
  paper: `<path d="M16 7h23l10 10v40H16z" fill="#FFFDF8" ${K}/><path d="M39 7v10h10" fill="none" ${K}/><path d="M22 28h20M22 36h20M22 44h14" ${KS(2)} opacity=".6"/>`,
  salt: shaker("#FFFDF8", INK),
  black_pepper: shaker("#5B5750", "#FFFDF8"),
  turmeric: `<rect x="16" y="20" width="32" height="36" rx="4" fill="#F2C53D" ${K}/><rect x="14" y="10" width="36" height="10" rx="3" fill="#9CC5B0" ${K}/><path d="M22 34h20" ${KS(2)} opacity=".5"/>`,
  sugar: `<rect x="10" y="30" width="20" height="20" rx="2" fill="#FFFDF8" ${K}/><rect x="32" y="30" width="20" height="20" rx="2" fill="#FFFDF8" ${K}/><rect x="21" y="10" width="20" height="20" rx="2" fill="#FFFDF8" ${K}/>`,
  vinegar: bottleShape("#EFE3B8", `<rect x="20" y="32" width="24" height="12" rx="2" fill="#8C5A3C" ${K}/>`),
  oil: bottleShape("#F7DB78", `<rect x="20" y="32" width="24" height="12" rx="2" fill="#9CC5B0" ${K}/>`, "#F2C53D"),
  fizzy_drink: bottleShape("#E2F0D4", `<rect x="20" y="30" width="24" height="10" rx="2" fill="#E8553A" ${K}/><circle cx="26" cy="48" r="2" fill="#fff" ${KS(1.5)}/><circle cx="35" cy="51" r="2.5" fill="#fff" ${KS(1.5)}/><circle cx="31" cy="45" r="1.5" fill="#fff" ${KS(1.2)}/>`, "#E8553A"),
  bottle: bottleShape("#EAF4FB", `<path d="M17 36h30M17 46h30" ${KS(2)} opacity=".4"/>`, "#8EC5FF"),
  dish_soap: `<path d="M22 16h20v38a5 5 0 0 1-5 5H27a5 5 0 0 1-5-5z" fill="#7FC8A9" ${K}/><path d="M26 16V9h8l4 4v3" fill="#FFFDF8" ${K}/><circle cx="50" cy="20" r="4" fill="#fff" ${KS(1.8)}/><circle cx="54" cy="31" r="2.6" fill="#fff" ${KS(1.6)}/><path d="M27 30h10" ${KS(2)} opacity=".5"/>`,
  milk: `<path d="M18 22l8-12h12l8 12v34H18z" fill="#FFFDF8" ${K}/><path d="M18 22h28" ${K}/><rect x="18" y="34" width="28" height="10" fill="#8EC5FF" ${K}/>`,
  baking_soda: `<path d="M14 20h36v34a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3z" fill="#FFE7A8" ${K}/><path d="M14 20l6-9h24l6 9" fill="#FFF3D1" ${K}/><rect x="14" y="30" width="36" height="9" fill="#E8553A" ${K}/>`,
  lemon: `<path d="M10 34c0-11 10-18 22-18s22 7 22 18-10 18-22 18-22-7-22-18z" fill="#F5D547" ${K}/><path d="M8 34l-3-1M56 34l3-1" ${K}/><path d="M34 16c2-6 8-8 12-7-1 5-6 8-12 7z" fill="#7FB77E" ${K}/>`,
  egg: `<path d="M32 7c13 0 20 22 20 33 0 11-9 18-20 18s-20-7-20-18C12 29 19 7 32 7z" fill="#F6EBD9" ${K}/><path d="M24 22c-2 4-3 8-3 12" ${KS(2.2)} stroke-opacity=".35"/>`,
  red_cabbage: `<circle cx="32" cy="34" r="22" fill="#7A4C9A" ${K}/><path d="M32 54C30 40 22 30 14 26M32 54c2-14 10-24 18-28M32 54V14" fill="none" stroke="#E9DAF2" stroke-width="2.2" stroke-linecap="round"/>`,
  raisins: `<path d="M14 40c0-6 5-9 9-8s6 6 4 10-6 6-9 5-4-3-4-7z" fill="#6B3F2A" ${K}/><path d="M32 30c0-6 5-8 9-7s6 6 4 10-7 6-10 4-3-4-3-7z" fill="#6B3F2A" ${K}/><path d="M34 46c0-5 5-8 9-7s6 5 4 9-6 6-9 5-4-3-4-7z" fill="#6B3F2A" ${K}/>`,
  ice: `<path d="M16 26l14-8 18 6-14 8z" fill="#EAF6FD" ${K}/><path d="M16 26v20l18 8V32z" fill="#CFE9F8" ${K}/><path d="M34 32l14-8v20l-14 10z" fill="#B8DDF2" ${K}/>`,
  beans: `<path d="M12 30c0-7 6-10 11-9 4 1 4 5 7 6s3 7-2 10c-7 5-16 1-16-7z" fill="#E6C79B" ${K}/><path d="M32 42c0-7 6-10 11-9 4 1 4 5 7 6s3 7-2 10c-7 5-16 1-16-7z" fill="#E6C79B" ${K}/><path d="M30 18c0-5 4-7 8-6 3 1 3 4 5 4s2 5-1 7c-5 4-12 1-12-5z" fill="#E6C79B" ${K}/>`,
  rice: `<path d="M8 32h48c0 14-11 24-24 24S8 46 8 32z" fill="#F6E7C8" ${K}/>${[14, 20, 27, 34, 41, 47, 23, 31, 39].map((x, i) => `<ellipse cx="${x + 3}" cy="${i > 5 ? 22 : 28}" rx="3.2" ry="1.6" fill="#FFFDF8" ${KS(1.5)}/>`).join("")}`,
  tea: `<path d="M22 12h20c0 10-6 12-6 20s6 10 6 18H22c0-8 6-10 6-18s-6-10-6-20z" fill="#C98A45" ${K}/><path d="M22 12h20" ${K}/><ellipse cx="32" cy="54" rx="18" ry="5" fill="#FFFDF8" ${K}/>`,
  jar: `<rect x="16" y="20" width="32" height="38" rx="5" fill="#EAF4FB" ${K}/><rect x="13" y="9" width="38" height="11" rx="3" fill="#E8553A" ${K}/><path d="M22 28v22" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`,
  balloon: `<ellipse cx="32" cy="26" rx="16" ry="20" fill="#E8553A" ${K}/><path d="M29 47h6l-3-3z" fill="#E8553A" ${K}/><path d="M32 47c-3 5 3 8 0 13" fill="none" ${KS(2)}/><ellipse cx="25" cy="18" rx="3" ry="5" fill="#fff" opacity=".6" transform="rotate(20 25 18)"/>`,
  paper_towel: `<rect x="16" y="12" width="30" height="40" fill="#FFFDF8" ${K}/><ellipse cx="31" cy="12" rx="15" ry="5" fill="#FFFDF8" ${K}/><ellipse cx="31" cy="12" rx="5" ry="2" fill="#C9B79A" ${KS(1.5)}/><path d="M46 20v34l-8-4" fill="#FFFDF8" ${K}/>`,
  card: `<rect x="8" y="16" width="48" height="32" rx="3" fill="#FFFDF8" ${K}/><rect x="42" y="21" width="9" height="11" fill="#9CC5B0" ${KS(2)}/><path d="M14 30h20M14 38h24" ${KS(2)} opacity=".5"/>`,
  string: `<rect x="20" y="14" width="18" height="34" fill="#F2C53D" ${K}/><rect x="16" y="10" width="26" height="6" rx="2" fill="#C98A45" ${K}/><rect x="16" y="46" width="26" height="6" rx="2" fill="#C98A45" ${K}/><path d="M38 30c8 0 6 14 14 16s4 10 8 10" fill="none" ${KS(2)}/>`,
  cotton: `<path d="M16 44c-7 0-8-10-1-11-1-8 9-11 12-5 3-7 14-6 14 2 7-1 10 9 3 12 1 6-8 9-12 4-4 5-13 4-16-2z" fill="#FFFDF8" ${K}/>`,
  magnet: `<path d="M14 12v22a18 18 0 0 0 36 0V12H40v22a8 8 0 0 1-16 0V12z" fill="#E8553A" ${K}/><path d="M14 12h10v8H14zM40 12h10v8H40z" fill="#D9DCE1" ${K}/>`,
  coin: `<circle cx="32" cy="32" r="20" fill="#E9C46A" ${K}/><circle cx="32" cy="32" r="13" fill="none" ${KS(2)} opacity=".5"/>`,
  paperclip: `<path d="M24 46V18a8 8 0 0 1 16 0v30a5 5 0 0 1-10 0V22" fill="none" stroke="#7C8089" stroke-width="3.4" stroke-linecap="round"/>`,
  foil: `<path d="M12 22l14-8 12 6 14-4-2 16 4 12-16 6-12-4-12 4 2-14z" fill="#D9DCE1" ${K}/><path d="M26 14l-2 16 14 8M38 20l-6 14" fill="none" ${KS(1.8)} opacity=".5"/>`,
  pencil: `<g transform="rotate(-40 32 32)"><rect x="10" y="26" width="34" height="12" fill="#F2C53D" ${K}/><path d="M44 26l12 6-12 6z" fill="#F6E7C8" ${K}/><path d="M53 30.5l3 1.5-3 1.5z" fill="${INK}"/><rect x="5" y="26" width="6" height="12" fill="#E8553A" ${K}/></g>`,
  bottle_cap: (() => { let p = ""; for (let i = 0; i < 24; i++) { const r = i % 2 ? 19 : 22, a = (i / 24) * Math.PI * 2; p += `${i ? "L" : "M"}${(32 + r * Math.cos(a)).toFixed(1)} ${(32 + r * Math.sin(a)).toFixed(1)}`; } return `<path d="${p}Z" fill="#9CC5B0" ${K}/><circle cx="32" cy="32" r="12" fill="none" ${KS(2)} opacity=".5"/>`; })(),
  thing: `<rect x="12" y="16" width="40" height="36" rx="4" fill="#F6E7C8" ${K}/><path d="M12 26h40" ${K}/><path d="M28 36q0-5 4-5t4 4q0 3-4 4v2" fill="none" ${KS(2.4)}/><circle cx="32" cy="45" r="1.4" fill="${INK}"/>`,
  danger: `<circle cx="32" cy="32" r="22" fill="#FDE8E4" stroke="#BA1A1A" stroke-width="4"/><path d="M17 47L47 17" stroke="#BA1A1A" stroke-width="4" stroke-linecap="round"/>`
};

export function iconBody(id) { return ICONS[id] || ICONS.thing; }
export function icon(id, cls = "ic") {
  return `<svg class="${cls}" viewBox="0 0 64 64" aria-hidden="true">${iconBody(id)}</svg>`;
}
// place a 64-box icon centred at (cx, cy) with size and rotation, inside a scene
function put(id, cx, cy, size = 64, rot = 0, inner = "") {
  const s = size / 64;
  return `<g transform="translate(${cx} ${cy}) rotate(${rot}) scale(${s}) translate(-32 -32)">${inner ? `<g class="${inner}">` : ""}${iconBody(id)}${inner ? "</g>" : ""}</g>`;
}

/* ---------------------------------------------------------------- containers */

const G = {
  glass: { back: "M110 68L121 178Q122 183 127 183H173Q178 183 179 178L190 68Z", line: "M110 68L121 178Q122 183 127 183H173Q178 183 179 178L190 68", clip: "M111 70L122 181H178L189 70Z", top: 74, bot: 181, x0: 104, x1: 196, fill: "#EEF6FB", shine: "M127 92L132 162" },
  bottle: { back: "M140 34V58C140 64 116 68 116 90V177Q116 183 122 183H178Q184 183 184 177V90C184 68 160 64 160 58V34Z", line: "M140 34V58C140 64 116 68 116 90V177Q116 183 122 183H178Q184 183 184 177V90C184 68 160 64 160 58V34", clip: "M141 34V59C141 65 117 69 117 91V181H183V91C183 69 159 65 159 59V34Z", top: 62, bot: 181, x0: 112, x1: 188, fill: "#EEF6FB", shine: "M126 100L126 160", lip: `<rect x="136" y="30" width="28" height="7" rx="2" fill="#EEF6FB" ${K}/>` },
  bowl: { back: "M76 112Q80 183 150 183Q220 183 224 112Z", line: "M76 112Q80 183 150 183Q220 183 224 112", clip: "M78 113Q82 181 150 181Q218 181 222 113Z", top: 116, bot: 181, x0: 70, x1: 230, fill: "#F6E7C8", rim: `<path d="M70 112H230" ${K}/>` },
  jar: { back: "M114 66V176Q114 183 121 183H179Q186 183 186 176V66Z", line: "M114 66V176Q114 183 121 183H179Q186 183 186 176V66", clip: "M116 66V181H184V66Z", top: 70, bot: 181, x0: 110, x1: 190, fill: "#EEF6FB", shine: "M126 84V164", lip: `<rect x="110" y="58" width="80" height="9" rx="3" fill="#EEF6FB" ${K}/>` }
};
const lvY = (g, lv) => g.bot - lv * (g.bot - g.top);

// A container with liquid. Options: l (liquid), lv (0..1), from (previous liquid colour),
// rise (start level for a pour), inner (drawn inside, under the liquid), over (drawn over the glass), lid
function vessel(c, o = {}) {
  if (c === "plate") return plate(o);
  const g = G[c] || G.glass;
  const id = nid("cl");
  const lv = o.lv ?? 0;
  const y = lvY(g, lv);
  let liquid = "";
  if (o.l && lv > 0) {
    const h = g.bot - y + 4, w = g.x1 - g.x0;
    if (o.l === "oilwater") {
      const yw = lvY(g, lv * 0.55);
      liquid = `<rect x="${g.x0}" y="${yw}" width="${w}" height="${g.bot - yw + 4}" fill="${LIQ.yellow}" opacity=".85"/>
        <g class="${o.rise != null ? "a-rise" : ""}" style="--s0:0;transform-origin:150px ${yw}px"><rect x="${g.x0}" y="${y}" width="${w}" height="${yw - y}" fill="${LIQ.oil}" opacity=".9"/><path d="M${g.x0} ${y}H${g.x1}" ${KS(2)}/></g>
        <path d="M${g.x0} ${yw}H${g.x1}" stroke="${INK}" stroke-width="1.6" stroke-dasharray="4 4"/>`;
    } else {
      const base = o.from && o.from !== o.l
        ? `<rect x="${g.x0}" y="${y}" width="${w}" height="${h}" fill="${liq(o.from)}" opacity=".85"/><rect class="${o.slow ? "a-fadeslow" : "a-fadein"}" x="${g.x0}" y="${y}" width="${w}" height="${h}" fill="${liq(o.l)}" opacity=".88"/>`
        : `<rect x="${g.x0}" y="${y}" width="${w}" height="${h}" fill="${liq(o.l)}" opacity=".85"/>`;
      const s0 = o.rise != null && lv > 0 ? Math.max(0, o.rise / lv) : null;
      liquid = `<g class="${s0 != null ? (o.riseCls || "a-rise") : ""}" style="--s0:${s0 ?? 1};transform-origin:150px ${g.bot}px">${base}<path d="M${g.x0} ${y}H${g.x1}" ${KS(2)}/>${o.l === "cloudy" ? droplets(g, y) : ""}${o.l === "fizzy" ? bubbles(g.x0 + 20, g.x1 - 20, g.bot - 6, y + 6, 9, 3) : ""}</g>`;
    }
  }
  return `<g class="vessel">
    <path d="${g.back}" fill="${g.fill}" opacity=".6"/>
    <clipPath id="${id}"><path d="${g.clip}"/></clipPath>
    ${o.inner || ""}
    <g clip-path="url(#${id})">${liquid}</g>
    ${g.shine && lv < 0.98 ? `<path d="${g.shine}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>` : ""}
    <path d="${g.line}" fill="none" ${KS(3)}/>${g.rim || ""}${g.lip || ""}
    ${o.lid ? `<rect x="106" y="44" width="88" height="15" rx="4" fill="#E8553A" ${KS(3)}/>` : ""}
    ${o.over || ""}
  </g>`;
}
function plate(o = {}) {
  return `<g class="vessel"><ellipse cx="150" cy="172" rx="100" ry="15" fill="#FFFDF8" ${KS(3)}/>
    ${o.l ? `<ellipse cx="150" cy="170" rx="76" ry="9" fill="${liq(o.l)}" opacity=".85"/>` : ""}
    <ellipse cx="150" cy="170" rx="76" ry="9" fill="none" ${KS(2)} opacity=".45"/>${o.inner || ""}</g>`;
}
function droplets(g, y) {
  const r = rng(7); let s = "";
  for (let i = 0; i < 14; i++) s += `<circle cx="${(g.x0 + 12 + r() * (g.x1 - g.x0 - 24)).toFixed(0)}" cy="${(y + 8 + r() * (g.bot - y - 14)).toFixed(0)}" r="${(2 + r() * 3).toFixed(1)}" fill="#FFF6D6" opacity=".9"/>`;
  return s;
}
function bubbles(x0, x1, yb, yt, n, seed = 1) {
  const r = rng(seed); let s = "";
  for (let i = 0; i < n; i++) {
    const x = (x0 + r() * (x1 - x0)).toFixed(0), rad = (2 + r() * 3).toFixed(1), d = (yt - yb).toFixed(0);
    s += `<circle class="a-bub" cx="${x}" cy="${yb}" r="${rad}" fill="#fff" ${KS(1.4)} style="--d:${d}px;animation-delay:${(r() * 2.4).toFixed(2)}s"/>`;
  }
  return s;
}
function table() {
  return `<rect x="0" y="184" width="300" height="16" fill="#EADFCB"/><path d="M4 184H296" ${KS(3)}/>`;
}
const GRAIN = { salt: "#FFFFFF", sugar: "#FFFFFF", baking_soda: "#FFFFFF", black_pepper: "#2B2B2B", turmeric: "#E0A419" };
function surfaceOf(c, lv) { if (c === "plate") return 166; if (c === "balloon") return 104; if (c === "none") return 182; const g = G[c] || G.glass; return lv > 0 ? lvY(g, lv) : g.bot - 4; }
function finger(x, tipY, down = true, soap = false) {
  // a finger pointing down (from the top) or up (from the bottom)
  const p = down
    ? `M${x - 17} -10V${tipY - 18}Q${x - 17} ${tipY} ${x} ${tipY}Q${x + 17} ${tipY} ${x + 17} ${tipY - 18}V-10`
    : `M${x - 17} 210V${tipY + 18}Q${x - 17} ${tipY} ${x} ${tipY}Q${x + 17} ${tipY} ${x + 17} ${tipY + 18}V210`;
  const nail = down ? `<path d="M${x - 8} ${tipY - 12}q8 6 16 0" fill="none" ${KS(2)} opacity=".5"/>` : `<path d="M${x - 8} ${tipY + 12}q8-6 16 0" fill="none" ${KS(2)} opacity=".5"/>`;
  const drop = soap ? `<ellipse cx="${x}" cy="${down ? tipY + 2 : tipY - 4}" rx="6" ry="4.5" fill="#7FC8A9" ${KS(1.8)}/>` : "";
  return `<path d="${p}" fill="#F1C9A5" ${KS(3)}/>${nail}${drop}`;
}
function balloonShape(cx, cy, rx, ry, knotY) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#E8553A" ${KS(3)}/><ellipse cx="${cx - rx * 0.4}" cy="${cy - ry * 0.4}" rx="${rx * 0.12}" ry="${ry * 0.2}" fill="#fff" opacity=".55" transform="rotate(20 ${cx - rx * 0.4} ${cy - ry * 0.4})"/>${knotY ? `<path d="M${cx - 5} ${knotY}h10l-5-6z" fill="#E8553A" ${KS(2.4)}/>` : ""}`;
}
const at = (x, s, inner) => `<g transform="translate(${x} 183) scale(${s}) translate(-150 -183)">${inner}</g>`;
const scaled = (s, cx, by, inner) => `<g transform="translate(${cx} ${by}) scale(${s}) translate(${-cx} ${-by})">${inner}</g>`;

/* ---------------------------------------------------------------- scenes */

const SCENES = {
  pour(sp) {
    const c = sp.c || "glass";
    const [l0, l1] = Array.isArray(sp.lv) ? sp.lv : [0, sp.lv ?? 0.6];
    const ty = c === "plate" ? 166 : surfaceOf(c, l1);
    const col = sp.l === "oilwater" ? LIQ.oil : liq(sp.l);
    return vessel(c, { l: sp.l, lv: c === "plate" ? 1 : l1, rise: l0 })
      + `<path class="a-stream" d="M207 66Q190 84 ${c === "plate" ? 160 : 168} ${ty}" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round"/>`
      + `<g class="a-wobble" style="transform-origin:232px 44px">${put(sp.it || "water", 232, 44, 66, -130)}</g>`;
  },
  add(sp) {
    const c = sp.c || "glass", lv = sp.lv ?? 0.6, it = sp.it || "salt";
    const shakerish = ["salt", "black_pepper", "turmeric"].includes(it);
    const sy = sp.end === "ice" ? lvY(G.glass, lv) - 18 : surfaceOf(c, lv);
    const col = GRAIN[it] || "#FFFFFF";
    let grains = "";
    for (let i = 0; i < 8; i++) {
      const x = 158 + (i % 4) * 6 + (i > 3 ? 3 : 0);
      grains += `<circle class="a-fall" cx="${x}" cy="74" r="${it === "black_pepper" ? 2 : 2.8}" fill="${col}" ${KS(1.2)} style="--d:${(sy - 76).toFixed(0)}px;animation-delay:${(i * 0.19).toFixed(2)}s"/>`;
    }
    let inner = "";
    if (sp.end === "ice") inner = icePiece(lvY(G.glass, lv), true);
    let base;
    if (c === "balloon") base = `<g><path d="M144 98h12v12h-12z" fill="#E8553A" ${KS(2.6)}/><path d="M150 108c-40 0-44 70 0 70s40-70 0-70z" fill="#E8553A" ${KS(3)}/><path d="M138 102c4-8 20-8 24 0" fill="none" ${KS(2.6)}/></g>`;
    else if (c === "plate") base = plate({ l: sp.l || "water", inner: pepperDots(false, "a-fadein") });
    else base = vessel(c, { l: sp.l, lv, from: sp.from, inner });
    const tool = shakerish
      ? `<g class="a-wobble" style="transform-origin:196px 40px">${put(it, 196, 40, 60, -150)}</g>`
      : `<g class="a-wobble" style="transform-origin:200px 56px"><g transform="translate(150 70) rotate(-28)"><path d="M10 -4L74 -40" ${KS(6)}/><ellipse cx="0" cy="0" rx="18" ry="10" fill="#D9DCE1" ${KS(3)}/><ellipse cx="2" cy="-3" rx="11" ry="5" fill="${col}" ${KS(1.5)}/></g></g>${put(it, 262, 150, 50)}`;
    return base + grains + tool;
  },
  drop(sp) {
    const c = sp.c || "glass", lv = sp.lv ?? 0.7, g = G[c] || G.glass, it = sp.it || "egg";
    const sy = lvY(g, lv);
    const size = it === "egg" ? 46 : it === "ice" ? 40 : 30;
    if (it === "raisins") {
      let rs = "";
      [[134, 0], [150, 0.35], [166, 0.7], [142, 1.05], [160, 1.4]].forEach(([x, dl], i) => {
        const y = g.bot - 8 - (i % 2) * 6;
        rs += `<g class="a-drop" style="--d:${-(y - 20)}px;animation-delay:${dl}s">${raisin(x, y)}</g>`;
      });
      return vessel(c, { l: sp.l, lv, inner: rs });
    }
    const endY = sp.end === "float" ? sy + (it === "ice" ? 2 : 6) : sp.end === "mid" ? (sy + g.bot) / 2 : g.bot - size / 2 + 2;
    const obj = it === "ice" ? icePiece(endY, false) : put(it, 150, endY, size);
    const cls = sp.end === "float" ? "a-dropfloat" : "a-drop";
    return vessel(c, { l: sp.l, lv, inner: `<g class="${cls}" style="--d:${-(endY - 18)}px">${obj}</g>` })
      + `<ellipse class="a-ripple" cx="150" cy="${sy}" rx="30" ry="5" fill="none" ${KS(2)} style="transform-origin:150px ${sy}px"/>`;
  },
  remove(sp) {
    const c = sp.c || "glass", lv = sp.lv ?? 0.7, g = G[c] || G.glass, it = sp.it || "egg";
    const from = g.bot - 22;
    return vessel(c, { l: sp.l, lv })
      + `<g class="a-drop" style="--d:${from - 36}px">${put(it, 150, 36, 44)}<path d="M150 10V-30" ${KS(3)}/></g>`
      + `<g class="a-drop" style="--d:${from - 36}px"><g transform="translate(150 58)"><ellipse rx="22" ry="8" fill="#D9DCE1" ${KS(2.6)}/><path d="M20 -3L80 -40" ${KS(5)}/></g></g>`;
  },
  stir(sp) {
    const c = sp.c || "glass", lv = sp.lv ?? 0.7, g = G[c] || G.glass;
    const sy = lvY(g, lv);
    const spoon = `<g class="a-stir" style="transform-origin:150px 30px"><path d="M150 26V${g.bot - 24}" ${KS(5)}/><ellipse cx="150" cy="${g.bot - 16}" rx="9" ry="12" fill="#D9DCE1" ${KS(2.6)}/></g>`;
    const swirl = `<ellipse class="a-dash" cx="150" cy="${(sy + g.bot) / 2}" rx="${c === "bowl" ? 50 : 26}" ry="6" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="10 8"/>`;
    const grains = sp.from ? `<g class="a-fadeout">${[136, 146, 156, 166].map((x) => `<circle cx="${x}" cy="${g.bot - 5}" r="3" fill="#fff" ${KS(1.2)}/>`).join("")}</g>` : "";
    return vessel(c, { l: sp.l, lv, from: sp.from, inner: grains, over: swirl }) + spoon;
  },
  wait(sp) {
    const c = sp.c || "glass", lv = sp.lv ?? 0.6;
    let inner = "";
    if (sp.it === "ice") inner = icePiece(lvY(G.glass, lv), true);
    let base;
    if (c === "jar" && sp.it === "beans") base = vessel("jar", { l: "water", lv: 0.1, inner: cottonIn() + beansIn("") });
    else base = vessel(c, { l: sp.l, lv, from: sp.from, slow: true, inner });
    const clock = sp.end === "days"
      ? `<g transform="translate(250 54)"><rect x="-26" y="-24" width="52" height="48" rx="5" fill="#FFFDF8" ${KS(2.6)}/><rect x="-26" y="-24" width="52" height="13" rx="5" fill="#E8553A" ${KS(2.6)}/><g class="a-blink">${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${-18 + (i % 3) * 13}" y="${-4 + Math.floor(i / 3) * 12}" width="9" height="8" rx="1.5" fill="${INK}" opacity=".25"/>`).join("")}</g></g>
         <g class="a-spin" style="transform-origin:58px 46px"><circle cx="58" cy="46" r="13" fill="#F2C53D" ${KS(2.6)}/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M${58 + 18 * Math.cos(a * Math.PI / 180)} ${46 + 18 * Math.sin(a * Math.PI / 180)}L${58 + 24 * Math.cos(a * Math.PI / 180)} ${46 + 24 * Math.sin(a * Math.PI / 180)}" ${KS(2.6)}/>`).join("")}</g>`
      : `<g transform="translate(250 54)"><circle r="26" fill="#FFFDF8" ${KS(3)}/>${[0, 90, 180, 270].map((a) => `<path d="M${20 * Math.cos(a * Math.PI / 180)} ${20 * Math.sin(a * Math.PI / 180)}L${24 * Math.cos(a * Math.PI / 180)} ${24 * Math.sin(a * Math.PI / 180)}" ${KS(2.4)}/>`).join("")}<path d="M0 0V-13" ${KS(3)}/><circle r="2.5" fill="${INK}"/></g>
         <g class="a-spin" style="transform-origin:250px 54px"><path d="M250 54H268" ${KS(3)}/></g>`;
    return base + clock;
  },
  look(sp) {
    const c = sp.c || "glass", lv = sp.lv ?? 0.6;
    let base;
    if (c === "bottle" && sp.it === "balloon") base = scaled(0.75, 150, 183, vessel("bottle", { l: sp.l, lv, inner: bubbles(130, 170, 178, lvY(G.bottle, lv) + 4, 6, 3) })) + balloonOnBottle(false);
    else base = vessel(c, { l: sp.l, lv });
    return base + `<g class="a-scan" style="--x:60px"><circle cx="150" cy="110" r="26" fill="#fff" fill-opacity=".25" ${KS(4)}/><path d="M169 129L190 150" ${KS(7)}/></g>`;
  },
  attach(sp) {
    const lv = sp.lv ?? 0.3;
    const floppy = `<g class="a-drop" style="--d:-70px"><path d="M142 64h16v-10h-16z" fill="#E8553A" ${KS(2.6)}/><path d="M156 58c18-6 40 4 46 22 5 16-10 26-24 18-10-6-14-22-22-30z" fill="#E8553A" ${KS(3)}/><circle cx="182" cy="86" r="2.4" fill="#fff"/><circle cx="190" cy="80" r="2.4" fill="#fff"/><circle cx="186" cy="92" r="2.4" fill="#fff"/></g>`;
    return scaled(0.75, 150, 183, vessel("bottle", { l: sp.l || "vinegar", lv })) + floppy;
  },
  inflate(sp) {
    const lv = sp.lv ?? 0.3, g = G.bottle;
    const foam = bubbles(124, 176, 178, lvY(g, lv) - 30, 12, 5);
    const foamTop = `<g class="a-rise" style="--s0:0;transform-origin:150px ${lvY(g, lv)}px"><path d="M117 ${lvY(g, lv)}q8-14 16 0t16 0 16 0 16 0 v-1z" fill="#fff" ${KS(2)}/></g>`;
    return scaled(0.75, 150, 183, vessel("bottle", { l: sp.l || "vinegar", lv, inner: foam, over: foamTop })) + balloonOnBottle(true);
  },
  grow() {
    return `<g class="a-inflate" style="transform-origin:150px 156px">${balloonShape(150, 96, 46, 56, 158)}</g><path d="M150 158c-6 8 6 14 0 26" fill="none" ${KS(2.4)}/>`;
  },
  shake(sp) {
    const lv = sp.lv ?? 0.75;
    const lines = `<g class="a-blink"><path d="M86 90q-10 20 0 40M70 80q-14 30 0 60M214 90q10 20 0 40M230 80q14 30 0 60" fill="none" ${KS(2.6)}/></g>`;
    const soap = sp.it ? put(sp.it, 56, 150, 46) : "";
    return `<g class="a-shake" style="transform-origin:150px 183px">${vessel(sp.c || "jar", { l: sp.l || "cloudy", lv, lid: true })}</g>` + lines + soap;
  },
  tear(sp) {
    const it = sp.it || "paper", c = sp.c || "none";
    const L = nid("tl"), R = nid("tr");
    const big = (cls, clip) => `<g clip-path="url(#${clip})"><g class="${cls}">${put(it, 150, 62, 84)}</g></g>`;
    const r = rng(3);
    let bits = "";
    const col = it === "red_cabbage" ? "#7A4C9A" : "#FFFDF8";
    for (let i = 0; i < 9; i++) {
      const x = 105 + r() * 90, y = c === "bowl" ? 150 + r() * 22 : 176 + r() * 4;
      bits += `<path d="M${x.toFixed(0)} ${y.toFixed(0)}l7-3 5 5-6 4z" fill="${col}" ${KS(1.6)}/>`;
    }
    return (c === "bowl" ? vessel("bowl", {}) : "")
      + `<clipPath id="${L}"><rect x="0" y="0" width="150" height="200"/></clipPath><clipPath id="${R}"><rect x="150" y="0" width="150" height="200"/></clipPath>`
      + big("a-tearL", L) + big("a-tearR", R)
      + `<g class="a-fadein">${bits}</g>`;
  },
  fold() {
    return `<g class="a-rise" style="--s0:5;transform-origin:150px 110px"><rect x="40" y="102" width="220" height="16" rx="2" fill="#FFFDF8" ${KS(3)}/></g>
      <path d="M40 110H260" stroke="${INK}" stroke-width="1.4" stroke-dasharray="5 5" opacity=".5"/>`;
  },
  walk(sp) {
    const col = liq(sp.l || "yellow"), started = sp.end === "start", l = sp.l || "yellow";
    const left = at(85, 0.72, vessel("glass", { l, lv: started ? 0.8 : 0.5, rise: started ? null : 0.8, riseCls: "a-riselate" }));
    const right = at(215, 0.72, started ? vessel("glass", {}) : vessel("glass", { l, lv: 0.36, rise: 0, riseCls: "a-riselate" }));
    const arch = "M78 164L82 96Q150 48 218 96L222 172";
    return left + right
      + `<path d="${arch}" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
         <path d="${arch}" fill="none" stroke="#FFFDF8" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
         ${started ? "" : `<path class="a-walk" pathLength="100" d="${arch}" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`}`;
  },
  rub() {
    let knit = "";
    for (let y = 136; y < 184; y += 14) for (let x = 46; x < 254; x += 16) knit += `<path d="M${x} ${y}l8 8 8-8" fill="none" ${KS(2)} opacity=".45"/>`;
    return `<rect x="36" y="126" width="228" height="58" rx="10" fill="#9CC5B0" ${KS(3)}/>${knit}
      <g class="a-rub">${balloonShape(150, 78, 40, 46, 0)}</g>
      <g class="a-blink"><path d="M92 112l6-8 4 6 6-8M200 112l6-8 4 6 6-8" fill="none" stroke="#E8553A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  },
  pick() {
    const r = rng(11); let bits = "";
    for (let i = 0; i < 9; i++) {
      const x = 104 + i * 11 + r() * 4, y = 176 + r() * 3, d = -(y - 108 - r() * 14);
      bits += `<g class="a-jump" style="--d:${d.toFixed(0)}px;animation-delay:${(r() * 0.5).toFixed(2)}s"><path d="M${x.toFixed(0)} ${y.toFixed(0)}l7-2 2 6-7 2z" fill="#FFFDF8" ${KS(1.6)}/></g>`;
    }
    return balloonShape(150, 56, 44, 50, 0) + bits;
  },
  magnet() {
    const items = ["spoon", "coin", "paperclip", "foil", "pencil", "bottle_cap"];
    const sticks = new Set(["paperclip", "bottle_cap"]);
    let row = "";
    items.forEach((id, i) => {
      const x = 40 + i * 44;
      row += sticks.has(id) ? `<g class="a-jump" style="--d:-34px;animation-delay:${i * 0.15}s">${put(id, x, 164, 34)}</g>` : put(id, x, 164, 34);
    });
    return row + `<g class="a-scan" style="--x:100px">${put("magnet", 150, 92, 52, 180)}</g>`;
  },
  lineup() {
    return ["spoon", "coin", "paperclip", "foil", "pencil", "bottle_cap"].map((id, i) => `<g class="a-pop" style="animation-delay:${i * 0.25}s">${put(id, 40 + i * 44, 160, 38)}</g>`).join("");
  },
  sort() {
    const yes = ["paperclip", "bottle_cap"], no = ["coin", "foil", "pencil", "spoon"];
    return `<path d="M150 40V178" stroke="${INK}" stroke-width="2" stroke-dasharray="6 6" opacity=".5"/>
      ${put("magnet", 75, 52, 44)}<path d="M98 60l6 6 12-14" fill="none" stroke="#2E7D57" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      ${put("magnet", 210, 52, 44)}<path d="M232 50l14 14M246 50l-14 14" stroke="#BA1A1A" stroke-width="5" stroke-linecap="round"/>
      ${yes.map((id, i) => `<g class="a-pop" style="animation-delay:${i * 0.3}s">${put(id, 52 + i * 46, 150, 38)}</g>`).join("")}
      ${no.map((id, i) => `<g class="a-pop" style="animation-delay:${0.6 + i * 0.3}s">${put(id, 172 + (i % 2) * 46, 124 + Math.floor(i / 2) * 44, 34)}</g>`).join("")}`;
  },
  sun(sp) {
    const lv = sp.lv ?? 0.9;
    const rain = ["#E74C3C", "#F39C12", "#F1C40F", "#27AE60", "#2E86DE", "#8E44AD"];
    const bands = rain.map((col, i) => `<path d="M176 ${150 + i * 2}L${214 + i * 12} 191L${226 + i * 12} 191L178 ${152 + i * 2}Z" fill="${col}" opacity=".45"/>`).join("");
    const paper = `<path d="M204 187H292L286 198H198Z" fill="#FFFDF8" ${KS(2.4)}/>`;
    const spec = rain.map((col, i) => `<path d="M${214 + i * 11} 188L${224 + i * 11} 188L${220 + i * 11} 197L${210 + i * 11} 197Z" fill="${col}"/>`).join("");
    return `<g class="a-spin" style="transform-origin:44px 40px"><circle cx="44" cy="40" r="17" fill="#F2C53D" ${KS(2.6)}/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M${44 + 23 * Math.cos(a * Math.PI / 180)} ${40 + 23 * Math.sin(a * Math.PI / 180)}L${44 + 30 * Math.cos(a * Math.PI / 180)} ${40 + 30 * Math.sin(a * Math.PI / 180)}" ${KS(2.6)}/>`).join("")}</g>
      <path d="M58 54L122 96L118 128L52 62Z" fill="#F2C53D" opacity=".28"/>
      ${scaled(0.8, 150, 183, vessel("glass", { l: sp.l || "water", lv }))}
      ${paper}<g class="a-fadein">${bands}${spec}</g>`;
  },
  cover(sp) {
    return vessel("glass", { l: sp.l || "water", lv: 1 }) + `<g class="a-drop" style="--d:-44px"><rect x="98" y="60" width="104" height="8" rx="2" fill="#FFFDF8" ${KS(2.6)}/></g>`;
  },
  flip(sp) {
    return `<g transform="rotate(180 150 120)"><g class="a-unflip" style="transform-origin:150px 120px">${vessel("glass", { l: sp.l || "water", lv: 1 })}<rect x="98" y="60" width="104" height="8" rx="2" fill="#FFFDF8" ${KS(2.6)}/></g></g>`;
  },
  hold(sp) {
    const arrows = [118, 150, 182].map((x, i) => `<g class="a-pulse" style="animation-delay:${i * 0.2}s"><path d="M${x} 196V178M${x - 7} 185l7-7 7 7" fill="none" stroke="#2E86DE" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></g>`).join("");
    return `<g transform="rotate(180 150 120)">${vessel("glass", { l: sp.l || "water", lv: 1 })}<rect x="98" y="60" width="104" height="8" rx="2" fill="#FFFDF8" ${KS(2.6)}/></g>` + arrows;
  },
  lay(sp) {
    const lv = sp.lv ?? 0.7, y = lvY(G.glass, lv);
    return vessel("glass", { l: sp.l || "water", lv, inner: icePiece(y, false) })
      + `<path class="a-walk" pathLength="100" d="M270 20Q230 30 200 ${y - 30}Q180 ${y - 16} 132 ${y - 14}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
  },
  lift(sp) {
    const lv = sp.lv ?? 0.7, y = lvY(G.glass, lv), top = 48;
    return vessel("glass", { l: sp.l || "water", lv })
      + `<g class="a-drop" style="--d:${y - top}px">${icePiece(top, true)}<path d="M150 ${top - 16}V-10" fill="none" stroke="${INK}" stroke-width="2.6"/></g>
         ${[140, 160].map((x, i) => `<circle class="a-fall" cx="${x}" cy="${top + 20}" r="3" fill="${LIQ.water}" ${KS(1.2)} style="--d:${y - top - 20}px;animation-delay:${i * 0.6}s"/>`).join("")}`;
  },
  place(sp) {
    const it = sp.it || "thing";
    if (sp.end === "floor") return `<g class="a-drop" style="--d:-110px"><path d="M100 186H230L222 198H92Z" fill="#FFFDF8" ${KS(2.6)}/></g>`;
    if (sp.end === "sun") return `<g transform="translate(46 44)"><circle r="17" fill="#F2C53D" ${KS(2.6)}/></g><g class="a-slidein" style="--x:-90px">${vessel(sp.c || "glass", { l: sp.l || "water", lv: sp.lv ?? 0.9 })}</g>`;
    if ((sp.c || "jar") === "jar") {
      if (it === "cotton") return vessel("jar", { inner: `<g class="a-drop" style="--d:-120px">${cottonIn()}</g>` });
      if (it === "beans") return vessel("jar", { l: "water", lv: 0.1, inner: cottonIn() + beansIn("a-pop") });
    }
    return vessel(sp.c || "glass", { l: sp.l, lv: sp.lv ?? 0, inner: `<g class="a-drop" style="--d:-110px">${put(it, 150, 160, 40)}</g>` });
  },
  sprout() {
    const shoot = `<g class="a-grow-up"><path d="M130 136C128 110 136 70 150 34" fill="none" stroke="#3E8E5E" stroke-width="5" stroke-linecap="round"/></g>
      <g class="a-pop" style="animation-delay:2.2s"><path d="M150 36c-18-14-36-4-36-4s14 16 36 4z" fill="#7FB77E" ${KS(2.4)}/><path d="M150 36c14-18 34-12 34-12s-10 20-34 12z" fill="#7FB77E" ${KS(2.4)}/></g>`;
    const root = `<g class="a-grow-down"><path d="M128 148c-4 10 2 18-2 30M128 158c-8 4-10 10-12 16" fill="none" stroke="#F4EBDD" stroke-width="4" stroke-linecap="round"/><path d="M128 148c-4 10 2 18-2 30" fill="none" ${KS(1.4)} opacity=".6"/></g>`;
    return vessel("jar", { l: "water", lv: 0.1, inner: cottonIn() + root + bean(128, 142) }) + shoot;
  },
  squeeze(sp) {
    const lv = sp.lv ?? 0.5, sy = surfaceOf(sp.c || "glass", lv);
    const lemon = `<g class="a-squeeze"><path d="M140 40a30 30 0 0 1 60 0z" fill="#F5D547" ${KS(3)}/><path d="M146 40a24 24 0 0 1 48 0z" fill="#FBE98A" ${KS(1.6)}/><path d="M170 40V18M170 40l-16-14M170 40l16-14" ${KS(1.6)} opacity=".6"/></g>`;
    const drops = [0, 1, 2].map((i) => `<path class="a-fall" d="M${164 + i * 6} 46q3 5 0 8q-3-3 0-8z" fill="#FBE98A" ${KS(1.2)} style="--d:${sy - 50}px;animation-delay:${i * 0.4}s"/>`).join("");
    return vessel(sp.c || "glass", { l: sp.l, lv, from: sp.from }) + `<g transform="rotate(180 170 34)">${lemon}</g>` + drops;
  },
  drip(sp) {
    const it = sp.it || "dish_soap", c = sp.c || "none";
    const target = c === "none" ? 132 : surfaceOf(c, sp.lv ?? 0.6);
    const base = c === "none" ? finger(150, 132, false, false) + `<g class="a-fadein">${`<ellipse cx="150" cy="128" rx="7" ry="5" fill="#7FC8A9" ${KS(1.8)}/>`}</g>` : vessel(c, { l: sp.l, lv: sp.lv ?? 0.6 });
    return base + put(it, 150, 40, 58, 180) + `<path class="a-fall" d="M150 76q4 7 0 10q-4-3 0-10z" fill="#7FC8A9" ${KS(1.4)} style="--d:${target - 86}px"/>`;
  },
  touch(sp) {
    const scatter = sp.end === "scatter";
    return plate({ l: sp.l || "water", inner: pepperDots(scatter) })
      + `<g class="a-touch">${finger(150, 166, true, scatter)}</g>`
      + `<ellipse class="a-ripple" cx="150" cy="170" rx="40" ry="6" fill="none" ${KS(2)} style="transform-origin:150px 170px"/>`;
  },
  compare(sp) {
    const ls = sp.ls || ["pink", "purple", "green"];
    const ic = sp.ic || [];
    return ls.map((l, i) => {
      const x = 62 + i * 88;
      return `<g class="a-pop" style="animation-delay:${i * 0.35}s">${at(x, 0.62, vessel("glass", { l, lv: 0.6 }))}${ic[i] ? put(ic[i], x, 52, 40) : ""}</g>`;
    }).join("");
  },
  dance(sp) {
    const lv = sp.lv ?? 0.75, g = G.glass, top = lvY(g, lv) + 10;
    const rs = [[132, 2.6, 0], [146, 3.2, 0.7], [160, 2.8, 1.3], [170, 3.6, 0.3], [140, 3.0, 1.9]].map(([x, dur, dl], i) => {
      const y = g.bot - 8 - (i % 2) * 5;
      return `<g class="a-dance" style="--d:${-(y - top)}px;animation-duration:${dur}s;animation-delay:${dl}s">${raisin(x, y)}<circle cx="${x + 6}" cy="${y - 6}" r="2.5" fill="#fff" ${KS(1.2)}/></g>`;
    }).join("");
    return vessel("glass", { l: sp.l || "fizzy", lv, inner: rs });
  },
  empty(sp) {
    const lv = sp.lv ?? 0.3;
    const sink = `<path d="M212 140H292V176Q292 184 284 184H220Q212 184 212 176Z" fill="#D9DCE1" ${KS(3)}/><ellipse cx="252" cy="176" rx="8" ry="3" fill="${INK}"/>`;
    return sink + `<g class="a-tipout" style="transform-origin:150px 183px">${scaled(0.7, 150, 183, vessel("bottle", { l: sp.l || "vinegar", lv }))}</g>`;
  }
};

function raisin(x, y) {
  return `<path d="M${x - 7} ${y}c0-5 4-7 7-6s5 4 3 8-5 5-7 4-3-3-3-6z" fill="#6B3F2A" ${KS(2)}/>`;
}
function icePiece(y, withString) {
  return `<g><path d="M134 ${y - 12}l14-6 18 5-14 7z" fill="#EAF6FD" ${KS(2.4)}/><path d="M134 ${y - 12}v16l18 6V${y - 6}z" fill="#CFE9F8" ${KS(2.4)}/><path d="M152 ${y - 6}l14-7v16l-14 7z" fill="#B8DDF2" ${KS(2.4)}/>${withString ? `<path d="M128 ${y - 12}Q150 ${y - 16} 172 ${y - 10}" fill="none" ${KS(2.4)}/>` : ""}</g>`;
}
function cottonIn() {
  return `<path d="M118 180c-6-10 0-22 8-20-2-12 14-16 18-8 4-10 22-10 24 2 10-2 16 12 8 18 8 8 0 18-8 16z" fill="#FFFDF8" ${KS(2.4)}/><path d="M118 140c-4-10 4-18 10-14 2-10 18-10 20-2 6-8 22-4 20 6 10 2 10 16 0 18H118z" fill="#FFFDF8" ${KS(2.4)}/>`;
}
function bean(x, y) { return `<path d="M${x - 10} ${y}c0-7 6-10 11-9 4 1 4 5 7 6s3 7-2 10c-7 5-16 1-16-7z" fill="#E6C79B" ${KS(2.2)}/>`; }
function beansIn(cls) { return [[126, 118], [126, 142], [126, 166]].map(([x, y], i) => `<g class="${cls}" style="animation-delay:${i * 0.35}s">${bean(x, y)}</g>`).join(""); }
function pepperDots(scatter, cls = "") {
  const r = rng(21); let s = "";
  for (let i = 0; i < 34; i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r());
    const x0 = 150 + Math.cos(a) * 64 * d, y0 = 170 + Math.sin(a) * 7 * d;
    const x1 = 150 + Math.cos(a) * 72, y1 = 170 + Math.sin(a) * 8.5;
    s += scatter
      ? `<circle class="a-scatter" cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="1.8" fill="#2B2B2B" style="--dx:${(x0 - x1).toFixed(1)}px;--dy:${(y0 - y1).toFixed(1)}px"/>`
      : `<circle cx="${x0.toFixed(1)}" cy="${y0.toFixed(1)}" r="1.8" fill="#2B2B2B"/>`;
  }
  return cls ? `<g class="${cls}">${s}</g>` : s;
}
function balloonOnBottle(animated) {
  // bottle drawn at 0.75 scale: neck top is at y≈71
  const b = `<path d="M143 62h14v12h-14z" fill="#E8553A" ${KS(2.4)}/>${balloonShape(150, 34, 32, 30, 0)}`;
  return animated ? `<g class="a-inflate" style="transform-origin:150px 72px">${b}</g>` : b;
}

export const SCENE_ACTIONS = Object.keys(SCENES);
export const CONTAINERS = ["glass", "bottle", "bowl", "plate", "jar", "balloon", "none"];
export const LIQUIDS = Object.keys(LIQ);

export function scene(sp = {}, { still = false, label = "" } = {}) {
  const fn = SCENES[sp.a] || SCENES.look;
  let body;
  try { body = fn(sp); } catch (e) { body = SCENES.look({ c: "glass", l: "water", lv: 0.6 }); }
  return `<svg class="sc${still ? " still" : ""}" viewBox="0 0 300 200" role="img" aria-label="${label.replace(/"/g, "&quot;")}">${table()}${body}</svg>`;
}

export function logoMark(cls = "logo-mark") {
  return `<svg class="${cls}" viewBox="0 0 40 40" aria-hidden="true"><path d="M15 5h10M17 5v10L7 31a3 3 0 0 0 2.6 4.5h20.8A3 3 0 0 0 33 31L23 15V5" fill="#FFFDF8" ${KS(2.6)}/><path d="M11.5 25h17l4 6.3a2.4 2.4 0 0 1-2 3.7H9.5a2.4 2.4 0 0 1-2-3.7z" fill="#E8553A"/><path d="M17 5v10L7 31a3 3 0 0 0 2.6 4.5h20.8A3 3 0 0 0 33 31L23 15V5" fill="none" ${KS(2.6)}/><circle cx="18" cy="29" r="2" fill="#FFFDF8"/><circle cx="24" cy="31" r="1.4" fill="#FFFDF8"/></svg>`;
}

// Kew the partridge (Kurdistan's national bird), simple hand-drawn version
// Zana the partridge (kew). Parts are grouped so app.js can animate them:
// .z-head (bobs), .z-eye (blinks), .z-body (breathes), .z-wing (flaps).
export function kew(cls = "kew") {
  const S = (w) => `stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
  return `<svg class="${cls} zana" viewBox="0 0 120 124" aria-hidden="true">
    <g class="z-legs"><path d="M50 100l-3 14M47 114h-6M47 114l4 3M64 101l1 14M65 115h-6M65 115l5 3" fill="none" stroke="#C8402A" stroke-width="3" stroke-linecap="round"/></g>
    <g class="z-body">
      <path d="M26 72l-16-9 3 17z" fill="#A99577" ${S(2.6)}/>
      <path d="M22 78c0-21 17-35 39-35 11 0 19 3 25 9 7 6 11 14 11 24 0 18-17 29-39 29-21 0-36-9-36-27z" fill="#CDB99A" ${S(3)}/>
      <path d="M46 92l7-9M57 95l7-9M68 94l7-9" fill="none" stroke="#7A3E22" stroke-width="3.2" stroke-linecap="round"/>
      <g class="z-wing"><path d="M34 72c9-11 27-13 37-4-5 13-23 17-37 4z" fill="#B7A382" ${S(2.6)}/><path d="M44 72c6 2 12 2 18 0" fill="none" ${S(2)}/></g>
    </g>
    <g class="z-head">
      <path d="M68 40c0-12 8-21 19-21s18 9 18 20c0 10-7 17-17 17-11 0-20-6-20-16z" fill="#C9C5BC" ${S(3)}/>
      <path d="M74 46c5 7 15 9 23 3-2-5-6-7-10-7z" fill="#FFFDF8"/>
      <path d="M71 41c5 12 20 15 30 5" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <path d="M80 30l20 2" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>
      <g class="z-eye"><circle cx="90" cy="31" r="6" fill="#FFFDF8" stroke="#C8402A" stroke-width="2.6"/><circle cx="91" cy="31" r="2.7" fill="${INK}"/><circle cx="92" cy="30" r=".9" fill="#fff"/></g>
      <path d="M103 33l11 4-11 5z" fill="#E8553A" ${S(2.4)}/>
      <path d="M83 19c1-5 5-8 10-7" fill="none" ${S(2.4)}/>
    </g>
  </svg>`;
}
