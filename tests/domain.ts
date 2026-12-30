import { defaults, readOptions } from "../src/locale";
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  active,
  base,
  events,
  idea,
  initial,
  journal,
  members,
  planned,
  unique,
} from "../src/model";
import { current, complete, undo, occurrences, ready } from "../src/activities";
import { range, next, shift, validDay } from "../src/calendar";
import {
  match,
  summary,
  reasons,
  suggest,
  trend,
  within,
} from "../src/insights";
import { decode, encode, rootPath, Store } from "../src/vault";
import { TestVault } from "./mock.mjs";
const person = (name: string) => ({
  ...base(name),
  kind: "person" as const,
  archived: false,
  color: "#223344",
  avatar: "",
  birth: "",
});
const users = ["Alex", "Sam", "Noa"].map(person),
  [a, b, c] = users.map((x) => x.id);
const group = {
  ...base("Duo"),
  kind: "group" as const,
  members: [b, c, b],
  archived: false,
};
const plan = idea(initial(users, a, false, [b, c]), "Sterne");
const moment = {
  ...journal("2028-01-31T23:59", [b, c], plan),
  minutes: 25,
  files: ["Images/star.png"],
  note: "Ein Abend",
};
const once = current(plan, []);
const partial = complete(once, { ...moment, people: [b] }, true);
const series = { ...plan, repeat: { unit: "month" as const, every: 1 } };
test("title-only inbox idea", () =>
  assert.deepEqual(planned(idea(initial([], "", true, []), "Coffee")), []));
test("defaults and archived initiator", () => {
  assert.deepEqual(planned(initial(users, a, true, [b])), [b, a]);
  assert.equal(initial([], a, true, []).self, false);
  assert.equal(active([{ ...users[0], archived: true }]).length, 0);
});
test("manual choice survives initiator changes", () => {
  const d = initial(users, a, true, [a, b]);
  assert.deepEqual(planned({ ...d, initiator: c }), [a, b, c]);
  assert.deepEqual(planned({ ...d, self: false }), [a, b]);
  assert.deepEqual(planned({ ...d, initiator: "" }), [a, b]);
});
test("group overlap and archived members", () => {
  assert.deepEqual(unique([b, ...members(group, users)]), [b, c]);
  assert.deepEqual(members(group, users.slice(0, 2)), [b]);
});
test("one occurrence in both perspectives", () => {
  for (const id of [b, c]) assert.ok(match(once.pending, [id], "all"));
});
test("one event closes a shared plan", () =>
  assert.equal(occurrences([plan, complete(once, moment, false)]).length, 0));
test("organizer excluded from aggregate", () => {
  const s = summary([moment, moment]);
  assert.equal(s.count, 1);
  assert.equal(s.minutes, 25);
  assert.equal(s.people.has(a), false);
  assert.equal(s.people.get(c), 1);
  assert.equal(s.people.get(b), 1);
});
test("estimate is not a measured duration", () =>
  assert.equal(
    summary([journal(moment.at, [c], { ...plan, minutes: 120 })]).minutes,
    null,
  ));
test("partial attendance only leaves missing people", () => {
  assert.deepEqual(current(plan, [partial]).pending, [c]);
  assert.equal(summary([partial]).people.has(c), false);
});
test("partial attendance may end activity", () =>
  assert.ok(current(plan, [complete(once, partial, false)]).done));
test("single next occurrence after two parts", () => {
  const remaining = current(series, [partial]);
  const end = complete(
    remaining,
    journal("2028-02-01T10:00", [c], series),
    true,
  );
  const o = current(series, [end, partial]);
  assert.equal(o.cycle, 1);
  assert.equal(o.due, "2028-03-01");
  assert.deepEqual(o.pending, [b, c]);
  assert.ok(!ready(o, "2028-02-29"));
  assert.ok(ready(o, "2032-01-01"));
});
test("undo restores both people, keeps old photo references", () => {
  assert.deepEqual(current(plan, [undo(moment)]).pending, [b, c]);
  assert.equal(events([undo(moment)]).length, 0);
  assert.equal(undo(moment).files[0], moment.files[0]);
});
test("spontaneous entry does not close an existing idea", () =>
  assert.equal(occurrences([plan, journal(moment.at, [b, c])]).length, 1));
