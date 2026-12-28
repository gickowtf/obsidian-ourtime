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
export class PluginSettingTab {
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
export class TestVault {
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
    this.files.set(path, { dir: true, path });
  }
  create(path, raw) {
    if (this.files.has(path)) throw Error("exists");
    const a = path.split("/"),
      name = a.pop();
    const f = {
      path,
      raw,
      stat: { size: raw.byteLength ?? raw.length },
      name,
      extension: name.split(".").pop(),
      parent: { path: a.join("/"), name: a.at(-1) },
    };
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
