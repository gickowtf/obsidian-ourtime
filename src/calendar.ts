import type { Repeat } from "./model";
const pad = (n: number) => String(n).padStart(2, "0");
export const day = (d = new Date()) =>
  [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join("-");
export const stamp = (d = new Date()) =>
  day(d) + "T" + pad(d.getHours()) + ":" + pad(d.getMinutes());
export const date = (s: string) => new Date(s.length === 10 ? s + "T12:00" : s);
export function validDay(s: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && day(date(s)) === s;
}
export function shift(s: string, n: number) {
  const d = date(s);
  d.setDate(d.getDate() + n);
  return day(d);
}
// Calendar arithmetic keeps local dates stable at daylight saving boundaries.
export function next(s: string, r: Repeat) {
  // An evergreen idea has no scheduled next date.
  if (r.unit === "completion") return "";
  if (r.unit !== "month")
    return shift(s, r.every * (r.unit === "week" ? 7 : 1));
  const d = date(s),
    original = d.getDate();
  d.setMonth(d.getMonth() + r.every + 1, 0);
  d.setDate(Math.min(original, d.getDate()));
  return day(d);
}
export function range(s: string, period: string, start: number) {
  const d = date(s);
  if (period === "week") {
    const from = shift(s, -((d.getDay() - start + 7) % 7));
    return [from, shift(from, 6)];
  }
  if (period === "month") {
    d.setDate(1);
    return [day(d), shift(next(day(d), { unit: "month", every: 1 }), -1)];
  }
  return ["", ""];
}
export const readable = (s: string, lang: string) =>
  date(s).toLocaleString(lang === "de" ? "de-DE" : "en-GB", {
    dateStyle: "medium",
    ...(s.length > 10 ? { timeStyle: "short" as const } : {}),
  });
