# ourTime for Obsidian

[Deutsche Anleitung](README.de.md) · [Home Assistant integration](https://github.com/gickowtf/ha-ourtime)

Save a small idea for time together, such as putting stickers on painted stones. When you get around to it, choose who joined and add a photo if you like. One journal entry appears in the history of everyone who took part.

ourTime stores Markdown notes and attachments in your vault. The plugin works offline, with no account, network requests or telemetry. Home Assistant and Nextcloud are optional.

## Try it in a test vault

1. Use Obsidian 1.7.2 or later. Download `main.js`, `manifest.json` and `styles.css` from the [latest release](https://github.com/gickowtf/obsidian-ourtime/releases/latest) or build them locally. Create a folder called `.obsidian/plugins/ourtime/` in a test vault.
2. Copy `main.js`, `manifest.json` and `styles.css` into that folder. Restart Obsidian, enable community plugins and turn on **ourTime**.
3. Select the heart icon in the ribbon. The interface starts in German. To switch to English, open **Einstellungen** and set **Sprache** to **English**. Reload the plugin once to update command names.
4. Create a profile in **People**. Alternatively, use **Settings → Create examples in empty folder** to try the sample family. This creates real notes with fictional names.
5. Open **New idea**, enter a title and select the people you have in mind. You can also save just the title and decide who will join later.

When updating, disable the plugin and replace only those three files. Keep `data.json` and your journal folder. Upgrade all devices before using the repeat option introduced in 0.1.2.

## A round of chess

Create a chess idea for two people and set it to repeat after completion. When you play, record who joined and how long you played. The journal keeps each game and the next round is available immediately. If someone missed a group activity, you can leave it open for that person. The next round starts once the current one is complete.

- **People** and groups let you switch perspectives. The person who organizes an activity can opt out of taking part.
- **History** lets you undo a completion. **Insights** counts shared moments once for the whole family and once per participant in their own view.
- **Album** collects memories. HEIC and HEIF imports create a local JPEG copy of the primary image. Keep the original for metadata, HDR and motion data.

In Obsidian 1.13 and later, search the app settings for ourTime preferences. Older versions keep the previous settings form.

## Files and privacy

Refresh reads Markdown directly inside the People, Groups, Categories, Activities and Journal folders under the configured path. **From vault** starts in Attachments. Select **Browse vault** to navigate other folders. Search filters only the current folder.

The default data folder is `ourTime/`. Changing the setting points the plugin at another folder and leaves existing files in place. Anyone who can read the vault can read the notes and photos. Importing an attachment writes a file immediately, even if you cancel the form.

For multiple devices, sync the folder including its attachments. Let sync finish before switching devices. Use a backup when resolving conflicting files. See the [data model](DATA_MODEL.md) for details.

## Build and test

Use Node.js 22 or 24 and npm from the repository root.

```sh
npm ci
npm test
npm run build
```

The build creates `main.js` locally. The repository contains the TypeScript source. For the optional UI tests, set `CHROMIUM` to a Chromium executable and run `npm run test:ui` in an isolated environment. The test uses an offline mock of the Obsidian API and launches Chromium without its sandbox.

[Changelog](CHANGELOG.md) · [Test coverage and device checks](TEST_RESULTS.md) · [MIT license](LICENSE) · [Third-party licenses and HEIF decoder build instructions](THIRD_PARTY_NOTICES.txt)
