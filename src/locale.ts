const words = {
  photoSettings: ["Fotos & Erinnerungen", "Photos & memories"],
  jpegQuality: ["JPEG-Qualität", "JPEG quality"],
  qualityHelp: [
    "Gilt für neue HEIC- und HEIF-Konvertierungen. Auch bei 100 % bleibt JPEG verlustbehaftet.",
    "Applies to new HEIC and HEIF conversions. JPEG is still lossy at 100%.",
  ],
  fullResolution: ["Originalauflösung beibehalten", "Keep original resolution"],
  resolutionHelp: [
    "Wenn du diese Option ausschaltest, hat die längere Seite höchstens 2.048 Pixel.",
    "When off, the longer edge is limited to 2,048 pixels.",
  ],
  keepOriginal: [
    "HEIC- oder HEIF-Original zusätzlich im Vault speichern",
    "Also save the HEIC or HEIF original in the vault",
  ],
  originalHelp: [
    "Nur beim Dateiimport. Das Original kann Standortdaten enthalten und wird mit dem Vault synchronisiert. Vorhandene Vault-Dateien bleiben an ihrem Ort.",
    "Only for file imports. Originals can contain location data and sync with the vault. Files already in the vault stay in place.",
  ],
  quality70: ["Speicherplatz sparen", "Save space"],
  quality80: ["Kompakt", "Compact"],
  quality90: ["Ausgewogen", "Balanced"],
  quality95: ["Sehr hohe Qualität", "Very high quality"],
  quality100: ["Maximale Qualität", "Maximum quality"],
  originalSaved: [
    "Das Original wurde gespeichert, die JPEG-Kopie konnte nicht gespeichert werden.",
    "The original was saved, but the JPEG copy could not be saved.",
  ],
  priority: ["Priorität", "Priority"],
  someday: ["💭 Irgendwann", "💭 Someday"],
  nice: ["🙂 Wäre schön", "🙂 Would be nice"],
  heart: ["❤️ Liegt mir am Herzen", "❤️ Close to my heart"],
  promised: ["⭐ Versprochen", "⭐ Promised"],
  again: ["Möchtet ihr das wiederholen?", "Would you like to do this again?"],
  stopHere: ["Nein, einmaliges Erlebnis", "No, just this once"],
  nowAgain: ["Ja, direkt wieder vormerken", "Yes, put it back on the list"],
  weekAgain: ["Ja, in einer Woche", "Yes, in a week"],
  monthAgain: ["Ja, in einem Monat", "Yes, in a month"],
  customAgain: ["Individuell …", "Custom …"],
  openToday: ["Seit heute offen", "Open since today"],
  openOne: ["Seit einem Tag offen", "Open for one day"],
  openDays: ["Seit # Tagen offen", "Open for # days"],
  lastWith: ["Letzte gemeinsame Aktivität mit @", "Last activity with @"],
  lastSolo: ["Letzte Auszeit für @", "Last solo activity for @"],
  noJoint: [
    "Noch kein gemeinsames Erlebnis mit @ erfasst",
    "No activity with @ logged yet",
  ],
  noSolo: [
    "Noch keine Auszeit für @ erfasst",
    "No solo activity for @ logged yet",
  ],
  todayLower: ["heute", "today"],
  yesterdayLower: ["gestern", "yesterday"],
  pastDays: ["vor # Tagen", "# days ago"],
  inOne: ["morgen", "tomorrow"],
  inDays: ["in # Tagen", "in # days"],
  nextDate: ["Nächster Termin", "Next date"],
  convert: ["Als JPEG übernehmen", "Convert to JPEG"],
  converting: [
    "Foto wird lokal in JPEG umgewandelt …",
    "Converting photo to JPEG locally …",
  ],
  heicHelp: [
    "HEIC und HEIF werden beim Import lokal als JPEG gespeichert. Das Original bleibt unverändert.",
    "HEIC and HEIF are imported as local JPEG copies. The original stays unchanged.",
  ],
  heicError: [
    "Foto konnte nicht umgewandelt werden. Bitte als JPEG exportieren und erneut auswählen.",
    "Could not convert this photo. Export it as JPEG and try again.",
  ],
  photoSize: [
    "Foto zu groß. Bitte zuerst als kleineres JPEG exportieren.",
    "Photo too large. Export a smaller JPEG first.",
  ],
  oldPhoto: [
    "HEIC · Zum Umwandeln den Eintrag bearbeiten",
    "HEIC · Edit the entry to convert",
  ],
  partialEdit: [
    "Bitte zuerst den offenen Teil abschließen oder den letzten Teilabschluss zurücknehmen.",
    "Finish the pending part or undo the last partial completion first.",
  ],
  oneWeek: ["Woche", "week"],
  oneDay: ["Tag", "day"],
  oneMonth: ["Monat", "month"],
  today: ["Heute", "Today"],
  people: ["Personen", "People"],
  ideas: ["Ideen", "Ideas"],
  history: ["Verlauf", "History"],
  stats: ["Statistik", "Insights"],
  album: ["Album", "Album"],
  settings: ["Einstellungen", "Settings"],
  family: ["Gesamte Familie", "Whole family"],
  mine: ["Meine Perspektive", "My perspective"],
  scope: ["Perspektive", "Perspective"],
  group: ["Gruppe", "Group"],
  person: ["Person", "Person"],
  category: ["Kategorie", "Category"],
  groups: ["Gruppen", "Groups"],
  categories: ["Kategorien", "Categories"],
  newIdea: ["Neue Idee", "New idea"],
  newMoment: ["Erlebnis festhalten", "Log moment"],
  title: ["Titel", "Title"],
  name: ["Name", "Name"],
  initiator: ["Initiator", "Initiator"],
  self: ["Selbst teilnehmen", "Include initiator"],
  participants: ["Teilnehmer", "Participants"],
  actual: ["Wer war dabei?", "Who joined?"],
  noPeople: [
    "Lege unter Personen dein erstes Profil an.",
    "Create your first profile under People.",
  ],
  more: ["Weitere Angaben", "More details"],
  save: ["Speichern", "Save"],
  cancel: ["Abbrechen", "Cancel"],
  edit: ["Bearbeiten", "Edit"],
  done: ["Erledigt", "Done"],
  finish: ["Abschließen", "Complete"],
  note: ["Notiz", "Note"],
  description: ["Beschreibung", "Description"],
  estimate: ["Geschätzte Minuten", "Estimated minutes"],
  minutes: ["Tatsächliche Minuten", "Actual minutes"],
  place: ["Ort", "Place"],
  time: ["Tageszeit", "Time of day"],
  wish: ["Wunschtermin", "Preferred date"],
  repeat: ["Wiederholung", "Repeat"],
  every: ["Intervall", "Interval"],
  day: ["Tage", "Days"],
  week: ["Wochen", "Weeks"],
  month: ["Monate", "Months"],
  once: ["Einmalig", "Once"],
  completion: ["Nach Abschluss", "After completion"],
  completionHelp: [
    "Nach jedem Abschluss ist die Idee sofort wieder offen. Jedes Erlebnis zählt einzeln.",
    "Available again as soon as you finish. Each moment counts separately.",
  ],
  at: ["Wann?", "When?"],
  keep: ["Für fehlende Personen offen lassen", "Keep open for absent people"],
  archive: ["Archivieren", "Archive"],
  archived: ["Archiviert", "Archived"],
  restore: ["Reaktivieren", "Restore"],
  pause: ["Pausieren", "Pause"],
  resume: ["Fortsetzen", "Resume"],
  end: ["Beenden", "End"],
  ended: ["Beendet", "Ended"],
  paused: ["Pausiert", "Paused"],
  undo: ["Abschluss rückgängig", "Undo completion"],
  confirm: ["Bestätigen", "Confirm"],
  undoText: [
    "Dieser Eintrag wird aus Verlauf und Statistik entfernt. Die Datei bleibt erhalten.",
    "Remove this entry from history and insights. Its file will be retained.",
  ],
  last: ["Zuletzt", "Last"],
  open: ["Offen", "Open"],
  unassigned: ["Ohne Zuordnung", "Unassigned"],
  later: ["Demnächst", "Upcoming"],
  birth: ["Geburtstag", "Birthday"],
  color: ["Farbe", "Color"],
  avatar: ["Profilbild", "Profile picture"],
  files: ["Fotos und Dateien", "Photos and files"],
  addFile: ["Datei importieren", "Import file"],
  choose: ["Aus dem Vault", "From vault"],
  remove: ["Entfernen", "Remove"],
  empty: ["Keine passenden Einträge.", "No matching entries."],
  select: ["Auswählen", "Select"],
  weekNow: ["Diese Woche", "This week"],
  monthNow: ["Dieser Monat", "This month"],
  allTime: ["Gesamter Zeitraum", "All time"],
  custom: ["Eigener Zeitraum", "Custom range"],
  from: ["Von", "From"],
  to: ["Bis", "To"],
  period: ["Zeitraum", "Period"],
  all: ["Alle ausgewählten", "All selected"],
  any: ["Mindestens eine", "At least one"],
  solo: ["Allein", "Solo"],
  additional: ["Mit weiteren Personen filtern", "Filter by more people"],
  total: ["Erlebnisse", "Moments"],
  recorded: ["mit Zeitangabe", "with duration"],
  trend: ["Verlauf nach", "Trend by"],
  recent: ["Letzte Erlebnisse", "Recent moments"],
  suggest: ["Was passt heute?", "What fits today?"],
  budget: ["Zeit verfügbar", "Time available"],
  anyTime: ["Beliebig", "Any"],
  moreRows: ["Mehr anzeigen", "Show more"],
  language: ["Sprache", "Language"],
  path: ["Vault-Ordner", "Vault folder"],
  pathHelp: [
    "Ein Wechsel verschiebt keine Dateien. Bestehende Daten bleiben im bisherigen Ordner.",
    "Changing folders leaves existing files in their original location.",
  ],
  home: ["Startansicht", "Start view"],
  me: ["Meine Person", "My profile"],
  defaultInit: ["Standardinitiator", "Default initiator"],
  defaults: ["Selbst teilnehmen als Standard", "Include initiator by default"],
  start: ["Wochenbeginn", "Start of week"],
  mon: ["Montag", "Monday"],
  sun: ["Sonntag", "Sunday"],
  recommend: ["Vorschläge anzeigen", "Show suggestions"],
  age: ["Gewicht für ältere Ideen", "Weight for older ideas"],
  gap: [
    "Gewicht für die Zeit seit der letzten gemeinsamen Aktivität",
    "Weight for time since last shared activity",
  ],
  demo: [
    "Beispiele im leeren Ordner anlegen",
    "Create examples in empty folder",
  ],
  pathError: [
    "Bitte einen gültigen Vault-Ordner angeben.",
    "Enter a valid vault folder.",
  ],
  invalid: [
    "Bitte prüfe Titel, Datum und Eingaben.",
    "Please check the title, date and other fields.",
  ],
  changed: [
    "Daten geändert. Bitte erneut öffnen und prüfen.",
    "Data changed. Reopen and check.",
  ],
  format: ["Dateiformat nicht unterstützt.", "Unsupported file type."],
  error: ["Speichern fehlgeschlagen", "Could not save"],
  issues: [
    "Ungültige oder doppelte Dateien wurden übersprungen",
    "Skipped invalid or duplicate files",
  ],
  required: [
    "Wähle mindestens eine Person aus.",
    "Select at least one person.",
  ],
  overview: ["Übersicht", "Overview"],
  dateError: ["Bitte Zeitraum prüfen.", "Check date range."],
  filter: ["Filter", "Filters"],
  next: ["Nächster Termin", "Next date"],
  onlyOpen: ["Offene Ideen", "Open ideas"],
  historyEdit: ["Erlebnis bearbeiten", "Edit moment"],
  added: ["Gespeichert", "Saved"],
  other: ["Ohne Kategorie", "Uncategorized"],
  moreInfo: ["Details", "Details"],
  series: ["Serie", "Series"],
  demoConfirm: [
    "Beispieldaten im aktuellen Ordner speichern?",
    "Save examples to the current folder?",
  ],
  none: ["Keine Auswahl", "None"],
  laterUndo: [
    "Bitte zuerst den jüngsten Abschluss der Serie zurücknehmen.",
    "Undo the latest completion in the series first.",
  ],
  missing: ["Nicht gefunden", "Not found"],
  noPhotos: ["Noch keine Fotos oder Notizen.", "No photos or notes yet."],
  clear: ["Zurücksetzen", "Reset"],
  add: ["Hinzufügen", "Add"],
  active: ["Aktiv", "Active"],
  joint: ["Gemeinsam mit", "Together with"],
  otherPeople: ["Weitere Personen", "Other people"],
  when: ["Zeit & Ort", "Time and place"],
  members: ["Mitglieder", "Members"],
  selectGroup: ["Gruppe hinzufügen", "Add group"],
  openNote: ["Markdown öffnen", "Open Markdown"],
  newPerson: ["Person anlegen", "Add person"],
  newGroup: ["Gruppe anlegen", "Add group"],
  newCat: ["Kategorie anlegen", "Add category"],
  ready: ["Für heute", "For today"],
  withTime: ["Erfasste Zeit", "Time logged"],
  demoWarning: [
    "Beispiele brauchen einen leeren Ordner.",
    "Examples require an empty folder.",
  ],
  fileWarning: [
    "Importierte Dateien bleiben auch bei Abbruch im Vault.",
    "Imported files stay in the vault even if you cancel.",
  ],
  overviewCmd: ["Übersicht öffnen", "Open dashboard"],
  stale: [
    "Bitte den Dialog neu öffnen. Die Aktivität hat sich geändert.",
    "Reopen the dialog. The activity changed.",
  ],
  unavailable: ["Nicht verfügbar", "Unavailable"],
  find: ["Suchen", "Search"],
  browseRoot: ["Vault öffnen", "Browse vault"],
  parentDir: ["Übergeordneter Ordner", "Parent folder"],
  fileFilter: ["In diesem Ordner suchen", "Search this folder"],
  jointLast: ["Zuletzt gemeinsam", "Last together"],
  selection: ["Auswahl", "Selection"],
  replace: ["Profilbild entfernen", "Remove profile picture"],
} as const;
export type Key = keyof typeof words;
export type Translate = (key: Key) => string;
export const translate =
  (lang: string): Translate =>
  (key) =>
    words[key][lang === "en" ? 1 : 0];
