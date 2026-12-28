export const folders = {
  person: "People",
  group: "Groups",
  category: "Categories",
  plan: "Activities",
  event: "Journal",
} as const;
export type Kind = keyof typeof folders;
export function id() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}
interface Base {
  schema: 1;
  id: string;
  title: string;
  created: string;
  note: string;
}
export type Person = Base & {
  kind: "person";
  color: string;
  birth: string;
  avatar: string;
  archived: boolean;
};
export type Group = Base & {
  kind: "group";
  members: string[];
  archived: boolean;
};
export type Category = Base & { kind: "category"; archived: boolean };
export interface Participation {
  initiator: string;
  self: boolean;
  explicit: string[];
}
export type Unit = "day" | "week" | "month";
export type Repeat =
  | { unit: Unit; every: number }
  | { unit: "completion"; every?: never };
type Activity = Base & {
  category: string;
  files: string[];
  initiator: string;
  minutes: number | null;
};
export const priorities = ["someday", "nice", "heart", "promised"] as const;
export type Priority = (typeof priorities)[number];
export type Plan = Activity &
  Participation & {
    kind: "plan";
    repeat: Repeat | null;
    priority?: Priority;
    repeatFromCycle?: number;
    state: "open" | "paused" | "ended";
    place: string;
    time: string;
    wish: string;
  };
export type Moment = Activity & {
  kind: "event";
  people: string[];
  at: string;
  plan: string;
  cycle: number;
  keep: boolean;
  nextRepeat?: Repeat | null;
  voided: boolean;
};
export type Entry = Plan | Moment | Person | Group | Category;
export function base(title = ""): Base {
  return {
    schema: 1,
    id: id(),
    title,
    created: new Date().toISOString(),
    note: "",
  };
}
export const unique = (ids: string[]) => [...new Set(ids.filter(Boolean))];
export function planned(d: Participation) {
  return unique([...d.explicit, d.self ? d.initiator : ""]);
}
export const active = (db: Entry[]) =>
  db.filter((e): e is Person => e.kind === "person" && !e.archived);
export const members = (g: Group, db: Entry[]) =>
  active(db)
    .filter((p) => g.members.includes(p.id))
    .map((p) => p.id);
export function initial(
  db: Entry[],
  init: string,
  self: boolean,
  explicit: string[],
): Participation {
  const initiator = active(db).some((p) => p.id === init) ? init : "";
  return { initiator, self: !!initiator && self, explicit: unique(explicit) };
}
export function idea(d: Participation, title = ""): Plan {
  return {
    ...base(title),
    ...d,
    kind: "plan",
    category: "",
    files: [],
    minutes: null,
    repeat: null,
    state: "open",
    place: "",
    time: "",
    wish: "",
  };
}
export function journal(
  at: string,
  people: string[],
  plan?: Plan,
  cycle = 0,
): Moment {
  return {
    ...base(plan?.title),
    kind: "event",
    at,
    people: unique(people),
    initiator: plan?.initiator ?? "",
    category: plan?.category ?? "",
    files: [...(plan?.files ?? [])],
    minutes: null,
    plan: plan?.id ?? "",
    cycle,
    keep: false,
    voided: false,
  };
}
export const events = (db: Entry[]) =>
  db
    .filter((e): e is Moment => e.kind === "event" && !e.voided)
    .sort((a, b) => b.at.localeCompare(a.at));
