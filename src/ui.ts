import { heicFile, heicPath } from "./heic";
import { Modal, setIcon, Notice, TFolder, TFile } from "obsidian";
import type OurTime from "./main";
import { Key, Translate } from "./locale";
import { Entry, Group, Person, unique } from "./model";
export type Options = [string, string][];
export const choices = (rows: Entry[]): Options =>
  rows.map((e) => [e.id, e.title]);
export function el<K extends keyof HTMLElementTagNameMap>(
  p: HTMLElement,
  k: K,
  cls = "",
  text = "",
) {
  const node = p.createEl(k);
  if (cls) node.className = cls;
  node.textContent = text;
  return node;
}
export const box = (p: HTMLElement, cls = "ot-row", text = "") =>
  el(p, "div", cls, text);
export const sub = (p: HTMLElement, text: string) =>
  el(p, "div", "ot-muted", text);
export const heading = (p: HTMLElement, text: string) =>
  el(p, "h3", "ot-heading", text);
export const section = (p: HTMLElement, text: string) => {
  const d = el(p, "details", "ot-details");
  el(d, "summary", "", text);
  return d;
};
export function btn(
  p: HTMLElement,
  text: string,
  run: () => unknown,
  cls = "",
  icon = "",
) {
  const b = el(p, "button", cls);
  b.type = "button";
  b.setAttribute("aria-label", text);
  b.title = text;
  if (icon) setIcon(el(b, "span", "ot-icon"), icon);
  if (!cls.includes("ot-square")) el(b, "span", "", text);
  b.onclick = () => {
    void Promise.resolve()
      .then(run)
      .catch((e) => new Notice(String(e)));
  };
  return b;
}
export const lbl = (p: HTMLElement, text: string) => {
  const l = el(p, "label", "ot-label");
  el(l, "span", "", text);
  return l;
};
export function input(p: HTMLElement, text: string, value = "", type = "text") {
  const i = el(lbl(p, text), "input");
  i.type = type;
  i.value = value;
  if (type === "number") i.min = "1";
  return i;
}
export function memo(p: HTMLElement, text: string, value: string) {
  const i = el(lbl(p, text), "textarea");
  i.rows = 3;
  i.value = value;
  return i;
}
export function select(
  p: HTMLElement,
  text: string,
  options: Options,
  value: string,
  change?: (v: string) => void,
) {
  const s = el(lbl(p, text), "select");
  for (const [id, title] of options) el(s, "option", "", title).value = id;
  s.value = value;
  s.onchange = () => change?.(s.value);
  return s;
}
export function check(
  p: HTMLElement,
  text: string,
  value: boolean,
  change?: (v: boolean) => void,
) {
  const l = el(p, "label", "ot-check");
  const c = el(l, "input");
  c.type = "checkbox";
  c.checked = value;
  el(l, "span", "", text);
  c.onchange = () => change?.(c.checked);
  return c;
}
export function chips(
  p: HTMLElement,
  who: Person[],
  ids: string[],
  onchange: (ids: string[]) => void,
) {
  const redraw = () => {
    p.replaceChildren();
    for (const person of who) {
      const chosen = ids.includes(person.id);
      const b = btn(
        p,
        person.title,
        () => {
          ids = chosen
            ? ids.filter((x) => x !== person.id)
            : unique([...ids, person.id]);
          redraw();
          onchange(ids);
        },
        "ot-chip" + (chosen ? " is-on" : ""),
        chosen ? "check" : "",
      );
      b.setAttribute("aria-pressed", String(chosen));
      b.style.setProperty("--ot-color", person.color);
    }
  };
  redraw();
}
export class Dialog extends Modal {
  root: HTMLElement;
  t: Translate;
  store;
  private busy = false;
  constructor(
    public plugin: OurTime,
    title: string,
  ) {
    super(plugin.app);
    this.t = plugin.t;
    this.store = plugin.store;
    this.setTitle(title);
    this.modalEl.classList.add("ot-modal");
    this.root = box(this.contentEl, "ot ot-dialog");
  }
  buttons(run: () => Promise<void>, key: Key = "save") {
    const row = box(this.root, "ot-row ot-footer");
    btn(row, this.t("cancel"), () => this.close());
    const save = btn(
      row,
      this.t(key),
      async () => {
        if (this.busy) return;
        this.busy = true;
        save.disabled = true;
        try {
          if (this.store !== this.plugin.store) throw Error("changed");
          await run();
          this.close();
        } catch (err) {
          const msg = String((err as Error).message);
          new Notice(
            [
              "partialEdit",
              "required",
              "invalid",
              "changed",
              "stale",
              "pathError",
              "demoWarning",
              "laterUndo",
              "format",
            ].includes(msg)
              ? this.t(msg as Key)
              : this.t("error") + " · " + msg,
          );
        } finally {
          this.busy = false;
          save.disabled = false;
        }
      },
      "mod-cta",
      "check",
    );
    this.root.onkeydown = (e) => {
      if (
        e.key === "Enter" &&
        !e.isComposing &&
        (e.target as HTMLElement).tagName === "INPUT" &&
        (e.target as HTMLInputElement).type === "text"
      ) {
        e.preventDefault();
        save.click();
      }
    };
    this.open();
  }
}
export function confirm(p: OurTime, text: string, run: () => Promise<void>) {
  const modal = new Dialog(p, p.t("confirm"));
  el(modal.root, "p", "", text);
  modal.buttons(run, "confirm");
}
export function groups(db: Entry[]) {
  return db.filter((e): e is Group => e.kind === "group" && !e.archived);
}
export function attachment(
  p: OurTime,
  root: HTMLElement,
  path: string,
  avatar = false,
) {
  const f = p.app.vault.getFileByPath(path);
  if (!f) {
    sub(root, p.t("missing") + " · " + path);
    return;
  }
  if (heicPath(path)) {
    sub(root, p.t("oldPhoto"));
    return;
  }
  const open = () => p.app.workspace.getLeaf("tab").openFile(f);
  if (/\.(png|jpe?g|gif|webp|bmp|avif)$/i.test(path)) {
    const b = btn(root, path, open, "ot-square ot-imgbtn");
    const image = el(b, "img", avatar ? "ot-avatar" : "ot-photo");
    image.loading = "lazy";
    image.alt = f.name;
    image.src = p.app.vault.getResourcePath(f);
  } else btn(root, f.name, open, "", "file");
}
export function attachments(
  m: Dialog,
  root: HTMLElement,
  paths: string[],
  single = false,
) {
  const p = m.plugin,
    t = p.t,
    preview = box(root, "ot-row"),
    controls = box(root);
  const render = () => {
    preview.replaceChildren();
    for (const path of paths) {
      const cell = box(preview, "ot-preview");
      if (heicPath(path)) {
        btn(
          cell,
          t("convert"),
          () =>
            run(async () => {
              const converted = await m.store.fromVault(path);
              const index = paths.indexOf(path);
              if (index >= 0) paths[index] = converted;
              render();
            }, true),
          "",
          "image",
        );
      } else attachment(p, cell, path, single);
      btn(
        cell,
        t("remove"),
        () => {
          paths.splice(paths.indexOf(path), 1);
          render();
        },
        "ot-square",
        "x",
      );
    }
  };
  const add = (path: string) => {
    if (single) paths.length = 0;
    if (!paths.includes(path)) paths.push(path);
    render();
  };
  const file = el(controls, "input");
  file.type = "file";
  file.hidden = true;
  file.multiple = !single;
  file.accept =
    "image/png,image/jpeg,image/webp,image/gif,image/avif,image/heic,image/heif,.heic,.heif" +
    (single ? "" : ",application/pdf");
  const status = sub(root, "");
  status.setAttribute("role", "status");
  let busy = false;
  const warn = (e: unknown) => {
    const code = e instanceof Error ? e.message : "";
    new Notice(
      ["heicError", "originalSaved", "photoSize", "format", "missing"].includes(
        code,
      )
        ? t(code as Key)
        : t("error") + " · " + String(e),
    );
  };
  async function run(action: () => Promise<void>, converting: boolean) {
    if (busy) return;
    busy = true;
    const save = m.root.querySelector<HTMLButtonElement>(".ot-footer .mod-cta");
    if (save) save.disabled = true;
    controls.inert = true;
    preview.inert = true;
    status.textContent = converting ? t("converting") : "";
    try {
      await action();
    } catch (e) {
      warn(e);
    } finally {
      controls.inert = false;
      preview.inert = false;
      busy = false;
      status.textContent = "";
      if (save) save.disabled = false;
    }
  }
  btn(controls, t("addFile"), () => file.click(), "", "upload");
  file.onchange = async () => {
    const batch = Array.from(file.files ?? []);
    file.value = "";
    await run(async () => {
      // Serial processing avoids holding several decoded photos in memory.
      for (const f of batch) {
        try {
          add(await m.store.attach(f));
        } catch (e) {
          warn(e);
        }
      }
    }, batch.some(heicFile));
  };
  btn(
    controls,
    t("choose"),
    () => {
      const d = new Dialog(p, t("choose")),
        navigation = box(d.root),
        query = input(d.root, t("fileFilter")),
        list = box(d.root, "ot-list");
      const vault = p.app.vault;
      // Open one folder at a time. Never index the user's entire vault.
      let folder = vault.getFolderByPath(m.store.root + "/Attachments");
      const supported = single
        ? /^(png|jpe?g|gif|webp|avif|hei[cf]|bmp)$/i
        : /^(png|jpe?g|gif|webp|avif|hei[cf]|bmp|pdf)$/i;
      const enter = (next: TFolder) => {
        folder = next;
        query.value = "";
        show();
      };
      const show = () => {
        list.replaceChildren();
        navigation.replaceChildren();
        if (folder) sub(navigation, folder.path);
        const parent = folder?.parent;
        if (parent)
          btn(navigation, t("parentDir"), () => enter(parent), "", "arrow-up");
        if (!folder || parent)
          btn(
            navigation,
            t("browseRoot"),
            () => enter(vault.getRoot()),
            "",
            "folder",
          );
        const search = query.value.trim().toLowerCase();
        const matches = (folder?.children ?? [])
          .filter(
            (f) =>
              f.name.toLowerCase().includes(search) &&
              (f instanceof TFolder ||
                (f instanceof TFile && supported.test(f.extension))),
          )
          .sort(
            (a, b) =>
              Number(b instanceof TFolder) - Number(a instanceof TFolder) ||
              a.name.localeCompare(b.name),
          );
        let offset = 0;
        const more = () => {
          for (const f of matches.slice(offset, offset + 100)) {
            if (f instanceof TFolder)
              btn(list, f.name, () => enter(f), "", "folder");
            else
              btn(list, f.path, () => {
                d.close();
                return run(
                  async () => add(await m.store.fromVault(f.path)),
                  heicPath(f.path),
                );
              });
          }
          offset += 100;
          if (matches.length > offset) {
            const next = btn(list, t("moreRows"), () => {
              next.remove();
              more();
            });
          }
        };
        more();
        if (!matches.length) sub(list, t("empty"));
      };
      query.oninput = show;
      show();
      d.open();
    },
    "",
    "folder",
  );
  sub(root, t("heicHelp"));
  sub(root, t("fileWarning"));
  render();
}
