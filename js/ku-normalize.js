// Cleans up common machine-translation slips in Sorani text:
// Arabic letter forms, a missing hamza at the start of a word, stray Hebrew letters.
const HEB = { "נ": "ن", "י": "ی", "ק": "ق", "כ": "ک", "ל": "ل", "ו": "و", "ר": "ر", "ס": "س", "מ": "م", "ת": "ت", "ב": "ب", "ד": "د", "ה": "ه", "א": "ا", "ש": "ش", "פ": "پ", "ג": "گ", "ז": "ز", "ח": "ح", "ט": "ت", "ע": "ع", "צ": "س" };
const VOWEL_AFTER_HAMZA = "اەێۆوییٰ";
export function normalizeKu(s) {
  if (typeof s !== "string") return s;
  return s
    .replace(/[\u05D0-\u05EA]/g, (c) => HEB[c] || "")
    .replace(/(^|[\s(«"'،:؛\-–/])[أإآ]/g, "$1ئا").replace(/[أإآ]/g, "ا")
    .replace(/ك/g, "ک").replace(/[يى]/g, "ی").replace(/ة/g, "ە")
    .replace(/(^|[\s(«"'،:؛\-–/])ا(?=[\u0600-\u06FF])/g, "$1ئا")
    .replace(/(^|[\s(«"'،:؛\-–/])ئ(?=[\u0600-\u06FF])(?![اەێۆوی])/g, "$1ئە")
    .replace(/ّ/g, "");
}