export const tabs = [
  "today",
  "people",
  "ideas",
  "history",
  "stats",
  "album",
  "settings",
] as const;
export type Page = (typeof tabs)[number];
export const jpegQualities = [70, 80, 90, 95, 100] as const;
export const photoDefaults = {
  jpegQuality: 100,
  fullResolution: true,
  keepOriginal: false,
};
export const defaults = {
  ...photoDefaults,
  root: "ourTime",
  lang: "de",
  home: "today" as Page,
  me: "",
  initiator: "",
  self: true,
  start: 1,
  period: "week",
  recommend: true,
  age: 1,
  gap: 4,
};

// Only import recognized fields. Keep older settings files usable when a field is invalid.
export function readOptions(value: unknown): typeof defaults {
  const cfg = { ...defaults };
  if (!value || typeof value !== "object" || Array.isArray(value)) return cfg;
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    switch (k) {
      case "lang":
        if (v === "en" || v === "de") cfg.lang = v;
        break;
      case "home":
        cfg.home = tabs.find((page) => page === v) ?? defaults.home;
        break;
      case "period":
        if (v === "week" || v === "month" || v === "all") cfg.period = v;
        break;
      case "root":
      case "me":
      case "initiator":
        if (typeof v === "string") cfg[k] = v;
        break;
      case "jpegQuality":
        if (typeof v === "number" && jpegQualities.some((n) => n === v))
          cfg.jpegQuality = v;
        break;
      case "fullResolution":
      case "keepOriginal":
      case "self":
      case "recommend":
        if (typeof v === "boolean") cfg[k] = v;
        break;
      case "start":
        if (v === 0 || v === 1) cfg.start = v;
        break;
      case "age":
      case "gap":
        if (typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 5)
          cfg[k] = v;
        break;
    }
  }
  return cfg;
}
