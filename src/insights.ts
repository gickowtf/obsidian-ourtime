import { Moment, unique } from "./model";
import { Occurrence, ready } from "./activities";
import { range, date } from "./calendar";
export type Mode = "any" | "all" | "solo";
export function match(ids: string[], filter: string[], mode: Mode) {
  if (mode === "solo")
    return ids.length === 1 && (!filter.length || filter.includes(ids[0]));
  return (
    !filter.length ||
    (mode === "any"
      ? filter.some((p) => ids.includes(p))
      : filter.every((p) => ids.includes(p)))
  );
}
export function within(rows: Moment[], from = "", to = "") {
  return rows.filter(
    (e) => e.at.slice(0, 10) >= from && (!to || e.at.slice(0, 10) <= to),
  );
}
export function summary(data: Moment[]) {
  const rows = [
    ...new Map(data.filter((e) => !e.voided).map((e) => [e.id, e])).values(),
  ];
  const timed = rows.filter((e) => e.minutes != null);
  const people = new Map<string, number>(),
    cats = new Map<string, number>();
  for (const e of rows) {
    for (const p of unique(e.people)) people.set(p, (people.get(p) ?? 0) + 1);
    cats.set(e.category, (cats.get(e.category) ?? 0) + 1);
  }
  return {
    count: rows.length,
    people,
    cats,
    timed: timed.length,
    minutes: timed.length
      ? timed.reduce((n, e) => n + (e.minutes ?? 0), 0)
      : null,
  };
}
export function trend(rows: Moment[], period: string, start: number) {
  const counts = new Map<string, number>();
  for (const e of rows) {
    const key = range(e.at.slice(0, 10), period, start)[0];
    counts.set(key, 1 + (counts.get(key) ?? 0));
  }
  return [...counts].sort(([a], [b]) => a.localeCompare(b));
}
export function suggest(
  options: Occurrence[],
  history: Moment[],
  today: string,
  budget: number,
  weights: { age: number; gap: number },
  focus: string[] = [],
) {
  const age = (s: string) =>
    Math.min(
      90,
      Math.max(
        0,
        Math.round((+date(today) - +date(s.slice(0, 10))) / 86400000),
      ),
    );
  const score = (o: Occurrence) => {
    const gaps = o.pending.map((p) =>
      history.find(
        (e) => e.people.includes(p) && focus.every((f) => e.people.includes(f)),
      ),
    );
    const gap = gaps.length
      ? Math.max(...gaps.map((e) => (e ? age(e.at) : 90)))
      : 0;
    return (
      weights.age * age(o.plan.created) +
      weights.gap * gap +
      (o.due && o.due <= today ? 30 : 0) +
      (budget && o.plan.minutes ? 5 : 0)
    );
  };
  return options
    .filter(
      (o) =>
        ready(o, today) &&
        (!budget || !o.plan.minutes || o.plan.minutes <= budget),
    )
    .map((o) => ({ o, n: score(o) }))
    .sort((a, b) => b.n - a.n)
    .map((v) => v.o);
}
