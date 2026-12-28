import type OurTime from "./main";
import {
  Participation,
  Person,
  Plan,
  Moment,
  Unit,
  planned,
  unique,
  initial,
  idea,
  journal,
  members,
  events,
} from "./model";
import { stamp } from "./calendar";
import { complete, current, Occurrence } from "./activities";
import {
  Dialog,
  choices,
  box,
  btn,
  chips,
  check,
  heading,
  input,
  memo,
  select,
  section,
  sub,
  groups,
  attachments,
} from "./ui";
type Form = {
  old?: Plan | Moment;
  occ?: Occurrence;
  spontaneous?: boolean;
  ids?: string[];
};
export function form(
  p: OurTime,
  { old, occ, spontaneous, ids = [] }: Form = {},
) {
  const t = p.t,
    db = p.db,
    isEvent = !!(spontaneous || occ || old?.kind === "event");
  const m = new Dialog(
    p,
    t(
      occ
        ? "finish"
        : old
          ? isEvent
            ? "historyEdit"
            : "edit"
          : isEvent
            ? "newMoment"
            : "newIdea",
    ),
  );
  const root = m.root;
  if (old)
    btn(
      root,
      t("openNote"),
      async () => {
        const file = m.store.files.get(old.id)?.file;
        if (file) {
          m.close();
          await p.app.workspace.getLeaf("tab").openFile(file);
        }
      },
      "ot-link",
      "file-text",
    );
  const defaults = initial(db, p.cfg.initiator, p.cfg.self, ids);
  const entry =
    old ??
    (isEvent
      ? journal(
          stamp(),
          occ?.pending ?? planned(defaults),
          occ?.plan,
          occ?.cycle,
        )
      : idea(defaults));
  const state: Participation =
    entry.kind === "plan"
      ? { ...entry }
      : occ || old
        ? {
            initiator: entry.initiator,
            explicit: [...entry.people],
            self: false,
          }
        : defaults;
  const title = input(root, t("title"), entry.title);
  const who = db.filter(
    (e): e is Person =>
      e.kind === "person" &&
      (!e.archived ||
        planned(state).includes(e.id) ||
        state.initiator === e.id),
  );
  const owner = select(
    root,
    t("initiator"),
    [["", t("none")], ...choices(who)],
    state.initiator,
  );
  const automatic = check(root, t("self"), state.self, (v) => {
    state.self = v;
    render();
  });
  // A completion edits the actual set directly, never adding the organizer.
  automatic.parentElement!.hidden = !!(isEvent && (old || occ));
  automatic.disabled = !state.initiator;
  owner.onchange = () => {
    state.initiator = owner.value;
    automatic.disabled = !owner.value;
    if (!owner.value) {
      state.self = false;
      automatic.checked = false;
    }
    render();
  };
  heading(root, t(isEvent ? "actual" : "participants"));
  const people = box(root),
    groupRow = box(root);
  for (const g of groups(db))
    btn(
      groupRow,
      g.title,
      () => {
        state.explicit = unique([...state.explicit, ...members(g, db)]);
        render();
      },
      "",
      "users",
    );
  const preview = sub(root, "");
  // Only the latest cycle can be reopened while editing a completed event.
  const plan =
    old?.kind === "event"
      ? db.find((e): e is Plan => e.kind === "plan" && e.id === old.plan)
      : undefined;
  const prior = events(db).filter((e) => e.id !== old?.id);
  const target =
    occ ??
    (old?.kind === "event" &&
    plan &&
    !prior.some(
      (e) =>
        e.plan === plan.id &&
        (e.cycle > old.cycle || (e.cycle === old.cycle && !e.keep)),
    )
      ? current(plan, prior)
      : undefined);
  const keep = check(root, t("keep"), old?.kind === "event" && old.keep);
  const render = () => {
    const selected = planned(state);
    chips(people, who, selected, (v) => {
      const removed = selected.find((id) => !v.includes(id));
      if (removed && removed === state.initiator) {
        state.self = false;
        automatic.checked = false;
      }
      state.explicit = removed
        ? state.explicit.filter((id) => id !== removed)
        : unique([
            ...state.explicit,
            ...v.filter((id) => !selected.includes(id)),
          ]);
      render();
    });
    preview.textContent = who.length
      ? selected.map((id) => p.labelOf(id)).join(" · ") || t("unassigned")
      : t("noPeople");
    keep.parentElement!.hidden =
      !target || !target.pending.some((id) => !selected.includes(id));
  };
  render();
  const extra = isEvent ? root : section(root, t("more"));
  const when =
    entry.kind === "event"
      ? input(extra, t("at"), entry.at, "datetime-local")
      : null;
  const minutes = input(
    extra,
    t(isEvent ? "minutes" : "estimate"),
    entry.minutes?.toString(),
    "number",
  );
  const category = select(
    extra,
    t("category"),
    [
      ["", t("other")],
      ...choices(
        db.filter(
          (e) =>
            e.kind === "category" && (!e.archived || e.id === entry.category),
        ),
      ),
    ],
    entry.category,
  );
  const note = memo(extra, t(isEvent ? "note" : "description"), entry.note);
  let planFields = () => ({});
  if (entry.kind === "plan") {
    const place = input(extra, t("place"), entry.place),
      time = input(extra, t("time"), entry.time),
      wish = input(extra, t("wish"), entry.wish, "date");
    const unit = select(
      extra,
      t("repeat"),
      [
        ["", t("once")],
        ["completion", t("completion")],
        ["day", t("day")],
        ["week", t("week")],
        ["month", t("month")],
      ],
      entry.repeat?.unit ?? "",
    );
    const every = input(
      extra,
      t("every"),
      String(entry.repeat?.every ?? 1),
      "number",
    );
    every.max = "999";
    const explanation = sub(extra, t("completionHelp"));
    function updateInterval() {
      const instant = unit.value === "completion";
      every.parentElement!.hidden = !unit.value || instant;
      explanation.hidden = !instant;
    }
    unit.onchange = updateInterval;
    updateInterval();
    planFields = () => ({
      place: place.value,
      time: time.value,
      wish: wish.value,
      repeat:
        unit.value === "completion"
          ? { unit: "completion" as const }
          : unit.value
            ? { unit: unit.value as Unit, every: Number(every.value) }
            : null,
    });
  }
  const files = [...entry.files];
  attachments(m, section(extra, t("files") + " (" + files.length + ")"), files);
  m.buttons(
    async () => {
      const common = {
        title: title.value.trim(),
        initiator: state.initiator,
        category: category.value,
        minutes: minutes.value ? Number(minutes.value) : null,
        note: note.value,
        files,
      };
      if (entry.kind === "plan") {
        if (
          old?.kind === "plan" &&
          current(old, events(p.db)).part &&
          !current({ ...old, ...state }, events(p.db)).pending.length
        )
          throw Error("partialEdit");
        await p.store.save(
          { ...entry, ...state, ...common, ...planFields() },
          old,
        );
      } else {
        const people = planned(state);
        if (!people.length) throw Error("required");
        let event = { ...entry, ...common, at: when!.value, people };
        if (occ) {
          const refreshed = current(occ.plan, events(p.db));
          if (
            !p.db.includes(occ.plan) ||
            refreshed.done ||
            refreshed.cycle !== occ.cycle ||
            JSON.stringify(refreshed.pending) !== JSON.stringify(occ.pending)
          )
            throw Error("stale");
          event = complete(refreshed, event, keep.checked);
        }
        if (
          !occ &&
          target &&
          target.plan.state === "open" &&
          event.cycle === target.cycle
        )
          event = complete(target, event, keep.checked);
        await p.store.save(event, old);
      }
    },
    occ ? "finish" : "save",
  );
  if (!old && !occ) title.focus();
}
