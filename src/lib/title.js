export const POINTS_PER_ELEMENT = 2.5;

export const TITLE_ELEMENTS = [
  {
    key: "shape",
    label: "Proven shape",
    points: POINTS_PER_ELEMENT,
    detail: "Number + adjective + topic + enforcement — a formula, not a label.",
    passField: "shape_pass",
    reasonField: "shape_reason",
  },
  {
    key: "enforcement",
    label: "Enforcement tag",
    points: POINTS_PER_ELEMENT,
    detail: "A trailing phrase with pull: \u201cyou won't believe\u201d, \u201cyou must see\u201d.",
    passField: "enforcement_pass",
    reasonField: "enforcement_reason",
  },
  {
    key: "second_person",
    label: "Second person",
    points: POINTS_PER_ELEMENT,
    detail: "Speaks to the viewer as \u201cyou\u201d or \u201cyour\u201d.",
    passField: "second_person_pass",
    reasonField: "second_person_reason",
  },
  {
    key: "specificity",
    label: "Clear topic",
    points: POINTS_PER_ELEMENT,
    detail: "Concrete and specific — never \u201cstuff\u201d or \u201cthis\u201d.",
    passField: "specificity_pass",
    reasonField: "specificity_reason",
  },
];

export function formatScore(score) {
  const value = Number(score) || 0;
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export function scoreTone(score) {
  const value = Number(score) || 0;
  if (value >= 7.5) return "pass";
  if (value >= 5) return "warn";
  return "fail";
}