import { Entry, Plan, Moment, planned, events, unique } from "./model";
import { day, next } from "./calendar";
export interface Occurrence {
  plan: Plan;
  cycle: number;
  pending: string[];
  due: string;
  done: boolean;
  part: boolean;
}
// Derive the current occurrence from immutable references. A completion only
// needs one file write, even if a dozen people attended.
export function current(plan: Plan, history: Moment[]): Occurrence {
  const rows = history.filter((e) => !e.voided && e.plan === plan.id);
  const full = rows.filter((e) => !e.keep).sort((a, b) => b.cycle - a.cycle)[0];
  const cycle = full ? full.cycle + 1 : 0;
  const partial = rows.filter((e) => e.cycle === cycle && e.keep);
  const seen = new Set(partial.flatMap((e) => e.people));
  const pending = planned(plan).filter((id) => !seen.has(id));
  const done = !!full && !plan.repeat;
  const due =
    full && plan.repeat ? next(full.at.slice(0, 10), plan.repeat) : plan.wish;
  return { plan, cycle, pending, due, done, part: partial.length > 0 };
}
export function occurrences(db: Entry[]) {
  const history = events(db);
  return db
    .filter((e): e is Plan => e.kind === "plan")
    .map((p) => current(p, history))
    .filter((o) => !o.done);
}
export const ready = (o: Occurrence, today = day()) =>
  o.plan.state === "open" && (!o.plan.repeat || !o.due || o.due <= today);
export function complete(o: Occurrence, e: Moment, keep: boolean): Moment {
  if (
    o.done ||
    o.plan.state !== "open" ||
    e.plan !== o.plan.id ||
    o.cycle !== e.cycle ||
    !e.people.length
  )
    throw Error("Invalid occurrence");
  return {
    ...e,
    people: unique(e.people),
    keep: keep && o.pending.some((p) => !e.people.includes(p)),
  };
}
export function undo(e: Moment): Moment {
  return { ...e, voided: true };
}