test("rename and group change preserve recorded membership", () => {
  const changed = { ...users[1], title: "New" };
  assert.ok(moment.people.includes(changed.id));
  assert.notDeepEqual(
    members({ ...group, members: [a] }, users),
    moment.people,
  );
});
test("any, all and solo filters", () => {
  assert.ok(match(moment.people, [a, b], "any"));
  assert.ok(!match(moment.people, [a, b], "all"));
  assert.ok(match([a, b, c], [b, c], "all"));
  assert.ok(!match([a, c], [a], "solo"));
  assert.ok(match([a], [a], "solo"));
});
test("editing attendance updates counts", () =>
  assert.equal(summary([{ ...moment, people: [a] }]).people.has(b), false));
test("month clamping, leap year and DST boundaries", () => {
  assert.equal(next("2028-01-31", series.repeat), "2028-02-29");
  assert.equal(next("2029-01-31", series.repeat), "2029-02-28");
  assert.equal(shift("2026-03-28", 2), "2026-03-30");
  assert.equal(shift("2026-10-24", 2), "2026-10-26");
  assert.equal(next("2026-12-29", { unit: "week", every: 2 }), "2027-01-12");
  assert.ok(!validDay("2026-02-29"));
});
test("week starts, monthly range and inclusive filter", () => {
  assert.deepEqual(range("2026-12-28", "week", 0), [
    "2026-12-27",
    "2027-01-02",
  ]);
  assert.deepEqual(range("2026-12-28", "week", 1), [
    "2026-12-28",
    "2027-01-03",
  ]);
  assert.deepEqual(range("2028-02-09", "month", 1), [
    "2028-02-01",
    "2028-02-29",
  ]);
  assert.equal(within([moment], "2028-01-31", "2028-01-31").length, 1);
  assert.deepEqual(trend([moment], "month", 1), [["2028-01-01", 1]]);
});
test("paused, ended and over-budget ideas excluded", () => {
  const ideas = [
    { ...plan, state: "paused" as const },
    { ...plan, state: "ended" as const },
    { ...plan, minutes: 30 },
    plan,
  ].map((p) => current(p, []));
  assert.deepEqual(suggest(ideas, [], "2028-01-01", 10, { gap: 2, age: 1 }), [
    once,
  ]);
});
test("one event cannot be saved for an obsolete cycle", () =>
  assert.throws(() => complete(current(series, [moment]), moment, false)));
test("empty participant list rejected for history", () =>
  assert.throws(() => encode({ ...moment, people: [] })));
