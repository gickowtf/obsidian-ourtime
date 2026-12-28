import { Notice, PluginSettingTab } from "obsidian";
import type OurTime from "./main";
import { tabs, Page } from "./locale";
import { rootPath } from "./vault";
import { active, Person, base, idea, journal } from "./model";
import { day, stamp, shift } from "./calendar";
import { profile } from "./profiles";
import {
  Options,
  select,
  input,
  check,
  heading,
  box,
  btn,
  choices,
  confirm,
  sub,
} from "./ui";
export class Preferences extends PluginSettingTab {
  constructor(public p: OurTime) {
    super(p.app, p);
  }
  display() {
    this.containerEl.replaceChildren();
    settings(this.p, box(this.containerEl, "ot ot-settings"), () =>
      this.display(),
    );
  }
}
export function settings(p: OurTime, root: HTMLElement, after?: () => void) {
  const { cfg: c, t } = p;
  const lang = select(
    root,
    t("language"),
    [
      ["de", "Deutsch"],
      ["en", "English"],
    ],
    c.lang,
  );
  const path = input(root, t("path"), c.root);
  sub(root, t("pathHelp"));
  const home = select(
    root,
    t("home"),
    tabs.map((k) => [k, t(k)]),
    c.home,
  );
  const people: Options = [["", t("none")], ...choices(active(p.db))];
  const initiator = select(root, t("defaultInit"), people, c.initiator);
  const self = check(root, t("defaults"), c.self);
  const me = select(root, t("me"), people, c.me);
  const start = select(
    root,
    t("start"),
    [
      ["1", t("mon")],
      ["0", t("sun")],
    ],
    String(c.start),
  );
  const period = select(
    root,
    t("period"),
    [
      ["week", t("weekNow")],
      ["month", t("monthNow")],
      ["all", t("allTime")],
    ],
    c.period,
  );
  const recommend = check(root, t("recommend"), c.recommend);
  const weights: Options = Array.from({ length: 6 }, (_, n) => [
    String(n),
    String(n),
  ]);
  const age = select(root, t("age"), weights, String(c.age)),
    gap = select(root, t("gap"), weights, String(c.gap));
  btn(
    root,
    t("save"),
    async () => {
      let folder;
      try {
        folder = rootPath(path.value);
      } catch {
        return new Notice(t("pathError"));
      }
      await p.configure({
        root: folder,
        lang: lang.value,
        home: home.value as Page,
        initiator: initiator.value,
        self: self.checked,
        me: me.value,
        start: +start.value,
        period: period.value,
        recommend: recommend.checked,
        age: +age.value,
        gap: +gap.value,
      });
      after?.();
      new Notice(p.t("added"));
    },
    "mod-cta",
    "check",
  );
  heading(root, t("categories"));
  const row = box(root);
  for (const cat of p.db)
    if (cat.kind === "category")
      btn(
        row,
        cat.title + (cat.archived ? " · " + t("archived") : ""),
        () => profile(p, "category", cat),
        "",
        "tag",
      );
  btn(row, t("newCat"), () => profile(p, "category"), "", "plus");
  if (!p.db.length)
    btn(root, t("demo"), () => confirm(p, t("demoConfirm"), () => seed(p)));
}
export async function seed(p: OurTime) {
  const store = p.store;
  if (store.entries.length || store.issues.length) throw Error("demoWarning");
  const de = p.cfg.lang === "de";
  const people: Person[] = ["Alex", "Sam", "Noa"].map((name, i) => ({
    ...base(name),
    kind: "person",
    avatar: "",
    birth: "",
    archived: false,
    color: ["#507897", "#bb6d50", "#538875"][i],
  }));
  for (const person of people) await store.save(person);
  const [a, b, c] = people.map((p) => p.id);
  await store.save({
    ...base(de ? "Alle zusammen" : "Everyone"),
    kind: "group",
    members: [a, b, c],
    archived: false,
  });
  const cat = {
    ...base(de ? "Kreativ" : "Creative"),
    kind: "category" as const,
    archived: false,
  };
  await store.save(cat);
  const craft = idea(
    { initiator: a, self: false, explicit: [b, c] },
    de ? "Steine verzieren" : "Decorate stones",
  );
  await store.save({ ...craft, minutes: 10, category: cat.id });
  await store.save({
    ...idea(
      { initiator: b, self: true, explicit: [a] },
      de ? "Eine Runde Schach" : "Play chess",
    ),
    repeat: { unit: "week", every: 1 },
    minutes: 20,
  });
  await store.save(
    idea(
      { initiator: "", self: false, explicit: [] },
      de ? "Ausflug ans Meer" : "Trip to the sea",
    ),
  );
  await store.save({
    ...journal(stamp(), [a, b, c]),
    title: de ? "Im Wald" : "In the woods",
    minutes: 40,
    note: de ? "Wir haben einen Specht gehört." : "We heard a woodpecker.",
  });
  await store.save({
    ...journal(shift(day(), -5) + "T15:00", [a]),
    title: de ? "Skizzenbuch" : "Sketchbook",
    category: cat.id,
  });
}
