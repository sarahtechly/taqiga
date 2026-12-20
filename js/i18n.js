// Language handling. English text lives in the code; Sorani lives in
// js/locale-ckb.js (machine-translated by scripts/translate.mjs) plus
// js/locale-ckb-fixes.js (hand corrections, which always win).
import { UI } from "./strings.js";

const KU_DIGITS = "٠١٢٣٤٥٦٧٨٩";
let lang = localStorage.getItem("taqiga_lang") || "ckb";
let CK = {};
let loaded = false;

export const getLang = () => lang;
export const isKu = () => lang === "ckb";

export async function ensureLang() {
  if (lang === "ckb" && !loaded) {
    try {
      const [base, fixes] = await Promise.all([
        import("./locale-ckb.js").catch(() => ({ CKB: {} })),
        import("./locale-ckb-fixes.js").catch(() => ({ FIXES: {} }))
      ]);
      CK = Object.assign({}, base.CKB, fixes.FIXES, CK);
    } catch { /* fall back to English */ }
    loaded = true;
  }
  const html = document.documentElement;
  html.lang = isKu() ? "ckb" : "en";
  html.dir = isKu() ? "rtl" : "ltr";
}

export async function setLang(l) {
  lang = l === "en" ? "en" : "ckb";
  localStorage.setItem("taqiga_lang", lang);
  await ensureLang();
}

export function addTranslations(map) { Object.assign(CK, map || {}); }

export function num(n) {
  const s = String(n);
  return isKu() ? s.replace(/\d/g, (d) => KU_DIGITS[d]) : s;
}

function fill(s, vars) {
  if (!vars) return s;
  return s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] == null ? "" : typeof vars[k] === "number" ? num(vars[k]) : vars[k]));
}

// interface text
export function t(key, vars) {
  const s = (isKu() && CK[`ui.${key}`]) || UI[key] || key;
  return fill(s, vars);
}
// content text: key from content-keys.js, English fallback
export function tr(key, en, vars) {
  const s = (isKu() && CK[key]) || en || "";
  return fill(s, vars);
}
export function list(arr) { return arr.join(isKu() ? "، " : ", "); }
