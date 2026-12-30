import {
  Notice,
  PluginSettingTab,
  requireApiVersion,
  type SettingDefinitionItem,
} from "obsidian";
import type OurTime from "./main";
import {
  tabs,
  Page,
  defaults,
  readOptions,
  jpegQualities,
  type Translate,
} from "./locale";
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
function qualityOptions(t: Translate): Options {
  return jpegQualities.map((n) => [
    String(n),
    n + " % · " + t(`quality${n}` as const),
  ]);
}
export class Preferences extends PluginSettingTab {
  constructor(public p: OurTime) {
    super(p.app, p);
  }

  // Obsidian before 1.13 uses display(). Newer hosts render the definitions.
  display() {
    this.renderLegacy();
  }
  private renderLegacy() {
    this.containerEl.replaceChildren();
    settings(this.p, box(this.containerEl, "ot ot-settings"), () =>
      this.renderLegacy(),
    );
  }
  refresh() {
    if (requireApiVersion("1.13.0")) this.update();
    else if (this.containerEl?.isConnected) this.renderLegacy();
  }

  getSettingDefinitions(): SettingDefinitionItem[] {
    const { p } = this;
    const t = p.t;
    const people: Options = [["", t("none")], ...choices(active(p.db))];
    const weights: Options = Array.from({ length: 6 }, (_, n) => [
      String(n),
      String(n),
    ]);
    const dropdown = (
      name: string,
      key: keyof typeof defaults,
      entries: Options,
    ): SettingDefinitionItem => ({
      name,
      control: { type: "dropdown", key, options: Object.fromEntries(entries) },
    });
    const items: SettingDefinitionItem[] = [
      dropdown(t("language"), "lang", [
        ["de", "Deutsch"],
        ["en", "English"],
      ]),
      {
        name: t("path"),
        desc: t("pathHelp"),
        // Change folders only after an explicit save, never while typing.
        render: (setting) => {
          let value = p.cfg.root;
          setting.addText((field) =>
            field.setValue(value).onChange((next) => {
              value = next;
            }),
          );
          setting.addButton((b) =>
            b.setButtonText(t("save")).onClick(async () => {
              let root;
              try {
                root = rootPath(value);
              } catch {
                new Notice(t("pathError"));
                return;
              }
              await p.configure({ ...p.cfg, root });
              this.refresh();
            }),
          );
        },
      },
      dropdown(
        t("home"),
        "home",
        tabs.map((k) => [k, t(k)]),
      ),
      dropdown(t("defaultInit"), "initiator", people),
      { name: t("defaults"), control: { type: "toggle", key: "self" } },
      dropdown(t("me"), "me", people),
      dropdown(t("start"), "start", [
        ["1", t("mon")],
        ["0", t("sun")],
      ]),
      dropdown(t("period"), "period", [
        ["week", t("weekNow")],
        ["month", t("monthNow")],
        ["all", t("allTime")],
      ]),
      { name: t("recommend"), control: { type: "toggle", key: "recommend" } },
      dropdown(t("age"), "age", weights),
      dropdown(t("gap"), "gap", weights),
      {
        type: "group",
        heading: t("photoSettings"),
        items: [
          {
            name: t("jpegQuality"),
            desc: t("qualityHelp"),
            control: {
              type: "dropdown",
              key: "jpegQuality",
              options: Object.fromEntries(qualityOptions(t)),
            },
          },
          {
            name: t("fullResolution"),
            desc: t("resolutionHelp"),
            control: { type: "toggle", key: "fullResolution" },
          },
          {
            name: t("keepOriginal"),
            desc: t("originalHelp"),
            control: { type: "toggle", key: "keepOriginal" },
          },
        ],
      },
      { name: t("newCat"), action: () => profile(p, "category") },
    ];
    for (const cat of p.db)
      if (cat.kind === "category")
        items.push({
          name: cat.title + (cat.archived ? " · " + t("archived") : ""),
          action: () => profile(p, "category", cat),
        });
    if (!p.db.length)
      items.push({
        name: t("demo"),
        action: () => confirm(p, t("demoConfirm"), () => seed(p)),
      });
    return items;
  }
  getControlValue(key: string): unknown {
    if (!Object.prototype.hasOwnProperty.call(defaults, key)) return undefined;
    const value = this.p.cfg[key as keyof typeof defaults];
    return typeof value === "number" ? String(value) : value;
  }
  async setControlValue(key: string, value: unknown) {
    if (key === "root" || !Object.prototype.hasOwnProperty.call(defaults, key))
      return;
    if (
      typeof defaults[key as keyof typeof defaults] === "number" &&
      typeof value === "string"
    )
      value = Number(value);
    const cfg = readOptions({ ...this.p.cfg, [key]: value });
    await this.p.configure(cfg);
    if (key === "lang") this.refresh();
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
  heading(root, t("photoSettings"));
  const quality = select(
    root,
    t("jpegQuality"),
    qualityOptions(t),
    String(c.jpegQuality),
  );
  sub(root, t("qualityHelp"));
  const fullResolution = check(root, t("fullResolution"), c.fullResolution);
  sub(root, t("resolutionHelp"));
  const keepOriginal = check(root, t("keepOriginal"), c.keepOriginal);
  sub(root, t("originalHelp"));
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
        jpegQuality: Number(quality.value),
        fullResolution: fullResolution.checked,
        keepOriginal: keepOriginal.checked,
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