test("Markdown note body and YAML round trip", () => {
  for (const item of [plan, moment, group, users[1], series])
    assert.deepEqual(decode(encode(item)), item);
  const manual = encode(plan) + "# Überschrift\n---\n**Text**";
  assert.ok(encode(decode(manual)).endsWith("**Text**"));
});
test("invalid record and unknown schema not accepted", () => {
  assert.throws(() => decode("broken"));
  assert.throws(() => decode(encode(plan).replace("schema: 1", "schema: 3")));
  assert.throws(() => encode({ ...series, repeat: { unit: "day", every: 0 } }));
});
test("unsafe paths rejected", () => {
  for (const s of ["../outside", "/.obsidian", ".hidden", "a//b", "a/../b"])
    assert.throws(() => rootPath(s));
});
function setup() {
  const vault = new TestVault();
  const fresh = () => new Store(vault, "ourTime", () => {});
  return { vault, fresh, store: fresh() };
}
test("reload and changed note preserved", async () => {
  const { store, vault, fresh } = setup();
  await store.save(plan);
  const original = store.entries[0],
    file = vault.getMarkdownFiles()[0];
  file.raw += "External note";
  await assert.rejects(
    store.save({ ...plan, title: "Rewrite" }, original),
    /changed/,
  );
  const next = fresh();
  await next.refresh();
  assert.equal(next.entries[0].note, "External note");
});
test("sync duplicate and malformed file stay untouched", async () => {
  const { store, vault } = setup();
  await store.save(plan);
  vault.create("ourTime/Activities/Copy.md", encode(plan));
  vault.create("ourTime/Activities/Broken.md", "broken");
  await store.refresh();
  assert.equal(store.issues.length, 3);
  assert.equal(store.entries.length, 0);
  assert.equal(vault.getMarkdownFiles().length, 3);
});
test("one completion writes just one file and survives restart", async () => {
  const { store, vault, fresh } = setup();
  await store.save(plan);
  const original = vault.getMarkdownFiles()[0].raw;
  await store.save(moment);
  assert.equal(vault.getMarkdownFiles().length, 2);
  assert.equal(vault.getMarkdownFiles()[0].raw, original);
  const next = fresh();
  await next.refresh();
  assert.equal(occurrences(next.entries).length, 0);
});
const anytime = { ...plan, repeat: { unit: "completion" as const } };
test("repeat on completion survives markdown and is ready twice on the same day", () => {
  const stored = decode(encode(anytime));
  assert.deepEqual(stored, anytime);
  const first = complete(current(anytime, []), moment, false);
  const secondRound = current(anytime, [first]);
  assert.equal(secondRound.due, "");
  assert.equal(ready(secondRound, "2028-01-31"), true);
  assert.deepEqual(secondRound.pending, [b, c]);
  const second = complete(
    secondRound,
    journal(moment.at, [c], anytime, secondRound.cycle),
    false,
  );
  const db = [anytime, first, second];
  assert.equal(occurrences(db).length, 1);
  assert.equal(occurrences(db)[0].cycle, 2);
  assert.equal(summary(events(db)).count, 2);
  assert.equal(summary(events(db)).people.get(b), 1);
  assert.equal(summary(events(db)).people.get(c), 2);
  assert.equal(current(anytime, [first, undo(second)]).cycle, 1);
});
test("partial repeat waits for the remaining participant, then resets the original list", () => {
  const o = current(anytime, [partial]);
  assert.deepEqual(o.pending, [c]);
  assert.equal(o.cycle, 0);
  const final = complete(o, journal(moment.at, [c], anytime, 0), true);
  assert.equal(final.keep, false);
  const next = current(anytime, [partial, final]);
  assert.equal(next.cycle, 1);
  assert.deepEqual(next.pending, [b, c]);
  assert.equal(ready(next, "2028-01-31"), true);
  assert.deepEqual(current(anytime, [partial, undo(final)]).pending, [c]);
});
test("initial date only applies once, pause/end stay effective", () => {
  const scheduled = { ...anytime, wish: "2028-02-01" };
  assert.equal(ready(current(scheduled, []), "2028-01-31"), false);
  assert.equal(ready(current(scheduled, [moment]), "2028-01-31"), true);
  for (const state of ["paused", "ended"] as const)
    assert.equal(ready(current({ ...anytime, state }, [moment])), false);
  assert.throws(() =>
    encode({ ...anytime, repeat: { unit: "completion", every: 1 } } as any),
  );
});
test("settings accept known values and discard corrupt or unrelated fields", () => {
  assert.deepEqual(readOptions(null), defaults);
  assert.deepEqual(readOptions(["en"]), defaults);
  assert.deepEqual(
    readOptions({
      lang: "en",
      home: "ideas",
      age: 0,
      start: 0,
      self: false,
      gap: 100,
      foreign: "ignore",
      period: false,
      me: {},
    }),
    { ...defaults, lang: "en", home: "ideas", age: 0, start: 0, self: false },
  );
  assert.deepEqual(readOptions({ ...defaults, root: "A/B", gap: 4 }), {
    ...defaults,
    root: "A/B",
    gap: 4,
  });
});
test("reject non-object frontmatter and incompatible field types", () => {
  for (const header of [
    "false",
    "null",
    "[a,b]",
    "text",
    JSON.stringify({ ...plan, wish: [] }),
    JSON.stringify({ ...plan, repeat: [1] }),
    JSON.stringify({ ...moment, cycle: "0" }),
  ])
    assert.throws(() => decode("---\n" + header + "\n---\nBody"), /invalid/);
  for (const path of ["bad[name", "bad]name", "a#b"])
    assert.throws(() => rootPath(path));
  assert.equal(rootPath("Joint time/Ideas"), "Joint time/Ideas");
});
test("refresh only reads Markdown directly inside the five configured folders", async () => {
  const { vault, store } = setup();
  vault.create("Notes/private.md", "nothing to read");
  vault.create("ourTime/Attachments/photo.md", "unrelated");
  vault.create("ourTime/Activities/Hidden/draft.md", "unrelated");
  vault.create("ourTime/Activities/file.csv", "unrelated");
  vault.create("ourTime/Activities/plan.md", encode(plan));
  vault.getFiles = () => {
    throw Error("unexpected vault-wide enumeration");
  };
  vault.getMarkdownFiles = () => {
    throw Error("unexpected vault-wide enumeration");
  };
  const reads: string[] = [];
  vault.read = vault.cachedRead = (file: { path: string; raw: string }) => {
    reads.push(file.path);
    return file.raw;
  };
  await store.refresh();
  await store.refresh(true);
  assert.deepEqual(reads, [
    "ourTime/Activities/plan.md",
    "ourTime/Activities/plan.md",
  ]);
  assert.deepEqual(store.entries, [plan]);
  assert.deepEqual(store.issues, []);
});
test("joint gap ignores other pairs, future and undone events", () => {
  const today = "2028-02-19";
  const shared = current(
    {
      ...plan,
      created: "2028-02-01T12:00:00",
      self: true,
      priority: "heart",
      wish: "2028-02-17",
    },
    [],
  );
  const logs = [
    journal("2028-02-18T10:00", [b, c]),
    journal("2028-02-16T10:00", [a, c]),
    journal("2028-02-13T10:00", [a, b]),
    undo(journal("2028-02-17T10:00", [a, b])),
    journal("2028-02-28T10:00", [a, b]),
  ];
  assert.deepEqual(reasons(shared, logs, today, a), {
    age: 18,
    due: 2,
    gap: 6,
    solo: false,
    person: b,
  });
  assert.equal(reasons(shared, [], today, a).gap, null);
  assert.equal(
    reasons(current({ ...plan, explicit: [b] }, []), logs, today, a).gap,
    null,
  );
  assert.equal(reasons(once, logs, today, a).gap, 1);
});
test("priority and date influence tied ideas, joint time carries most weight", () => {
  const base = {
    ...plan,
    created: "2028-02-10T12:00:00",
    self: true,
    explicit: [b],
  };
  const high = current({ ...base, priority: "promised" }, []);
  const due = current({ ...base, wish: "2028-02-17" }, []);
  const low = current({ ...base, priority: "someday" }, []);
  const longest = current({ ...base, explicit: [c], priority: "someday" }, []);
  const logs = [
    journal("2028-02-18T10:00", [b, a]),
    journal("2028-02-01T10:00", [a, c]),
  ];
  assert.deepEqual(
    suggest([high, low, longest, due], logs, "2028-02-19", 0, defaults, a),
    [longest, due, high, low],
  );
});
test("completion selects the next interval and undo restores the prior choice", () => {
  const first = complete(
    once,
    { ...moment, nextRepeat: { unit: "week", every: 1 } },
    false,
  );
  assert.deepEqual(decode(encode(first)), first);
  const o = current(plan, [first]);
  assert.equal(o.due, "2028-02-07");
  assert.equal(o.opened, "2028-01-31");
  assert.equal(ready(o, "2028-02-06"), false);
  const last = complete(
    o,
    { ...journal("2028-02-07T09:00", [b, c], plan, 1), nextRepeat: null },
    false,
  );
  assert.ok(current(plan, [first, last]).done);
  assert.deepEqual(current(plan, [first, undo(last)]), o);
  const edited = current(
    { ...plan, repeatFromCycle: 1, repeat: { unit: "completion" } },
    [first],
  );
  assert.equal(edited.due, "");
  assert.equal(edited.repeat?.unit, "completion");
});
test("partial does not schedule another round or accept malformed intervals", () => {
  assert.equal(
    complete(once, { ...partial, nextRepeat: { unit: "completion" } }, true)
      .nextRepeat,
    undefined,
  );
  assert.throws(() =>
    encode({ ...moment, nextRepeat: { unit: "day", every: 0 } }),
  );
  assert.deepEqual(decode(encode({ ...plan, priority: "heart" })), {
    ...plan,
    priority: "heart",
  });
});
test("existing installs use full resolution, 100% quality and no extra original", () => {
  const cfg = readOptions({ lang: "en", gap: 2 });
  assert.equal(cfg.jpegQuality, 100);
  assert.equal(cfg.fullResolution, true);
  assert.equal(cfg.keepOriginal, false);
  assert.equal(cfg.gap, 2);
});
test("photo preferences only accept supported quality levels and booleans", () => {
  for (const jpegQuality of [70, 80, 90, 95, 100]) {
    const opts = { jpegQuality, fullResolution: false, keepOriginal: true };
    assert.deepEqual(readOptions(opts), { ...defaults, ...opts });
  }
  for (const jpegQuality of [0, 92, 101, "70", null, {}, false]) {
    assert.deepEqual(
      readOptions({ jpegQuality, fullResolution: "false", keepOriginal: 1 }),
      defaults,
    );
  }
});
