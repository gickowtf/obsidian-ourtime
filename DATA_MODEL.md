# Datenmodell und Entscheidungen

## Speicherung

Das Plugin verwendet je Eintrag eine Markdown-Datei. Der Text nach dem YAML-Frontmatter ist die Notiz beziehungsweise Beschreibung. Auch Markdown-Syntax bleibt im Text erhalten. Die Oberfläche zeigt den Text ohne Ausführung eingebetteter Inhalte. Über „Markdown öffnen“ lässt sich die Datei direkt in Obsidian bearbeiten.

Die gemeinsamen Felder sind `schema` (aktuell 1), `kind`, `id`, `title` und `created` (UTC). Die ID wird lokal aus 16 Zufallsbytes erzeugt. Dateinamen dienen der Orientierung. Ein geänderter Titel ändert den Dateinamen nicht. Die Beziehung zwischen den Dateien beruht ausschließlich auf den IDs. Die Ordner direkt unter dem gewählten Stamm sind festgelegt.

| Ordner | Typ | Zusätzliche Felder |
| --- | --- | --- |
| People | person | color, birth, avatar, archived |
| Groups | group | members, archived |
| Categories | category | archived |
| Activities | plan | initiator, self, explicit, category, minutes, files, state, place, time, wish, repeat |
| Journal | event | plan, cycle, people, initiator, category, minutes, files, at, keep, voided |
| Attachments | Binärdatei | Originaldaten eines Imports unter einer eigenen ID |

Leere optionale Zeichenketten werden als leerer Text gespeichert, leere Listen als leere Arrays, unbekannte Minuten und fehlende Wiederholungen als null. Profilbilder und Anhänge verwenden Vault-relative Pfade. Lokale Einstellungen wie Sprachwahl und Startansicht liegen im Obsidian-Pluginverzeichnis in data.json.

## Teilnehmer

Für die Planung wird die Vereinigung der ausdrücklich gewählten Personen aus `explicit` und des Initiators bei gesetztem `self` berechnet. Gruppen fügen beim Antippen ihre aktiven Mitglieder hinzu. Man kann den Initiator auch ausdrücklich auswählen. Das Umschalten der automatischen Teilnahme entfernt dabei nur die automatische Zuordnung. Das gezielte Abwählen der Person entfernt beide Zuordnungsarten. Die gespeicherten Gruppen dienen beim Filtern als Auswahl der derzeit hinterlegten Mitglieder. Jede Durchführung behält ihre eigene Teilnehmerliste.

Ein Erlebnis speichert die tatsächlichen Personen in `people`. Plan-ID, Titel, Initiator, Kategorie-ID und Dateipfade werden bei der Durchführung übernommen. Der Zeitpunkt `at` verwendet lokale Kalenderzeit im Format YYYY-MM-DDTHH:mm. Es gibt keine automatische Umrechnung beim Reisen. Die Dauer wird separat eingegeben. Die Statistik zählt eindeutige Journal-IDs und bildet je Person die Teilmenge dieser Einträge. Umbenannte Personen behalten alle Verknüpfungen.

## Ein Schreibvorgang pro Abschluss

Der Plan behält seine Regeln. Bei einem Abschluss wird ausschließlich eine neue Journaldatei geschrieben. Dadurch entfällt eine zweite Aktualisierung des Plans, die beim Synchronisieren getrennt eintreffen könnte. Planstatus open, paused oder ended steuert die Verfügbarkeit. Den fachlichen Abschluss leitet die Ansicht aus dem Journal ab.

- Ohne Planbezug bleibt das Feld plan leer. So lässt sich spontan Erlebtes eintragen.
- Durchführungen beginnen bei cycle 0. Ein Teilabschluss mit keep=true entfernt für diese Runde nur die bereits anwesenden Personen aus der offenen Liste.
- Ein Eintrag mit keep=false beendet die Runde. Bei einer einmaligen Idee verschwindet sie damit aus den offenen Plänen. Bei einer Serie wird genau eine weitere Runde aus dem höchsten abgeschlossenen Zyklus berechnet.
- Die Option „Nach Abschluss“ speichert `repeat: {unit: completion}` ohne Intervall. Ab der zweiten Runde bleibt das errechnete Datum leer. Jede abgeschlossene Runde erhöht cycle genau einmal. Teilabschlüsse und Rücknahmen folgen denselben Regeln wie bei den Kalenderintervallen.
- Für Kalenderintervalle legt repeat unit als day, week oder month und every als ganze Zahl von 1 bis 999 fest. Ein Wunschdatum bestimmt den ersten Termin der Serie. Danach zählt der Abschluss vor Ort. Am Monatsende wird auf den letzten vorhandenen Tag begrenzt. Es entsteht keine Liste verpasster Termine.
- Rückgängig setzt voided=true, wodurch Auswertung und Album den Eintrag ignorieren. Die Markdown-Datei bleibt erhalten. Bei einem Teilabschluss wird die offene Auswahl neu berechnet.

## Lokale Vorschläge

Zuerst greifen Perspektive, Teilnehmer, Kategorie, Status und Zeitbudget. Unbekannte Dauer bleibt möglich. Für die Sortierung zählen die Tage seit Erstellung und der längste Abstand zur letzten passenden gemeinsamen Aktivität unter den vorgesehenen Personen. Beide Werte sind auf 90 Tage begrenzt und mit 0 bis 5 gewichtet. Ein fehlender Journaleintrag verwendet im Vorschlag den oberen Grenzwert. Ein erreichter Wunschtermin zählt 30 zusätzliche Punkte, eine bekannte passende Dauer bei aktivem Budget 5. Die Oberfläche zeigt höchstens drei Vorschläge. Diese internen Werte betreffen nur die Auswahl der Ideen. Ort und Tageszeit stehen als Hinweise an der Idee.

## Synchronisation und Fehlerfälle

Die Vault-Ereignisse für Erstellen, Ändern, Umbenennen und Entfernen stoßen gesammelt einen Abgleich an. Ein erneuter Fokus nach Hintergrundbetrieb liest die Dateien erneut. Bei einer Bearbeitung prüft Vault.process die alte Fassung vor dem Schreiben. Kommentare und Formatierung im YAML können beim Speichern neu serialisiert werden. Der Markdown-Text bleibt separat erhalten. Unbekannte Schema-Versionen, unvollständige Einträge und doppelte IDs werden mit ihrem Pfad gemeldet und übersprungen. Das Plugin führt keine automatische Migration oder Konfliktzusammenführung durch. Gleichzeitige Abschlüsse auf zwei getrennt offline arbeitenden Geräten können zwei Erlebnisse erzeugen. Das zusätzliche Erlebnis lässt sich im Verlauf zurücknehmen.
