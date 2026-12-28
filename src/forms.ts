import type OurTime from "./main";
import {
  Participation,
  Person,
  Plan,
  Moment,
  Unit,
  Repeat,
  priorities,
  id,
  planned,
  unique,
  initial,
  idea,
  journal,
  members,
  events,
} from "./model";
import { Translate } from "./locale";
import { stamp } from "./calendar";
import { complete, current, Occurrence } from "./activities";
import {
  Dialog,
  el,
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
function askRepeat(root: HTMLElement, t: Translate, initial: Repeat | null) {
  const panel = el(root, "fieldset", "ot-repeat");
  el(panel, "legend", "", t("again"));
  let choice = !initial
    ? "none"
    : initial.unit === "completion"
      ? "completion"
      : initial.every === 1 && initial.unit !== "day"
        ? initial.unit
        : "custom";
  const name = id();
  for (const [key, label] of [
    ["none", "stopHere"],
    ["completion", "nowAgain"],
    ["week", "weekAgain"],
    ["month", "monthAgain"],
    ["custom", "customAgain"],
  ] as const) {
    const row = el(panel, "label", "ot-check");
    const radio = el(row, "input");
    radio.type = "radio";
    radio.name = name;
    radio.value = key;
    radio.checked = key === choice;
    el(row, "span", "", t(label));
    radio.onchange = () => {
      choice = key;
      custom.hidden = key !== "custom";
    };
  }
  const custom = box(panel);
  const every = input(
    custom,
    t("every"),
    String(initial?.every ?? 1),
    "number",
  );
  every.max = "999";
  const unit = select(
    custom,
    t("repeat"),
    [
      ["day", t("day")],
      ["week", t("week")],
      ["month", t("month")],
    ],
    initial && initial.unit !== "completion" ? initial.unit : "day",
  );
  custom.hidden = choice !== "custom";
  return {
    panel,
    read(): Repeat | null {
      if (choice === "none") return null;
      if (choice === "completion") return { unit: "completion" };
      if (choice === "week" || choice === "month")
        return { unit: choice, every: 1 };
      return { unit: unit.value as Unit, every: Number(every.value) };
    },
  };
}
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
  const again = occ ? askRepeat(root, t, occ.repeat) : null;
  function showQuestion() {
    if (again) again.panel.hidden = keep.checked && !keep.parentElement!.hidden;
  }
  keep.onchange = showQuestion;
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
    showQuestion();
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
    const projected = current(entry, events(db));
    const priority = select(
      extra,
      t("priority"),
      priorities.map((key) => [key, t(key)]),
      entry.priority ?? "nice",
    );
    const place = input(extra, t("place"), entry.place),
      time = input(extra, t("time"), entry.time),
      wish = input(extra, t("wish"), projected.due, "date");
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
      projected.repeat?.unit ?? "",
    );
    const every = input(
      extra,
      t("every"),
      String(projected.repeat?.every ?? 1),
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
    planFields = () => {
      const repeat: Repeat | null =
        unit.value === "completion"
          ? { unit: "completion" }
          : unit.value
            ? { unit: unit.value as Unit, every: Number(every.value) }
            : null;
      const update =
        !!projected.cycle &&
        (wish.value !== projected.due ||
          repeat?.unit !== projected.repeat?.unit ||
          repeat?.every !== projected.repeat?.every);
      return {
        priority: priorities.find((key) => key === priority.value) ?? "nice",
        ...(update ? { repeatFromCycle: projected.cycle } : {}),
        place: place.value,
        time: time.value,
        wish: update || !projected.cycle ? wish.value : entry.wish,
        repeat: update || !projected.cycle ? repeat : entry.repeat,
      };
    };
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
          if (again) event.nextRepeat = again.read();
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
