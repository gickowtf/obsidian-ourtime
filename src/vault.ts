import { photoDefaults } from "./locale";
import { heicFile, heicPath, toJpeg } from "./heic";
import {
  Vault,
  TFile,
  normalizePath,
  parseYaml,
  stringifyYaml,
} from "obsidian";
import { Entry, folders, id, priorities } from "./model";
import { validDay } from "./calendar";
const strings = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((x) => typeof x === "string" && x.length > 0);
function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function validRepeat(r: unknown) {
  return (
    r === null ||
    (record(r) &&
      (r.unit === "completion"
        ? r.every === undefined
        : typeof r.every === "number" &&
          typeof r.unit === "string" &&
          Number.isSafeInteger(r.every) &&
          r.every >= 1 &&
          r.every <= 999 &&
          ["day", "week", "month"].includes(r.unit)))
  );
}
export function valid(e: unknown): e is Entry {
  if (
    !record(e) ||
    e.schema !== 1 ||
    typeof e.id !== "string" ||
    !e.id ||
    typeof e.title !== "string" ||
    !e.title.trim() ||
    typeof e.created !== "string" ||
    !Number.isFinite(Date.parse(e.created)) ||
    typeof e.note !== "string"
  )
    return false;
  if (e.kind === "person")
    return (
      typeof e.archived === "boolean" &&
      typeof e.avatar === "string" &&
      typeof e.color === "string" &&
      typeof e.birth === "string" &&
      /^#[a-f0-9]{6}$/i.test(e.color) &&
      (e.birth === "" || validDay(e.birth))
    );
  if (e.kind === "category" || e.kind === "group")
    return (
      typeof e.archived === "boolean" &&
      (e.kind === "category" || strings(e.members))
    );
  if (
    !strings(e.files) ||
    typeof e.initiator !== "string" ||
    typeof e.category !== "string" ||
    !(
      e.minutes === null ||
      (typeof e.minutes === "number" &&
        Number.isSafeInteger(e.minutes) &&
        e.minutes > 0)
    )
  )
    return false;
  if (e.kind === "event")
    return (
      (e.nextRepeat === undefined || validRepeat(e.nextRepeat)) &&
      strings(e.people) &&
      e.people.length > 0 &&
      typeof e.at === "string" &&
      validDay(e.at.slice(0, 10)) &&
      /^.{10}T([01]\d|2[0-3]):[0-5]\d$/.test(e.at) &&
      typeof e.keep === "boolean" &&
      typeof e.voided === "boolean" &&
      typeof e.plan === "string" &&
      typeof e.cycle === "number" &&
      Number.isInteger(e.cycle) &&
      e.cycle >= 0
    );
  return (
    e.kind === "plan" &&
    strings(e.explicit) &&
    typeof e.self === "boolean" &&
    typeof e.state === "string" &&
    typeof e.wish === "string" &&
    ["open", "paused", "ended"].includes(e.state) &&
    (e.wish === "" || validDay(e.wish)) &&
    typeof e.place === "string" &&
    typeof e.time === "string" &&
    (e.priority === undefined || priorities.some((v) => v === e.priority)) &&
    (e.repeatFromCycle === undefined ||
      (typeof e.repeatFromCycle === "number" &&
        Number.isSafeInteger(e.repeatFromCycle) &&
        e.repeatFromCycle >= 0)) &&
    validRepeat(e.repeat)
  );
}
export function rootPath(s: string) {
  const p = s.trim().replace(/\\/g, "/");
  if (
    !p ||
    p
      .split("/")
      .some(
        (part) =>
          !part.trim() || part.startsWith(".") || /[<>:"|?*#[\]]/.test(part),
      )
  )
    throw Error("path");
  return normalizePath(p);
}
export function decode(raw: string): Entry {
  const m = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)$/.exec(raw);
  if (!m) throw Error("invalid");
  const header: unknown = parseYaml(m[1]);
  if (!record(header)) throw Error("invalid");
  const e: unknown = { ...header, note: m[2] };
  if (!valid(e)) throw Error("invalid");
  return e;
}
export function encode(entry: Entry) {
  if (!valid(entry)) throw Error("invalid");
  const { note, ...data } = entry;
  return "---\n" + stringifyYaml(data).trimEnd() + "\n---\n" + note;
}
type FileState = { row: Entry; raw: string; file: TFile };
export class Store {
  entries: Entry[] = [];
  issues: string[] = [];
  files = new Map<string, FileState>();
  private revision = 0;
  private cache = new Map<string, FileState>();
  constructor(
    public vault: Vault,
    public root: string,
    public notify: () => void,
    private readonly photoOptions: () => typeof photoDefaults = () =>
      photoDefaults,
  ) {}
  async refresh(force = false) {
    const revision = ++this.revision;
    const cache = new Map<string, FileState>(),
      index = new Map<string, FileState>(),
      issues: string[] = [],
      duplicates = new Set<string>();
    const list: TFile[] = [];
    for (const name of Object.values(folders)) {
      const dir = this.vault.getFolderByPath(this.root + "/" + name);
      for (const child of dir?.children ?? []) {
        if (child instanceof TFile && child.extension.toLowerCase() === "md")
          list.push(child);
      }
    }
    for (const file of list) {
      if (this.revision !== revision) return;
      try {
        const raw = force
          ? await this.vault.read(file)
          : await this.vault.cachedRead(file);
        const old = this.cache.get(file.path);
        const row = old?.raw === raw ? old.row : decode(raw);
        if (file.parent?.name !== folders[row.kind]) throw Error();
        const state = { row, file, raw };
        cache.set(file.path, state);
        const other = index.get(row.id);
        if (other || duplicates.has(row.id)) {
          if (other) issues.push(other.file.path);
          issues.push(file.path);
          duplicates.add(row.id);
          index.delete(row.id);
        } else index.set(row.id, state);
      } catch {
        issues.push(file.path);
      }
    }
    if (this.revision !== revision) return;
    const changed =
      this.files.size !== index.size ||
      [...index].some(
        ([key, state]) => this.files.get(key)?.row !== state.row,
      ) ||
      JSON.stringify(issues) !== JSON.stringify(this.issues);
    this.cache = cache;
    this.files = index;
    this.issues = issues;
    this.entries = [...index.values()].map((x) => x.row);
    if (changed) this.notify();
  }
  async ensure(dir: string) {
    let path = "";
    for (const part of rootPath(dir).split("/")) {
      path = path ? path + "/" + part : part;
      if (!this.vault.getAbstractFileByPath(path))
        await this.vault.createFolder(path);
    }
  }
  async attach(f: File) {
    const ext = f.name.split(".").pop()?.toLowerCase();
    if (heicFile(f)) {
      if (f.size > 64 * 1024 * 1024) throw Error("photoSize");
      const options = this.photoOptions();
      const raw = await f.arrayBuffer();
      const jpeg = await toJpeg(raw, options);
      if (!options.keepOriginal) return this.writeAttachment("jpg", jpeg);
      const stem = id();
      const originalExt =
        ext === "heif" ||
        (ext !== "heic" && f.type.toLowerCase().startsWith("image/heif"))
          ? "heif"
          : "heic";
      await this.writeAttachment(originalExt, raw, stem);
      try {
        return await this.writeAttachment("jpg", jpeg, stem);
      } catch {
        throw Error("originalSaved");
      }
    }
    if (
      !ext ||
      !["jpg", "jpeg", "png", "gif", "webp", "bmp", "avif", "pdf"].includes(ext)
    )
      throw Error("format");
    return this.writeAttachment(ext, await f.arrayBuffer());
  }
  async fromVault(path: string) {
    if (!heicPath(path)) return path;
    const file = this.vault.getFileByPath(path);
    if (!file) throw Error("missing");
    if (file.stat.size > 64 * 1024 * 1024) throw Error("photoSize");
    return this.writeAttachment(
      "jpg",
      await toJpeg(await this.vault.readBinary(file), this.photoOptions()),
    );
  }
  private async writeAttachment(ext: string, bytes: ArrayBuffer, stem = id()) {
    const dir = this.root + "/Attachments";
    await this.ensure(dir);
    return (await this.vault.createBinary(dir + "/" + stem + "." + ext, bytes))
      .path;
  }
  private writing = false;
  async save(row: Entry, original?: Entry) {
    if (this.writing) throw Error("changed");
    this.writing = true;
    try {
      const data = encode(row);
      const state = this.files.get(row.id);
      if (original) {
        if (!state || original !== state.row) throw Error("changed");
        // Atomic compare and replace prevents overwriting a newer synced note.
        await this.vault.process(state.file, (raw) => {
          if (raw !== state.raw) throw Error("changed");
          return data;
        });
      } else {
        if (state) throw Error("changed");
        const dir = this.root + "/" + folders[row.kind];
        await this.ensure(dir);
        const label =
          row.title
            .replace(/[^\p{L}\p{N} -]/gu, "")
            .trim()
            .slice(0, 46) || row.kind;
        await this.vault.create(
          dir + "/" + label + " - " + row.id.slice(0, 12) + ".md",
          data,
        );
      }
      await this.refresh();
    } finally {
      this.writing = false;
    }
  }
}
