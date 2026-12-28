import { Entry, Plan, Moment, planned, events, unique } from "./model";
import { day, next, date } from "./calendar";
export interface Occurrence {
  plan: Plan;
  cycle: number;
  pending: string[];
  due: string;
  done: boolean;
  part: boolean;
  repeat: Plan["repeat"];
  opened: string;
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
  // An explicit null ends a series. Older journal entries use the plan default.
  const edited = !!full && plan.repeatFromCycle === cycle;
  const repeat =
    !edited && full?.nextRepeat !== undefined ? full.nextRepeat : plan.repeat;
  const done = !!full && !edited && !repeat;
  const due =
    full && !edited && repeat ? next(full.at.slice(0, 10), repeat) : plan.wish;
  const opened = full ? full.at.slice(0, 10) : day(date(plan.created));
  return {
    plan,
    cycle,
    pending,
    due,
    done,
    part: partial.length > 0,
    repeat,
    opened,
  };
}
export function occurrences(db: Entry[]) {
  const history = events(db);
  return db
    .filter((e): e is Plan => e.kind === "plan")
    .map((p) => current(p, history))
    .filter((o) => !o.done);
}
export const ready = (o: Occurrence, today = day()) =>
  o.plan.state === "open" && (!o.repeat || !o.due || o.due <= today);
export function complete(o: Occurrence, e: Moment, keep: boolean): Moment {
  if (
    o.done ||
    o.plan.state !== "open" ||
    e.plan !== o.plan.id ||
    o.cycle !== e.cycle ||
    !e.people.length
  )
    throw Error("Invalid occurrence");
  const result = {
    ...e,
    people: unique(e.people),
    keep: keep && o.pending.some((p) => !e.people.includes(p)),
  };
  if (result.keep) delete result.nextRepeat;
  else if (result.nextRepeat === undefined && o.repeat !== o.plan.repeat)
    result.nextRepeat = o.repeat;
  return result;
}
export function undo(e: Moment): Moment {
  return { ...e, voided: true };
}
