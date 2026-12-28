import type OurTime from "./main";
import { Person, Group, Category, active, base, unique } from "./model";
import {
  Dialog,
  attachments,
  input,
  check,
  memo,
  heading,
  box,
  chips,
} from "./ui";
export function profile(
  p: OurTime,
  kind: "person" | "category" | "group",
  old?: Person | Category | Group,
) {
  const t = p.t,
    m = new Dialog(p, t(kind)),
    root = m.root;
  const name = input(root, t("name"), old?.title);
  let fields: () => Person | Group | Category;
  const common = () => ({
    ...(old ?? base()),
    title: name.value.trim(),
    archived: archived.checked,
    note: description.value,
  });
  if (kind === "person") {
    const person = old?.kind === "person" ? old : undefined;
    const color = input(root, t("color"), person?.color ?? "#51887a", "color"),
      birth = input(root, t("birth"), person?.birth, "date");
    const avatar = person?.avatar ? [person.avatar] : [];
    heading(root, t("avatar"));
    attachments(m, root, avatar, true);
    fields = () => ({
      ...common(),
      kind: "person",
      color: color.value,
      birth: birth.value,
      avatar: avatar[0] ?? "",
    });
  } else if (kind === "group") {
    let ids = old?.kind === "group" ? old.members : [];
    heading(root, t("members"));
    chips(box(root), active(p.db), ids, (v) => (ids = v));
    fields = () => ({ ...common(), kind: "group", members: unique(ids) });
  } else fields = () => ({ ...common(), kind: "category" });
  const description = memo(root, t("description"), old?.note ?? "");
  const archived = check(root, t("archived"), old?.archived ?? false);
  m.buttons(async () => {
    await p.store.save(fields(), old);
  });
  name.focus();
}
