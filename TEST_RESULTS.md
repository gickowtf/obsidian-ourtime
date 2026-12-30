# Prüfbericht für ourTime 0.1.5

## 0.1.5 · 30. Dezember 2026

- Alle 39 automatisierten Tests bestanden. Vorhandene Installationen erhalten die neuen Standardwerte. Ungültige Qualitätsstufen oder Schalterwerte führen zu einem Rückgriff auf diese Vorgaben.
- Der Offline-Test in Chromium mit simuliertem Obsidian-Host prüfte alle fünf Qualitätsstufen am JPEG-Encoder und beide Einstellungsoberflächen. Ein Bild mit 3.024 × 4.032 Pixeln behielt seine Auflösung bei und wurde bei aktivierter Begrenzung auf 1.536 × 2.048 Pixel verkleinert. Das kleine Testbild wurde nicht vergrößert.
- Die zusätzliche HEIC-Kopie und ein direkt importiertes JPEG stimmten bytegenau mit ihren Quellen überein. Bei der Konvertierung aus dem Vault entstand jeweils nur ein JPEG.
- TypeScript, Build und ESLint bestanden. Zwei lokale Builds erzeugten bytegleiche Plugin-Dateien. Die Tests umfassen keinen realen Mac, kein iPhone und keine produktive Synchronisation.

## 0.1.4 · 28. Dezember 2026

- Alle 37 automatisierten Tests bestanden. Neue Fälle prüfen die gemeinsame Zeit, unterschiedliche Personenkombinationen, Priorität, Wunschtermin, Wiederholung, Teilabschlüsse und Rücknahme.
- TypeScript, Build und ESLint mit den Obsidian-Regeln liefen fehlerfrei. Zwei Builds erzeugten bytegleiche Plugin-Dateien.
- Im simulierten Obsidian-Host in Chromium bestanden die Tests für die Oberfläche einschließlich der neuen Prioritätsauswahl, der Vorschlagstexte, der vorausgewählten Wiederholung und eines individuellen Folgeintervalls.
- Das Plugin las 16 Markdown-Dateien aus dem Test von Home Assistant 0.1.1. Das Modell der Integration las die vom Plugin gespeicherten Dateien und einen zusätzlichen Abschluss mit explizitem Serienende. Diese Tests nutzen einen YAML-Adapter und synthetische Daten.
- Der externe Community-Scan und Tests in einer produktiven Installation erfolgen separat.

## 0.1.3 · 28. Dezember 2026

- Alle 33 automatisierten Tests bestanden. Neue Fälle prüfen beschädigte Einstellungen, fehlerhaftes YAML und das Einlesen der fünf Datenordner ohne vaultweite Dateiliste.
- TypeScript-Prüfung und Build erfolgreich. Ein zweiter Build erzeugte eine bytegleiche main.js.
- Die empfohlenen Regeln von eslint-plugin-obsidianmd 0.6.0 fanden keine Fehler oder Warnungen in src, manifest.json, package.json und LICENSE. Auch die Quellcodeprüfung mit Version 0.4.2 lief fehlerfrei.
- Der Chromium-Test des Plugins im simulierten Obsidian-Host bestand bei 320, 390 und 1160 Pixeln. Er prüft zusätzlich den bisherigen Einstellungsdialog, die neuen durchsuchbaren Optionen, die Sprachumschaltung sowie die Navigation und Filterung im Dateidialog.
- Die Prüfung des echten Obsidian-Einstellungsdialogs auf verschiedenen Geräten und der externe Community-Scan erfolgen separat. Mindestversion 1.7.2, Datenformat 1.

## Bisheriger Prüfbericht für 0.1.2

## Automatisierte Prüfung

Linux, Node 24.24.0, TypeScript 5.9.3, Obsidian-Typdefinitionen 1.16.0, Chromium 141.0.7390.0. Erneuter Build aus dem entpackten Quellarchiv mit den bereits installierten Abhängigkeiten geprüft. Der Produktionsbuild enthält als einzige externe Modulreferenz obsidian. Der neu erzeugte Build von main.js ist bytegleich mit der Installationsfassung.

30 Tests für Fachlogik und Dateiverarbeitung erfolgreich. Die Browserprüfung lädt das kompilierte Plugin offline in einem simulierten Obsidian-Host. Sie prüft bei 320, 390 und 1160 Pixeln die Breite der sieben Bereiche. Die Bedienproben laufen bei 390 Pixeln. Die Host-Simulation verwendet einen In-Memory-Vault, eine YAML-Testbibliothek, vereinfachte Symbole und Modaldialoge. Ein externer Schreibvorgang wird durch ein simuliertes Vault-Ereignis gemeldet. Die Ergebnisse sind unten protokolliert.

## Offene Prüfungen vor dem Einsatz

Der echte Obsidian-Desktop konnte im isolierten Linux-Testsystem wegen einer blockierten lokalen Socket-Operation nicht gestartet werden. Weder realer Nextcloud-Abgleich noch Obsidian auf einem Mobilgerät, Windows oder macOS wurden getestet. Die deklarierte Mindestversion 1.6.0 ist ein Zielwert. Theme, Tastatur, Fotoauswahl und Hintergrundverhalten können vom Testaufbau abweichen.

