import { parse, stringify } from "yaml";
export const parseYaml = parse,
  stringifyYaml = stringify,
  normalizePath = (s) => s;
export function setIcon(el, name) {
  el.textContent =
    {
      plus: "+",
      check: "✓",
      archive: "□",
      pause: "Ⅱ",
      pencil: "✎",
      heart: "♡",
    }[name] || "◇";
}
export class Notice {
  constructor(text) {
    window.notices.push(text);
  }
}
export class Plugin {
  constructor(app) {
    this.app = app;
    this.manifest = { name: "ourTime" };
    this.commands = {};
  }
  async loadData() {
    return this.app.config;
  }
  async saveData(c) {
    this.app.config = c;
  }
  registerView(k, cb) {
    this.app.workspace.view = cb;
  }
  addCommand(c) {
    this.commands[c.id] = c.callback;
  }
  registerInterval() {}
  addSettingTab() {}
  addRibbonIcon() {}
  registerEvent() {}
  register() {}
  registerDomEvent() {}
}
export const requireApiVersion = () => globalThis.modernSettings !== false;
export class PluginSettingTab {
  update() {
    this.items = this.getSettingDefinitions();
  }
  containerEl = document.createElement("div");
}
export class ItemView {
  constructor(leaf) {
    this.contentEl = document.querySelector("main");
    this.leaf = leaf;
  }
}
export class Modal {
  constructor() {
    this.modalEl = document.createElement("article");
    this.contentEl = document.createElement("div");
    this.contentEl.className = "modal-content";
    this.modalEl.append(this.contentEl);
  }
  setTitle(s) {
    this.modalEl.prepend(s);
  }
  open() {
    document.body.append(this.modalEl);
  }
  close() {
    this.modalEl.remove();
  }
}
export class TFile {}
export class TFolder {
  dir = true;
  children = [];
  constructor(path, parent = null) {
    this.path = path;
    this.name = path.split("/").pop();
    this.parent = parent;
  }
}
export class TestVault {
  root = new TFolder("/");
  getRoot() {
    return this.root;
  }
  getFolderByPath(path) {
    const f = this.files.get(path);
    return f instanceof TFolder ? f : null;
  }
  files = new Map();
  listeners = {};
  on(k, fn) {
    this.listeners[k] = fn;
  }
  getAbstractFileByPath(path) {
    return this.files.get(path);
  }
  getFileByPath(path) {
    return this.files.get(path);
  }
  getFiles() {
    return [...this.files.values()].filter((f) => !f.dir);
  }
  getMarkdownFiles() {
    return this.getFiles().filter((e) => e.extension === "md");
  }
  read(f) {
    return f.raw;
  }
  cachedRead(f) {
    return f.raw;
  }
  createFolder(path) {
    if (!path || path === "/") return this.root;
    if (this.files.has(path)) return this.files.get(path);
    const parent = this.createFolder(path.split("/").slice(0, -1).join("/"));
    const folder = new TFolder(path, parent);
    this.files.set(path, folder);
    parent.children.push(folder);
    return folder;
  }
  create(path, raw) {
    if (this.files.has(path)) throw Error("exists");
    const a = path.split("/"),
      name = a.pop();
    const f = Object.assign(new TFile(), {
      path,
      raw,
      stat: { size: raw.byteLength ?? raw.length },
      name,
      extension: name.split(".").pop(),
      parent: this.createFolder(a.join("/")),
    });
    f.parent.children.push(f);
    this.files.set(path, f);
    return f;
  }
  process(f, change) {
    f.raw = change(f.raw);
    return f.raw;
  }
  readBinary(file) {
    return file.raw;
  }
  createBinary(path, data) {
    return this.create(path, data);
  }
  getResourcePath(f) {
    return URL.createObjectURL(new Blob([f.raw]));
  }
}
