# ourTime für Obsidian

[English](README.md) · [Home Assistant](https://github.com/gickowtf/ha-ourtime)

*Make time for what matters.*

Plane gemeinsame Zeit, sammle Ideen und halte Erinnerungen in deinem Obsidian-Vault fest. Die Oberfläche startet auf Deutsch und kann auf Englisch umgestellt werden. Das Plugin nutzt lokal gespeicherte Dateien. Es gibt keine Konten, Netzwerkanfragen, Telemetrie oder KI.

## Warum diese Idee heute passt

Öffne **Weitere Angaben → Priorität** in der Idee. Zur Wahl stehen 💭 Irgendwann, 🙂 Wäre schön, ❤️ Liegt mir am Herzen und ⭐ Versprochen. Bisherige Ideen starten mit „Wäre schön“. Die Vorschläge zeigen die Priorität, die Wartezeit, das letzte gemeinsame Erlebnis und einen vorhandenen Wunschtermin.

Wähle in den Einstellungen **Meine Person** oder ersatzweise den Standardinitiator. Wenn du selbst mitmachst, zählen für deine Zeit mit einem Kind nur Erlebnisse, bei denen ihr beide dabei wart. Bei mehreren Personen gibt die längste Pause den Ausschlag. Ohne gemeinsame Einträge zeigt die App das ausdrücklich an. Bei Einzelaktivitäten zählen nur allein verbrachte Momente.

Jeder Tag seit dem letzten gemeinsamen Erlebnis zählt standardmäßig vier Punkte. Für jeden Tag seit dem Anlegen oder dem letzten Abschluss der Idee kommt ein Punkt dazu. Beide Gewichte lassen sich von 0 bis 5 einstellen. Obsidian und Home Assistant speichern diese Werte getrennt. Bestehende Einstellungen bleiben erhalten. Ab dem Wunschtermin steigt die Priorität automatisch.

Beim Abschließen einer Idee kannst du einmalig, sofort wieder, in einer Woche, in einem Monat oder ein eigenes Intervall wählen. Bereits gespeicherte Intervalle sind vorausgewählt. Bei Teilabschlüssen entscheidest du erst, wenn die Runde für alle beendet ist.

## Wiederholen, sobald eine Runde erledigt ist

Öffne eine Idee wie „Schach spielen“ und wähle **Weitere Angaben → Wiederholung → Nach Abschluss**. Speichere die Idee. Nach jeder abgeschlossenen Runde ist sie mit den ursprünglich geplanten Personen erneut verfügbar, auch mehrmals am selben Tag. Jede Partie erhält einen eigenen Eintrag im Verlauf. Die Liste zeigt weiterhin nur eine offene Idee. Über das Pausensymbol kannst du sie vorübergehend ausblenden.

Bei „Für fehlende Personen offen lassen“ startet die nächste Runde erst, wenn die laufende Runde abgeschlossen ist. Ein Wunschdatum gilt für den ersten Termin. Die bisherigen Kalenderintervalle bleiben verfügbar.

Das Album zeigt das erste Foto vollständig im ursprünglichen Seitenverhältnis. Weitere Bilder werden als vollständige Miniaturen angezeigt. Ein Klick öffnet die Datei.

## Update auf 0.1.5

Deaktiviere ourTime vor dem Austausch. Öffne den vorhandenen Ordner `.obsidian/plugins/ourtime/` und ersetze dort nur `main.js`, `manifest.json` und `styles.css` durch den neuen Build. Behalte deine vorhandene `data.json` und den Datenordner im Vault. Aktiviere das Plugin erneut. Das Datenschema bleibt bei Version 1. Aktualisiere alle Geräte und gegebenenfalls die Home-Assistant-Integration auf 0.1.1, bevor du beim Abschluss eine Wiederholung änderst. Ältere Versionen verwenden weiterhin das ursprüngliche Intervall der Idee.

### Fotos vom iPhone

Unter **Einstellungen → Fotos & Erinnerungen** steuerst du die Umwandlung von HEIC und HEIF. Änderungen wirken nur auf künftige Konvertierungen. Vorhandene Fotos sowie direkte Importe von JPEG, PNG und anderen unterstützten Formaten bleiben unverändert.

- **JPEG-Qualität** bietet 70, 80, 90, 95 und 100 %. Die Voreinstellung ist 100 %. Auch bei maximaler Qualität komprimiert JPEG verlustbehaftet und die Dateien können deutlich größer ausfallen als bisher.
- **Originalauflösung beibehalten** ist anfangs aktiv. Schaltest du die Option aus, begrenzt ourTime die längere Seite der JPEG-Kopie auf 2.048 Pixel. Das Seitenverhältnis bleibt erhalten, kleinere Bilder werden nicht vergrößert.
- **HEIC- oder HEIF-Original zusätzlich im Vault speichern** ist anfangs aus. Aktivierst du die Option, speichert ourTime beim Dateiimport das unveränderte Original neben der JPEG-Kopie in `Attachments`. Beide haben denselben Basisnamen. Nur die JPEG-Kopie erscheint im Album. Beim Auswählen über „Aus dem Vault“ bleibt das Original an seinem bisherigen Ort. Die Originaldatei kann Standortdaten enthalten und wird bei der Synchronisierung des Ordners mit übertragen.

### Import und bestehende Bilder

- Wähle HEIC oder HEIF direkt über „Datei importieren“ oder „Aus dem Vault“. Die App speichert das Hauptbild als lokale JPEG-Kopie. Das gilt auch für Profilbilder und Ideen. Die ursprüngliche Datei bleibt an ihrem bisherigen Ort.
- Bestehendes Bild aus 0.1.0 reparieren – öffne im Album oder Verlauf den Titel, klappe „Fotos und Dateien“ auf, wähle „Als JPEG übernehmen“ und speichere. Bei Ideen befindet sich der Abschnitt unter „Weitere Angaben“. Bei Profilen findest du die Funktion unter „Profilbild“. Pro Eintrag wird nur dessen Verweis geändert. Das JPEG kannst du danach in anderen Einträgen über „Aus dem Vault“ auswählen.
- Die JPEG-Kopie behält standardmäßig die Bildabmessungen bei. Live-Photo-Bewegung, zusätzliche Bilddaten, Transparenz, HDR und EXIF-Metadaten bleiben dabei nicht vollständig erhalten. Bewahre das Original auf. Importierte Dateien verbleiben auch bei Abbruch im Vault.
- Eingabegrenzen für HEIC sind 64 MiB, 55 Millionen Pixel und 16.384 Pixel pro Seite. Je nach Speicher und WebView können kleinere Grenzen gelten. Wenn ein Bild nicht gelesen werden kann, exportiere es als JPEG und wähle diese Datei aus.
- Die Konvertierung ist auf den ourTime-Import begrenzt. Sie verändert weder andere Notizen noch die systemweite Dateibehandlung.

Der lokale Decoder ist Bestandteil von main.js. Die Lizenz- und Buildhinweise stehen in THIRD_PARTY_NOTICES.txt.

## Installation zum Ausprobieren

1. Lege in Obsidian einen leeren Test-Vault an. Öffne dessen Verzeichnis im Dateimanager. Auf macOS blendet Cmd + Umschalt + Punkt versteckte Dateien ein.
2. Verwende Obsidian ab 1.7.2. Lade die drei Dateien aus dem [aktuellen Release](https://github.com/gickowtf/obsidian-ourtime/releases/latest) herunter oder baue das Plugin wie unter „Entwicklung“ beschrieben. Kopiere `main.js`, `manifest.json` und `styles.css` nach `.obsidian/plugins/ourtime/`. Direkt unter `.obsidian/plugins/ourtime/` müssen `manifest.json`, `main.js` und `styles.css` liegen. Bei einem eigenen Obsidian-Konfigurationsordner verwende diesen anstelle von `.obsidian`.
3. Starte Obsidian neu. Erlaube Community-Plugins im Test-Vault und aktiviere ourTime unter den Community-Plugins. Diese Anleitung beschreibt die manuelle Installation.
4. Über das Herz in der Seitenleiste oder den Befehl „ourTime: Übersicht öffnen“ kommst du zum Dashboard. In einem leeren Datenordner kannst du unter Einstellungen Beispieldaten anlegen. Dabei entstehen echte Notizen mit fiktiven Namen. Für den Umstieg auf eigene Daten nutze einen frischen Ordner oder Vault.
5. Lege unter Personen Profile an. Wähle in den Einstellungen die eigene Person, den Standardinitiator und „Selbst teilnehmen als Standard“. Speichere die Einstellungen. Vergib in Obsidian bei Bedarf Tastenkürzel für „Neue Idee“ und „Erlebnis festhalten“.

## Ein gemeinsamer Nachmittag

Erstelle die Idee „Steine verzieren“. Schalte die eigene Teilnahme aus, wenn du nur organisierst. Tippe die Namen der beiden Kinder an und speichere. Ein Häkchen öffnet die Teilnehmerbestätigung. Waren beide dabei, speichere direkt. War nur ein Kind dabei, entferne das andere und aktiviere bei Bedarf „Für fehlende Personen offen lassen“. Das erste Erlebnis erscheint nur beim anwesenden Kind. Bei einer späteren Durchführung entsteht ein weiteres Erlebnis.

- Ein Klick auf den Titel öffnet den Editor. Ein Foto oder eine Notiz macht aus einem Erlebnis einen Album-Eintrag. Ein Foto im Album öffnet die zugehörige Datei. Im Verlauf kannst du auch Datum und Dauer ergänzen.
- Ohne Teilnehmer landet eine Idee im Bereich „Ohne Zuordnung“. Für einen Journaleintrag braucht es mindestens eine Person. Einzelzeit entsteht durch genau eine teilnehmende Person.
- Wähle eine Perspektive, um die Ideen und Erlebnisse einer Person oder Gruppe zu sehen. Für ein bestimmtes Paar wählst du die erste Person und unter Filter die zweite. „Allein“ begrenzt die Auswahl auf Erlebnisse mit genau einer Person. Die Gruppenansicht startet mit allen Mitgliedern. Unter Filter kannst du auf „Mindestens eine“ wechseln.
- Unter Statistik sind Kalenderwoche, Monat, Gesamtzeitraum und eigene Datumsgrenzen verfügbar. Für einen Trend über mehrere Monate wähle den gesamten Zeitraum oder ein längeres Intervall. Balken zeigen Zeiträume mit Einträgen. Fehlende Zeitangaben bleiben unbekannt.
- Wiederholungen findest du unter „Weitere Angaben“. Das Intervall zählt ab der letzten abgeschlossenen Durchführung. Der Haken schließt eine Durchführung ab, das Pausensymbol pausiert die Serie und das Archivsymbol beendet sie. Unter Ideen kannst du pausierte oder beendete Vorhaben wieder aufnehmen.
- Rückgängig im Verlauf erhält die Datei und nimmt die Durchführung aus der Auswertung. Bei Serien gehe vom jüngsten Abschluss rückwärts vor. Eine weitere Durchführung lässt sich über die erneut offene Idee erfassen.
- Englisch wird sofort in der Oberfläche aktiv. Obsidian registriert die Namen der Befehle beim Laden des Plugins. Nach einem Sprachwechsel das Plugin für neue Befehlsnamen einmal neu laden.

Ab Obsidian 1.13 findest du die Optionen von ourTime auch über die Einstellungssuche. Ältere Versionen verwenden weiterhin das bisherige Formular.

## Dateien und Nextcloud

Beim Aktualisieren liest ourTime nur Markdown-Dateien direkt in den Ordnern People, Groups, Categories, Activities und Journal unter dem eingestellten Pfad. „Aus dem Vault“ startet im Ordner Attachments. Über „Vault öffnen“ kannst du zu anderen Ordnern wechseln. Die Suche filtert im jeweils geöffneten Ordner.

Der Datenordner heißt anfangs `ourTime`. Ein Pfadwechsel schaltet die Ansicht um und verschiebt keine Altbestände. Die Unterordner entstehen beim ersten Speichern. Nutze auf allen Geräten denselben relativen Pfad. Synchronisiere den Datenordner einschließlich der Bilder. Installiere das Plugin auf jedem Gerät, wenn dessen Obsidian-Konfiguration separat geführt wird. Sorge dafür, dass die Dateien lokal für Obsidian verfügbar sind. Der Transport durch Nextcloud und die konkrete Einbindung des Vaults in iOS liegen außerhalb des Plugins.

Lass die Synchronisierung vor dem Gerätewechsel abschließen. Beim Bearbeiten einer extern geänderten Notiz bricht das Plugin den Schreibvorgang ab. Öffne den Eintrag erneut, nachdem du beide Fassungen geprüft hast. Bei doppelten IDs werden beide Dateien gemeldet und vorübergehend ausgeblendet. Sichere beide Versionen außerhalb des Datenordners, bevor du den Konflikt manuell auflöst.

Personenbezogene Angaben und Bilder sind für alle lesbar, die Zugriff auf die Vault-Dateien haben. Ein Import legt die Datei sofort ab, auch wenn du den Dialog abbrichst. Eine entfernte Zuordnung löscht keine Datei. Verwende „Aus dem Vault“, um dieselbe Datei erneut zu verknüpfen. Verschiebst du verknüpfte Bilder manuell, wähle sie im Editor erneut aus. Die Bildanzeige hängt von den unterstützten Formaten des Geräts ab. JPEG oder PNG eignet sich zum ersten Test.

## Entwicklung

Node.js 22 oder 24 und npm verwenden. Im Projektordner ausführen.

```sh
npm ci
npm test
npm run build
```

Der Produktionsbuild prüft die TypeScript-Typen und bündelt den Browser-Code mit esbuild. Nur das Obsidian-Modul wird vom Host bereitgestellt. Für die optionalen Oberflächentests setze CHROMIUM auf eine lokale Chromium- oder Chrome-Programmdatei.

```sh
CHROMIUM=/pfad/zu/chromium npm run test:ui
```

Unter Windows PowerShell verwende dafür `$env:CHROMIUM = 'C:\Pfad\zu\chrome.exe'` und anschließend `npm run test:ui`. Der UI-Test verwendet ausschließlich die mitgelieferte lokale Testseite. Er startet Chromium ohne Sandbox und gehört in eine isolierte Testumgebung.

Die Dateien im Verzeichnis src enthalten den lesbaren Quellcode. In tests liegen die Tests samt simuliertem Obsidian-Host. Siehe DATA_MODEL.md für das Schema und TEST_RESULTS.md für Prüfumfang und offene Gerätetests.

## Lizenz

Der Plugin-Code steht unter der [MIT-Lizenz](LICENSE). Die [Lizenz- und Buildhinweise für den HEIF-Decoder](THIRD_PARTY_NOTICES.txt) liegen separat bei.