- [ ] In einem Test-Vault auf dem Desktop aktivieren und Beispieldaten laden. Nach Neustart und Aus-/Einschalten des Plugins dieselben Einträge prüfen.
- [ ] Ein Profil archivieren, die Teilnehmer einer Gruppe ändern und im Journal die ursprüngliche Besetzung prüfen.
- [ ] Eine Idee über die Befehlspalette schnell anlegen, auf dem Smartphone bearbeiten und mit Foto abschließen. Tastatur und Hell-/Dunkelmodus prüfen.
- [ ] Eine wiederkehrende Idee für zwei Personen teilweise und anschließend vollständig abschließen. Es soll genau ein Folgetermin entstehen.
- [ ] Eine Kopie des Test-Vaults zwischen zwei eigenen Geräten nacheinander synchronisieren. Bilder, Markdown-Inhalte, Wochenfilter und Profile abgleichen.

## HEIC-Regression

Die Browserprüfung verifiziert echte JPEG-Bytes und dekodiert das Ergebnis. Zwei selbst erzeugte Farbverläufe in HEIC liegen unter tests. Der Test prüft die Farben des 10-Bit-Beispiels und die Abmessungen des 12-Megapixel-Hochformats. Bei der Korrektur eines bestehenden Verweises wird die ursprüngliche HEIF-Datei Byte für Byte verglichen. Weitere Fälle sind Profilbildauswahl und eine beschädigte Datei in einer Mehrfachauswahl. Der zusätzliche Mehrbildtest verwendet optional MULTI_HEIC mit einem lokalen Pfad zum libheif-Testbild https://github.com/strukturag/libheif/blob/master/examples/example.heic (1280 × 854). Dieses Fremdbild ist nicht im Paket enthalten. Der Test erfolgte ohne Zugriff auf private Aufnahmen oder einen echten Mac.

## Tests der Version 0.1.2

In der deutschen Oberfläche wurde eine Schachidee zweimal am selben Tag abgeschlossen. Die Liste enthielt eine offene Idee, der Verlauf zwei Erlebnisse. Teilabschlüsse, Rücknahme, ein optionales Anfangsdatum, Pause und Ende wurden durch Logiktests geprüft. Im Album wurden Bildseitenverhältnis und sichtbare Ränder des ersten Fotos bei 320, 390 und 1160 Pixeln für Hoch- und Querformat geprüft. Zusätzlich wurden beide Darstellungen bei 390 Pixeln visuell kontrolliert.

## Auszug aus dem letzten Testlauf

```text
✔ title-only inbox idea (2.432515ms)
✔ defaults and archived initiator (0.305094ms)
✔ manual choice survives initiator changes (0.159968ms)
✔ group overlap and archived members (0.186157ms)
✔ one occurrence in both perspectives (0.236638ms)
✔ one event closes a shared plan (0.172393ms)
✔ organizer excluded from aggregate (0.374842ms)
✔ estimate is not a measured duration (0.211276ms)
✔ partial attendance only leaves missing people (0.16729ms)
✔ partial attendance may end activity (5.129229ms)
✔ single next occurrence after two parts (0.822196ms)
✔ undo restores both people, keeps old photo references (0.153104ms)
✔ spontaneous entry does not close an existing idea (0.179427ms)
✔ rename and group change preserve recorded membership (0.11541ms)
✔ any, all and solo filters (0.062289ms)
✔ editing attendance updates counts (0.052657ms)
✔ month clamping, leap year and DST boundaries (0.209255ms)
✔ week starts, monthly range and inclusive filter (0.386322ms)
✔ paused, ended and over-budget ideas excluded (0.531136ms)
✔ one event cannot be saved for an obsolete cycle (0.296996ms)
✔ empty participant list rejected for history (0.260762ms)
✔ Markdown note body and YAML round trip (35.972237ms)
✔ invalid record and unknown schema not accepted (4.617841ms)
✔ unsafe paths rejected (0.366773ms)
✔ reload and changed note preserved (14.924465ms)
✔ sync duplicate and malformed file stay untouched (7.030783ms)
✔ one completion writes just one file and survives restart (3.462618ms)
✔ repeat on completion survives markdown and is ready twice on the same day (10.17604ms)
✔ partial repeat waits for the remaining participant, then resets the original list (0.191922ms)
✔ initial date only applies once, pause/end stay effective (0.151936ms)
ℹ tests 30
ℹ suites 0
ℹ pass 30
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 101.74615
PASS 390 px / all seven tabs
PASS 320 px / all seven tabs
PASS 1160 px / all seven tabs
PASS create, participant toggle, shared completion, album and undo
PASS German repeat selector, two same-day completions, one open idea and two journal entries
PASS profile, group, offline photo import, shared album and external update
PASS partial completion, spontaneous entry, English UI, no uncaught browser errors
PASS offline .HEIC conversion, JPEG signature, colour and dimensions in album
PASS repair legacy reference, original remains byte-identical
PASS HEIF from vault as profile image
PASS corrupt HEIC followed by valid HEIF in the same selection
PASS 12 MP portrait HEIC conversion
PASS primary frame of multi-image HEIC
PASS full first album image and no clipped edges, portrait at 320, 390 and 1160 px
PASS full first album image and no clipped edges, landscape at 320, 390 and 1160 px
```
