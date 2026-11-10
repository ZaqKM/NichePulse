import { TONE_BAR, TONE_TEXT } from "@/lib/grading";

export function scoreTone(score) {
  const value = Number(score) || 0;
  if (value >= 75) return "pass";
  if (value >= 50) return "warn";
  return "fail";
}

export function verdictTone(verdict) {
  if (verdict === "Strong") return "pass";
  if (verdict === "Solid") return "warn";
  return "fail";
}

export const SCORE_HEX = {
  pass: "#34d399",
  warn: "#fbbf24",
  fail: "#fb7185",
};

export function scoreBarClass(score) {
  return TONE_BAR[scoreTone(score)];
}

export function scoreTextClass(score) {
  return TONE_TEXT[scoreTone(score)];
}

export const THUMB_RULES = [
  {
    key: "golden",
    label: "Golden rule",
    weight: "40%",
    detail: "Could a stranger guess the title from the image alone?",
  },
  {
    key: "text",
    label: "Text",
    weight: "15%",
    detail: "0–3 words, and only context the title can't give.",
  },
  {
    key: "subjects",
    label: "Subjects",
    weight: "15%",
    detail: "1–2 max — a uniform crowd counts as one.",
  },
  {
    key: "scale",
    label: "Takes up space",
    weight: "15%",
    detail: "Big subjects, nothing cut off, readable on a dim phone.",
  },
  {
    key: "color",
    label: "Colour strategy",
    weight: "15%",
    detail: "2 colours for one subject, 3 in a wheel triangle for two.",
  },
];