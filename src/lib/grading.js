export const GRADE_STEPS = ["S+", "Amazing", "Great", "Maybe", "Fail"];

const GRADE_TONES = {
  "S+": "pass",
  Amazing: "pass",
  Great: "warn",
  Maybe: "warn",
  Fail: "fail",
};

export const TONE_CHIP = {
  pass: "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300",
  warn: "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300",
  fail: "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300",
  neutral: "border-border bg-secondary text-foreground",
};

export const TONE_DOT = {
  pass: "bg-emerald-500",
  warn: "bg-amber-500",
  fail: "bg-rose-500",
  neutral: "bg-foreground/40",
};

export const TONE_TEXT = {
  pass: "text-emerald-700 dark:text-emerald-400",
  warn: "text-amber-700 dark:text-amber-400",
  fail: "text-rose-700 dark:text-rose-400",
  neutral: "text-muted-foreground",
};

export const TONE_BAR = {
  pass: "bg-emerald-500",
  warn: "bg-amber-500",
  fail: "bg-rose-500",
  neutral: "bg-foreground/70",
};

export function gradeTone(grade) {
  return GRADE_TONES[grade] || "neutral";
}

export const AGE_RULES = [
  { range: "< 1 week", grade: "S+" },
  { range: "~2 weeks", grade: "Amazing" },
  { range: "2 weeks – 2 months", grade: "Great" },
  { range: "2 – 3 months", grade: "Maybe" },
  { range: "over 3 months", grade: "Fail" },
];

export const CONSISTENCY_LIMIT = 0.3;