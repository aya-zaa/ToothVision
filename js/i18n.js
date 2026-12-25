// ToothVision i18n — English / Français / العربية (RTL).
import { UI_TEXT, PAIR_TEXT } from "./translations.js";

let lang = "en";
try {
  lang = localStorage.getItem("toothvision-lang") || "en";
} catch {
  /* ignore */
}
if (!UI_TEXT[lang]) lang = "en";

export const getLang = () => lang;

export function t(key, vars = {}) {
  let text = UI_TEXT[lang]?.[key] ?? UI_TEXT.en[key] ?? key;
  for (const [name, value] of Object.entries(vars))
    text = text.replaceAll(`{${name}}`, value);
  return text;
}

export function setLang(next) {
  if (!UI_TEXT[next]) return;
  lang = next;
  try {
    localStorage.setItem("toothvision-lang", lang);
  } catch {
    /* ignore */
  }
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  applyStatic();
  for (const btn of document.querySelectorAll(".lang-btn")) {
    btn.classList.toggle("active", btn.dataset.lang === lang);
    btn.setAttribute("aria-pressed", String(btn.dataset.lang === lang));
  }
  window.dispatchEvent(new CustomEvent("tv-lang", { detail: lang }));
}

export function applyStatic() {
  for (const el of document.querySelectorAll("[data-i18n]"))
    el.textContent = t(el.dataset.i18n);
  for (const el of document.querySelectorAll("[data-i18n-placeholder]"))
    el.placeholder = t(el.dataset.i18nPlaceholder);
}

export function toothName(tooth) {
  if (lang === "en") return tooth.name;
  const text = PAIR_TEXT[lang]?.[tooth.pairKey];
  if (!text) return tooth.name;
  return tooth.side === "Right" ? text.nameRight : text.nameLeft;
}

// Localized anatomy fields for a tooth (falls back to English data).
export function pairText(tooth) {
  if (lang === "en") return tooth;
  const text = PAIR_TEXT[lang]?.[tooth.pairKey];
  return text ? { ...tooth, ...text } : tooth;
}

// Label for a mirrored pair, e.g. "Upper first molar (16/26)".
export function pairLabel(tooth) {
  if (lang === "en")
    return `${tooth.arch} ${tooth.type.toLowerCase()} (${tooth.pair.join("/")})`;
  const name = toothName({
    ...tooth,
    side: "Right",
    pairKey: tooth.pairKey || tooth.pair.join("-"),
  }).replace(/\s*\([^)]*\)\s*$/, "");
  const stem = name.split(" ").slice(0, -1).join(" ");
  return `${stem} (${tooth.pair.join("/")})`;
}

export const archWord = (arch) => t(arch === "Upper" ? "upper" : "lower");
export const sideWord = (side) => t(side === "Right" ? "right" : "left");
export const classWord = (cls) => t(`cls${cls}`);
// Adjective form used inside sentences ("an upper tooth" / "une dent supérieure").
export function archAdj(arch) {
  if (lang === "fr") return arch === "Upper" ? "supérieure" : "inférieure";
  if (lang === "ar") return arch === "Upper" ? "علوية" : "سفلية";
  return arch.toLowerCase();
}
