import { Moment, unique, planned } from "./model";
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
const bonus = { someday: 0, nice: 5, heart: 15, promised: 30 };
export function reasons(
  o: Occurrence,
  history: Moment[],
  today: string,
  owner = "",
) {
  const days = (s: string) =>
    Math.round((+date(today) - +date(s.slice(0, 10))) / 86400000);
  const all = planned(o.plan);
  const anchor =
    [owner, o.plan.initiator].find((id) => id && all.includes(id)) ?? "";
  const solo = all.length === 1;
  const others = o.pending.filter((id) => id !== anchor);
  // A partial completion may leave just the organizer on the list.
  const targets = others.length
    ? others
    : all.filter((id) => id !== anchor || solo);
  let person = "",
    gap: number | null = null;
  for (const id of targets) {
    let elapsed: number | null = null;
    for (const e of history) {
      if (
        e.voided ||
        !e.people.includes(id) ||
        (solo
          ? e.people.length !== 1
          : anchor
            ? !e.people.includes(anchor)
            : !all.some((p) => p !== id && e.people.includes(p)))
      )
        continue;
      const n = days(e.at);
      if (n >= 0 && (elapsed === null || n < elapsed)) elapsed = n;
    }
    if (!person || (gap !== null && (elapsed === null || elapsed > gap))) {
      person = id;
      gap = elapsed;
    }
    if (gap === null) break;
  }
  return {
    person,
    solo,
    gap,
    age: Math.max(0, days(o.opened)),
    due: o.due ? days(o.due) : null,
  };
}
export function suggest(
  options: Occurrence[],
  history: Moment[],
  today: string,
  budget: number,
  weights: { age: number; gap: number },
  owner = "",
) {
  const score = (o: Occurrence) => {
    const { person, age, gap, due } = reasons(o, history, today, owner);
    return (
      weights.age * Math.min(90, age) +
      weights.gap * (person ? Math.min(90, gap ?? 90) : 0) +
      bonus[o.plan.priority ?? "nice"] +
      (due !== null && due >= 0 ? 30 + Math.min(30, due) : 0)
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
