import { ItemView, WorkspaceLeaf } from "obsidian";
import type OurTime from "./main";
import { tabs, Page, Key } from "./locale";
import { Person, Moment, Plan, active, events } from "./model";
import { Occurrence, occurrences, ready, undo } from "./activities";
import { readable, day, range } from "./calendar";
import {
  match,
  Mode,
  within,
  suggest,
  reasons,
  summary,
  trend,
} from "./insights";
import {
  Options,
  el,
  box,
  btn,
  select,
  input,
  heading,
  sub,
  choices,
  section,
  chips,
  attachment,
  confirm,
} from "./ui";
import { settings } from "./settings";
import { form } from "./forms";
import { profile } from "./profiles";
const icons = [
  "sun",
  "users",
  "lightbulb",
  "history",
  "chart-column",
  "images",
  "settings",
];
export const VIEW = "ourtime-view";
export class Board extends ItemView {
  page: Page;
  perspective = "";
  mode: Mode = "any";
  period: string;
  from = "";
  to = "";
  budget = 0;
  category = "";
  extra: string[] = [];
  limit = 30;
  scale = "week";
  constructor(
    leaf: WorkspaceLeaf,
    public p: OurTime,
  ) {
    super(leaf);
    this.page = p.cfg.home;
    this.period = p.cfg.period;
  }
  getViewType() {
    return VIEW;
  }
  getDisplayText() {
    return this.p.manifest.name;
  }
  getIcon() {
    return "heart";
  }
  async onOpen() {
    this.p.boards.add(this);
    this.draw();
  }
  async onClose() {
    this.p.boards.delete(this);
  }
  clear() {
    this.perspective = "";
    this.extra = [];
    this.mode = "any";
    this.category = "";
    this.limit = 30;
  }
  go(page: Page) {
    this.page = page;
    this.limit = 30;
    this.draw();
    this.contentEl.scrollTop = 0;
  }
  get t() {
    return this.p.t;
  }
  fmt(s = "") {
    return s ? readable(s, this.p.cfg.lang) : "—";
  }
  get people() {
    return this.p.db.filter((e): e is Person => e.kind === "person");
  }
  get focus() {
    const row = this.p.store.files.get(this.perspective)?.row;
    if (!row) return [];
    return row.kind === "group" ? row.members : [row.id];
  }
  get seed() {
    return active(this.p.db)
      .filter((e) => this.focus.includes(e.id))
      .map((e) => e.id);
  }
  scoped(ids: string[]) {
    return (
      (!this.perspective || this.focus.length > 0) &&
      match(ids, this.focus, this.mode) &&
      this.extra.every((i) => ids.includes(i))
    );
  }
  change() {
    this.limit = 30;
    this.draw();
  }
  draw() {
    const { p, t, page } = this,
      db = p.db;
    const root = this.contentEl,
      scroll = root.scrollTop;
    root.classList.add("ot-host");
    root.replaceChildren();
    const main = box(root, "ot ot-board");
    const head = box(main, "ot-row ot-head");
    const brand = el(head, "strong", "ot-brand", "our");
    el(brand, "span", "", "Time");
    const actions = box(head);
    btn(
      actions,
      t("newIdea"),
      () => form(p, { ids: this.seed }),
      "mod-cta",
      "plus",
    );
    btn(
      actions,
      t("newMoment"),
      () => form(p, { spontaneous: true, ids: this.seed }),
      "ot-secondary",
      "book-heart",
    );
    const nav = box(main, "ot-nav");
    tabs.forEach((key, i) => {
      const b = btn(
        nav,
        t(key),
        () => this.go(key),
        page === key ? "is-on" : "",
        icons[i],
      );
      if (key === page) b.setAttribute("aria-current", "page");
    });
    if (p.store.issues.length) {
      const d = section(main, t("issues") + " (" + p.store.issues.length + ")");
      p.store.issues.forEach((path) => sub(d, path));
    }
    if (page === "settings") {
      settings(p, box(main, "ot-settings"));
      return;
    }
    if (
      this.perspective &&
      !p.store.files.has(this.perspective) &&
      !p.store.issues.length
    )
      this.perspective = "";
    const history = events(db),
      all = occurrences(db);
    if (page === "people") {
      this.directory(main, all, history, true);
      root.scrollTop = scroll;
      return;
    }
    const options: Options = [["", t("family")]];
    if (this.people.some((e) => e.id === p.cfg.me))
      options.push([p.cfg.me, t("mine") + " · " + p.labelOf(p.cfg.me)]);
    options.push(
      ...choices(this.people),
      ...choices(db.filter((e) => e.kind === "group")).map(
        ([id, name]): [string, string] => [id, t("group") + " · " + name],
      ),
    );
    const filters = box(main, "ot-row ot-filters");
    select(filters, t("scope"), options, this.perspective, (v) => {
      this.clear();
      this.perspective = v;
      if (p.store.files.get(v)?.row.kind === "group") this.mode = "all";
      this.change();
    });
    if (page === "today") {
      select(
        filters,
        t("budget"),
        [
          ["0", t("anyTime")],
          ...[5, 10, 15, 30, 60, 90].map((n): [string, string] => [
            String(n),
            n + " min",
          ]),
        ],
        String(this.budget),
        (v) => {
          this.budget = +v;
          this.change();
        },
      );
    }
    const dated = page !== "ideas";
    if (dated)
      select(
        filters,
        t("period"),
        [
          ["week", t("weekNow")],
          ["month", t("monthNow")],
          ["all", t("allTime")],
          ["custom", t("custom")],
        ],
        this.period,
        (v) => {
          this.period = v;
          this.change();
        },
      );
    const details = section(
      main,
      t("filter") +
        (this.extra.length || this.category || this.mode !== "any" ? " •" : ""),
    );
    const update = () => {
      this.change();
      const first = this.contentEl.querySelector<HTMLDetailsElement>(
        ".ot-filters + details",
      );
      if (first) first.open = true;
    };
    select(
      details,
      t("participants"),
      [
        ["any", t("any")],
        ["all", t("all")],
        ["solo", t("solo")],
      ],
      this.mode,
      (v) => {
        this.mode = v as Mode;
        update();
      },
    );
    select(
      details,
      t("category"),
      [["", t("anyTime")], ...choices(db.filter((e) => e.kind === "category"))],
      this.category,
      (v) => {
        this.category = v;
        update();
      },
    );
    sub(details, t("additional"));
    chips(box(details), this.people, this.extra, (ids) => {
      this.extra = ids;
      update();
    });
    btn(
      details,
      t("clear"),
      () => {
        this.clear();
        this.change();
      },
      "",
      "rotate-ccw",
    );
    if (dated && this.period === "custom") {
      const dates = box(main);
      input(dates, t("from"), this.from, "date").onchange = (e) =>
        setDate(true, (e.target as HTMLInputElement).value);
      input(dates, t("to"), this.to, "date").onchange = (e) =>
        setDate(false, (e.target as HTMLInputElement).value);
      const setDate = (start: boolean, v: string) => {
        if (start) this.from = v;
        else this.to = v;
        this.change();
      };
      if (this.from && this.to && this.from > this.to) {
        sub(main, t("dateError"));
        return;
      }
    }
    const [from, to] =
      this.period === "custom"
        ? [this.from, this.to]
        : range(day(), this.period, p.cfg.start);
    const scoped = history.filter(
      (e) =>
        this.scoped(e.people) &&
        (!this.category || this.category === e.category),
    );
    const rows = within(scoped, from, to);
    const optionsNow = all.filter(
      (o) =>
        this.scoped(o.pending) &&
        (!this.category || o.plan.category === this.category),
    );
    if (page === "today") {
      if (!active(db).length) {
        const welcome = box(main, "ot-feature");
        heading(welcome, t("noPeople"));
        btn(
          welcome,
          t("newPerson"),
          () => profile(p, "person"),
          "mod-cta",
          "user-plus",
        );
      }
      if (p.cfg.recommend) {
        const s = box(main, "ot-feature");
        heading(s, t("suggest"));
        const rec = suggest(
          optionsNow.filter(
            (o) =>
              !o.pending.some(
                (id) => !active(db).some((person) => person.id === id),
              ),
          ),
          history,
          day(),
          this.budget,
          p.cfg,
          p.cfg.me || p.cfg.initiator,
        );
        this.listPlans(s, rec.slice(0, 3), history);
      }
      if (this.perspective) {
        const row = box(main, "ot-row ot-between");
        heading(
          row,
          p.labelOf(this.perspective) + " · " + rows.length + " " + t("total"),
        );
        btn(row, t("stats"), () => this.go("stats"), "", "chart-column");
        sub(main, t("last") + " · " + this.fmt(scoped[0]?.at));
        const profileInfo = p.store.files.get(this.perspective)?.row;
        if (profileInfo?.note) el(main, "p", "ot-note", profileInfo.note);
        this.plans(main, optionsNow);
        const related = this.people.filter(
          (person) =>
            !this.focus.includes(person.id) &&
            rows.some((e) => e.people.includes(person.id)),
        );
        if (related.length) {
          heading(main, t("joint"));
          this.bars(
            main,
            related.map((person) => [
              person.title,
              rows.filter((e) => e.people.includes(person.id)).length,
            ]),
          );
        }
      } else {
        this.directory(main, all, history, false);
        const pool = optionsNow.filter((o) => !o.pending.length && ready(o));
        if (pool.length) {
          heading(main, t("unassigned"));
          this.listPlans(main, pool.slice(0, 4));
        }
      }
      heading(main, t("recent"));
      this.log(main, rows.slice(0, 4), false);
    } else if (page === "ideas") this.plans(main, optionsNow);
    else if (page === "stats") this.stats(main, rows);
    else this.log(main, rows, page === "album");
    root.scrollTop = scroll;
  }
  directory(
    root: HTMLElement,
    all: Occurrence[],
    history: Moment[],
    edit: boolean,
  ) {
    const { t, p } = this;
    for (const kind of ["person", "group"] as const) {
      const header = box(root, "ot-row ot-between");
      heading(header, t(kind === "person" ? "people" : "groups"));
      if (edit)
        btn(
          header,
          t(kind === "person" ? "newPerson" : "newGroup"),
          () => profile(p, kind),
          "",
          "plus",
        );
      const grid = box(root, "ot-grid");
      for (const row of p.db) {
        if (row.kind !== kind || (row.archived && !edit)) continue;
        const ids = row.kind === "group" ? row.members : [row.id];
        const matches = (list: string[]) =>
          ids.length > 0 && ids.every((x) => list.includes(x));
        const count = all.filter((o) => ready(o) && matches(o.pending)).length;
        const last = history.find((e) => matches(e.people));
        const together = history.find(
          (e) => e.people.length > 1 && matches(e.people),
        );
        const card = box(grid, "ot-card ot-row");
        if (row.kind === "person" && row.avatar)
          attachment(p, card, row.avatar, true);
        else {
          const avatar = box(card, "ot-avatar", row.title[0].toUpperCase());
          if (row.kind === "person")
            avatar.style.setProperty("--ot-color", row.color);
        }
        const info = box(card, "ot-grow");
        btn(
          info,
          row.title,
          () => {
            this.clear();
            this.perspective = row.id;
            if (row.kind === "group") this.mode = "all";
            this.go("today");
          },
          "ot-link",
        );
        sub(
          info,
          row.archived
            ? t("archived")
            : t("open") +
                " " +
                count +
                " · " +
                t("last") +
                " " +
                this.fmt(last?.at.slice(0, 10)),
        );
        if (together && last !== together)
          sub(
            info,
            t("jointLast") + " · " + this.fmt(together.at.slice(0, 10)),
          );
        if (edit)
          btn(
            card,
            t("edit"),
            () => profile(p, row.kind, row),
            "ot-square",
            "pencil",
          );
      }
      if (!grid.childElementCount) sub(grid, t("empty"));
    }
  }
  plans(root: HTMLElement, options: Occurrence[]) {
    const { t } = this;
    const buckets: [Key, Occurrence[]][] = [
      ["onlyOpen", options.filter((o) => ready(o) && o.pending.length)],
      ["unassigned", options.filter((o) => ready(o) && !o.pending.length)],
      ["later", options.filter((o) => o.plan.state === "open" && !ready(o))],
      ["paused", options.filter((o) => o.plan.state === "paused")],
      ["ended", options.filter((o) => o.plan.state === "ended")],
    ];
    for (const [key, items] of buckets) {
      if (!items.length && key !== "onlyOpen") continue;
      const host = key === "ended" ? section(root, t(key)) : root;
      if (host === root) heading(host, t(key) + " · " + items.length);
      this.listPlans(host, items);
    }
  }
  listPlans(root: HTMLElement, items: Occurrence[], history?: Moment[]) {
    const { p, t } = this;
    if (!items.length) sub(root, t("empty"));
    for (const o of items.slice(0, this.limit)) {
      const a = o.plan;
      const line = box(root, "ot-row ot-line");
      const info = box(line, "ot-grow");
      btn(info, a.title, () => form(p, { old: a }), "ot-link");
      sub(
        info,
        [
          o.pending.map((id) => p.labelOf(id)).join(", ") || t("unassigned"),
          a.minutes ? a.minutes + " min" : "",
          a.category ? p.labelOf(a.category) : "",
          a.place,
          a.time,
        ]
          .filter(Boolean)
          .join(" · "),
      );
      if (history) {
        const { age, gap, person, solo, due } = reasons(
          o,
          history,
          day(),
          p.cfg.me || p.cfg.initiator,
        );
        const relative = (n: number) =>
          t(
            n === 0
              ? "todayLower"
              : n === 1
                ? "yesterdayLower"
                : n === -1
                  ? "inOne"
                  : n > 0
                    ? "pastDays"
                    : "inDays",
          ).replace("#", String(Math.abs(n)));
        const why = box(info, "ot-reasons");
        el(why, "div", "", t(a.priority ?? "nice"));
        sub(
          why,
          "📅 " +
            t(
              age === 0 ? "openToday" : age === 1 ? "openOne" : "openDays",
            ).replace("#", String(age)),
        );
        if (person)
          sub(
            why,
            "🕒 " +
              t(
                gap === null
                  ? solo
                    ? "noSolo"
                    : "noJoint"
                  : solo
                    ? "lastSolo"
                    : "lastWith",
              ).replace("@", () => p.labelOf(person)) +
              (gap === null ? "" : " " + relative(gap)),
          );
        if (due !== null)
          sub(
            why,
            "📍 " + t(o.cycle ? "nextDate" : "wish") + " " + relative(due),
          );
      } else if (a.priority) sub(info, t(a.priority));
      if (o.repeat || (o.due && !history))
        sub(
          info,
          [
            o.repeat?.unit === "completion"
              ? "↻ " + t("completion")
              : o.repeat
                ? "↻ " +
                  o.repeat.every +
                  " " +
                  t(
                    o.repeat.every === 1
                      ? (
                          {
                            day: "oneDay",
                            week: "oneWeek",
                            month: "oneMonth",
                          } as const
                        )[o.repeat.unit]
                      : o.repeat.unit,
                  )
                : "",
            o.due && !history ? this.fmt(o.due) : "",
          ]
            .filter(Boolean)
            .join(" · "),
        );
      if (a.note) el(info, "p", "ot-note", a.note);
      const actions = box(line);
      if (a.state === "open")
        btn(
          actions,
          t("finish"),
          () => form(p, { occ: o }),
          "ot-square ot-complete",
          "check",
        );
      const set = (state: Plan["state"]) => p.store.save({ ...a, state }, a);
      if (o.repeat && a.state === "open")
        btn(actions, t("pause"), () => set("paused"), "ot-square", "pause");
      if (a.state !== "open")
        btn(actions, t("resume"), () => set("open"), "ot-square", "play");
      if (a.state !== "ended")
        btn(
          actions,
          t("end"),
          () => confirm(p, t("end") + " · " + a.title, () => set("ended")),
          "ot-square",
          "archive",
        );
    }
    this.more(root, items.length);
  }
  more(root: HTMLElement, count: number) {
    if (count > this.limit)
      btn(root, this.t("moreRows"), () => {
        this.limit += 30;
        this.draw();
      });
  }
  log(root: HTMLElement, rows: Moment[], album: boolean) {
    const { p, t } = this;
    const list = album
      ? rows.filter((e) => e.files.length || e.note.trim())
      : rows;
    if (!list.length) sub(root, album ? t("noPhotos") : t("empty"));
    const grid = box(root, album ? "ot-grid ot-album" : "ot-list");
    for (const e of list.slice(0, this.limit)) {
      const card = box(grid, album ? "ot-card" : "ot-entry");
      if (e.files.length) {
        const photos = box(card, "ot-photos");
        for (const f of e.files) attachment(p, photos, f);
        // PDFs or missing attachments can appear before the first photo.
        if (album)
          photos.querySelector(".ot-imgbtn")?.classList.add("ot-lead-photo");
      }
      const top = box(card, "ot-row ot-between");
      btn(top, e.title, () => form(p, { old: e }), "ot-link ot-grow");
      btn(
        top,
        t("undo"),
        () =>
          confirm(p, t("undoText"), async () => {
            if (
              e.plan &&
              events(p.db).some(
                (x) =>
                  x.plan === e.plan &&
                  (x.cycle > e.cycle ||
                    (x.cycle === e.cycle && e.keep && !x.keep)),
              )
            )
              throw Error("laterUndo");
            await p.store.save(undo(e), e);
          }),
        "ot-square",
        "undo-2",
      );
      sub(
        card,
        [
          this.fmt(e.at),
          e.minutes ? e.minutes + " min" : "",
          e.category ? p.labelOf(e.category) : "",
        ]
          .filter(Boolean)
          .join(" · "),
      );
      el(
        card,
        "div",
        "ot-names",
        e.people.map((id) => p.labelOf(id)).join(" · "),
      );
      if (e.note) el(card, "p", "ot-note", e.note);
    }
    this.more(root, list.length);
  }
  bars(root: HTMLElement, items: [string, number][]) {
    const max = Math.max(1, ...items.map((x) => x[1]));
    for (const [label, n] of items) {
      const row = box(root, "ot-row ot-between");
      el(row, "span", "", label);
      el(row, "strong", "", String(n));
      const bar = el(root, "progress", "ot-meter");
      bar.value = n;
      bar.max = max;
      bar.setAttribute("aria-label", label);
    }
  }
  stats(root: HTMLElement, rows: Moment[]) {
    const { t, p } = this,
      s = summary(rows);
    const summaryBox = box(root, "ot-feature ot-row ot-between");
    heading(summaryBox, s.count + " " + t("total"));
    sub(
      summaryBox,
      (s.minutes === null ? "—" : s.minutes + " min") +
        " · " +
        s.timed +
        " " +
        t("recorded"),
    );
    if (!rows.length) sub(root, t("empty"));
    heading(root, t("people"));
    this.bars(
      root,
      this.people
        .filter((e) => !e.archived || s.people.has(e.id))
        .map((e) => {
          const last = rows.find((x) => x.people.includes(e.id));
          return [
            e.title + " · " + this.fmt(last?.at.slice(0, 10)),
            s.people.get(e.id) ?? 0,
          ];
        }),
    );
    heading(root, t("categories"));
    this.bars(
      root,
      [...s.cats].map(([id, n]) => [id ? p.labelOf(id) : t("other"), n]),
    );
    select(
      root,
      t("trend"),
      [
        ["week", t("week")],
        ["month", t("month")],
      ],
      this.scale,
      (v) => {
        this.scale = v;
        this.change();
      },
    );
    this.bars(
      root,
      trend(rows, this.scale, p.cfg.start).map(([s, n]) => [this.fmt(s), n]),
    );
  }
}
