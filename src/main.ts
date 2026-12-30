import { Plugin, Notice } from "obsidian";
import { Store, rootPath } from "./vault";
import { defaults, translate, readOptions } from "./locale";
import { Preferences } from "./settings";
import { form } from "./forms";
import { Board, VIEW } from "./view";
export default class OurTime extends Plugin {
  cfg = { ...defaults };
  store!: Store;
  get t() {
    return translate(this.cfg.lang);
  }
  get db() {
    return this.store.entries;
  }
  labelOf(id: string) {
    return this.store.files.get(id)?.row.title ?? this.t("unavailable");
  }
  boards = new Set<Board>();
  prefs!: Preferences;
  async configure(cfg: typeof defaults) {
    const changed =
      this.cfg.period !== cfg.period || this.cfg.start !== cfg.start;
    await this.saveData(cfg);
    this.cfg = cfg;
    if (changed) for (const b of this.boards) b.period = cfg.period;
    if (this.store.root !== cfg.root) {
      for (const b of this.boards) b.clear();
      this.store = this.createStore();
      await this.store.refresh(true);
    }
    this.redraw();
  }
  redraw() {
    for (const b of this.boards) b.draw();
  }
  createStore() {
    return new Store(
      this.app.vault,
      this.cfg.root,
      () => {
        this.redraw();
        this.prefs?.refresh();
      },
      () => this.cfg,
    );
  }
  async onload() {
    this.cfg = readOptions(await this.loadData());
    try {
      this.cfg.root = rootPath(this.cfg.root);
    } catch {
      this.cfg.root = defaults.root;
      new Notice(this.t("pathError"));
    }
    this.store = this.createStore();
    this.registerView(VIEW, (leaf) => new Board(leaf, this));
    this.addRibbonIcon("heart", this.manifest.name, () => this.show());
    this.addCommand({
      id: "dashboard",
      name: this.t("overviewCmd"),
      callback: () => this.show(true),
    });
    this.addCommand({
      id: "new-idea",
      name: this.t("newIdea"),
      callback: () => form(this),
    });
    this.addCommand({
      id: "new-moment",
      name: this.t("newMoment"),
      callback: () => form(this, { spontaneous: true }),
    });
    this.prefs = new Preferences(this);
    this.addSettingTab(this.prefs);
    this.app.workspace.onLayoutReady(() => {
      void this.store.refresh(true);
    });
    // Refresh calendar-based filters if a desktop window remains open overnight.
    let previous = new Date().toDateString();
    this.registerInterval(
      window.setInterval(() => {
        const now = new Date().toDateString();
        if (now !== previous) {
          previous = now;
          this.redraw();
        }
      }, 60000),
    );
    let timer = 0;
    const schedule = (path: string) => {
      if (!path.startsWith(this.store.root + "/") && path !== this.store.root)
        return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => void this.store.refresh(), 260);
    };
    this.register(() => window.clearTimeout(timer));
    const v = this.app.vault;
    for (const key of ["create", "delete", "modify"] as const) {
      const listen = (f: { path: string }) => schedule(f.path);
      this.registerEvent(
        key === "create"
          ? v.on("create", listen)
          : key === "modify"
            ? v.on("modify", listen)
            : v.on("delete", listen),
      );
    }
    this.registerEvent(
      v.on("rename", (file, old) => {
        schedule(old);
        schedule(file.path);
      }),
    );
    const doc = activeDocument;
    this.registerDomEvent(doc, "visibilitychange", () => {
      if (!doc.hidden) void this.store.refresh(true);
    });
  }
  async show(home = false) {
    const ws = this.app.workspace;
    let leaf = ws.getLeavesOfType(VIEW)[0];
    if (!leaf) {
      leaf = ws.getLeaf("tab");
      await leaf.setViewState({ type: VIEW, active: true });
    }
    await ws.revealLeaf(leaf);
    if (home && leaf.view instanceof Board) leaf.view.go("today");
  }
}
