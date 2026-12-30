// Run the release bundle offline against a small Obsidian API test double.
import { chromium } from "playwright-core";
import { build } from "esbuild";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const mock = (
  await build({
    entryPoints: ["tests/mock.mjs"],
    bundle: true,
    format: "iife",
    globalName: "host",
    write: false,
  })
).outputFiles[0].text;
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM,
  args: [
    "--no-sandbox",
    "--disable-gpu",
    "--single-process",
    "--no-zygote",
    "--disable-dev-shm-usage",
  ],
});
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.setDefaultTimeout(15000);
  await page.context().setOffline(true);
  await page.setContent(
    "<style>body{margin:0;font:15px Arial}article{position:fixed;inset:2% auto auto 50%;transform:translateX(-50%);background:white;box-shadow:0 0 0 100vw #0004;max-height:95vh;overflow:auto;padding:14px;box-sizing:border-box}.modal-content{max-height:83vh}main{height:100vh}</style><main></main>",
  );
  await page.addStyleTag({ path: "styles.css" });
  await page.addScriptTag({ content: mock });
  await page.addScriptTag({
    content:
      'var module={exports:{}},require=k=>{if(k!=="obsidian")throw Error(k);return host};' +
      readFileSync("main.js", "utf8"),
  });
  await page.evaluate(async () => {
    window.notices = [];
    window.activeDocument = document;
    window.createEl = (tag) => document.createElement(tag);
    HTMLElement.prototype.createEl = function (tag) {
      return this.appendChild(this.ownerDocument.createElement(tag));
    };
    const app = {
      vault: new host.TestVault(),
      workspace: {
        onLayoutReady(fn) {
          fn();
        },
        getLeavesOfType() {
          return [];
        },
        getLeaf() {
          return {
            async setViewState() {
              this.view = app.workspace.view(this);
              await this.view.onOpen();
              window.board = this.view;
            },
          };
        },
        revealLeaf() {},
      },
    };
    window.plugin = new module.exports.default(app);
    await plugin.onload();
    await plugin.show();
  });
  const click = async (name, scope = "body") =>
    page
      .locator(scope)
      .getByRole("button", { name, exact: true })
      .first()
      .click();
  const tab = (name) => click(name, ".ot-nav");
  const modal = () => page.locator("article").last();
  const save = async (name = "Speichern") => {
    await modal().getByRole("button", { name, exact: true }).click();
    await page.waitForSelector("article", { state: "detached" });
  };
  const checkLayout = async () =>
    assert.ok(
      await page.evaluate(() =>
        [...document.querySelectorAll("main,.ot-board,.modal-content")].every(
          (e) => e.scrollWidth <= e.clientWidth + 2,
        ),
      ),
    );
  try {
    const preferences = await page.evaluate(async () => {
      const prefs = plugin.prefs;
      window.modernSettings = false;
      prefs.display();
      const legacy = prefs.containerEl.querySelectorAll("select").length;
      window.modernSettings = true;
      prefs.refresh();
      const before = prefs.items.map((i) => i.name);
      const photoKeys = prefs.items
        .find((i) => i.heading === "Fotos & Erinnerungen")
        .items.map((i) => i.control.key);
      await prefs.setControlValue("start", "0");
      const sunday = plugin.cfg.start;
      await prefs.setControlValue("start", "1");
      await prefs.setControlValue("lang", "en");
      const after = prefs.items.map((i) => i.name);
      await prefs.setControlValue("lang", "de");
      return { legacy, before, after, sunday, photoKeys };
    });
    assert.deepEqual(preferences.photoKeys, [
      "jpegQuality",
      "fullResolution",
      "keepOriginal",
    ]);
    assert.ok(preferences.legacy > 0);
    assert.ok(preferences.before.includes("Sprache"));
    assert.ok(preferences.after.includes("Language"));
    assert.equal(preferences.sunday, 0);
    console.log(
      "PASS legacy settings, searchable controls, language and numeric options",
    );
    await tab("Einstellungen");
    await click("Beispiele im leeren Ordner anlegen");
    await save("Bestätigen");
    await tab("Heute");
    for (const width of [390, 320, 1160]) {
      await page.setViewportSize({ width, height: 844 });
      for (const name of [
        "Heute",
        "Personen",
        "Ideen",
        "Verlauf",
        "Statistik",
        "Album",
        "Einstellungen",
      ]) {
        await tab(name);
        await checkLayout();
        if (process.env.SCREEN && name === "Heute")
          await page.screenshot({ path: process.env.SCREEN + width + ".png" });
      }
      console.log("PASS", width, "px / all seven tabs");
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await tab("Heute");
    await click("Neue Idee");
    await checkLayout();
    await modal().getByLabel("Titel").fill("Drachen steigen lassen");
    await modal().getByLabel("Initiator").selectOption({ label: "Alex" });
    await modal().getByLabel("Selbst teilnehmen").check();
    await click("Sam", "article");
    await click("Noa", "article");
    await modal().getByLabel("Selbst teilnehmen").uncheck();
    await save();
    const line = () =>
      page
        .locator(".ot-line")
        .filter({ hasText: "Drachen steigen lassen" })
        .first();
    await tab("Ideen");
    assert.match(await line().innerText(), /Sam, Noa/);
    await line().getByRole("button", { name: "Abschließen" }).click();
    assert.ok(
      await modal().getByLabel("Nein, einmaliges Erlebnis").isChecked(),
    );
    await modal().getByLabel("Notiz").fill("Wind am Strand");
    await save("Abschließen");
    assert.equal(await line().count(), 0);
    await tab("Album");
    assert.match(await page.locator("main").innerText(), /Wind am Strand/);
    await page
      .locator(".ot-card")
      .filter({ hasText: "Wind am Strand" })
      .getByRole("button", { name: "Abschluss rückgängig" })
      .click();
    await save("Bestätigen");
    await tab("Ideen");
    assert.equal(await line().count(), 1);
    console.log(
      "PASS create, participant toggle, shared completion, album and undo",
    );
    await line().getByRole("button", { name: "Abschließen" }).click();
    await click("Sam", "article");
    await modal().getByLabel("Für fehlende Personen offen lassen").check();
    assert.ok(await modal().locator(".ot-repeat").isHidden());
    await save("Abschließen");
    assert.doesNotMatch(await line().innerText(), /Noa/);
    assert.match(await line().innerText(), /Sam/);
    await line().getByRole("button", { name: "Abschließen" }).click();
    await save("Abschließen");
    assert.equal(await line().count(), 0);
    await click("Neue Idee");
    await modal().getByLabel("Titel").fill("Schach spielen");
    await click("Sam", "article");
    await click("Noa", "article");
    await modal().locator("details summary").first().click();
    await modal().getByLabel("Priorität").selectOption("heart");
    const repeat = modal().getByLabel("Wiederholung");
    await repeat.selectOption({ label: "Wochen" });
    assert.ok(await modal().getByLabel("Intervall").isVisible());
    await repeat.selectOption({ label: "Nach Abschluss" });
    assert.ok(await modal().getByLabel("Intervall").isHidden());
    await save();
    const ongoing = page
      .locator(".ot-line")
      .filter({ hasText: "Schach spielen" });
    for (let i = 1; i <= 2; i++) {
      await ongoing.getByRole("button", { name: "Abschließen" }).click();
      assert.ok(
        await modal().getByLabel("Ja, direkt wieder vormerken").isChecked(),
      );
      await save("Abschließen");
      assert.equal(await ongoing.count(), 1);
      assert.match(await ongoing.innerText(), /Nach Abschluss/);
      assert.equal(
        await page.evaluate(
          () =>
            plugin.db.filter(
              (e) => e.kind === "event" && e.title === "Schach spielen",
            ).length,
        ),
        i,
      );
    }
    await tab("Verlauf");
    assert.equal(
      await page
        .locator(".ot-entry")
        .filter({ hasText: "Schach spielen" })
        .count(),
      2,
    );
    console.log(
      "PASS German repeat selector, two same-day completions, one open idea and two journal entries",
    );
    await tab("Heute");
    const recommendation = page
      .locator(".ot-feature .ot-line")
      .filter({ hasText: "Schach spielen" });
    assert.match(await recommendation.innerText(), /Liegt mir am Herzen/);
    assert.match(await recommendation.innerText(), /Seit heute offen/);
    await recommendation.getByRole("button", { name: "Abschließen" }).click();
    await modal().getByLabel("Individuell …").check();
    await modal().getByLabel("Intervall").fill("2");
    await modal().getByLabel("Wiederholung").selectOption("week");
    await checkLayout();
    await save("Abschließen");
    assert.equal(await recommendation.count(), 0);
    await tab("Ideen");
    assert.match(await ongoing.innerText(), /2 Wochen/);
    console.log("PASS priority, joint history and custom interval");
    await tab("Verlauf");
    await click("Erlebnis festhalten");
    await modal().getByLabel("Titel").fill("Tanzen");
    await click("Noa", "article");
    await save();
    await tab("Verlauf");
    assert.match(await page.locator("main").innerText(), /Tanzen/);
    await tab("Einstellungen");
    await page.getByLabel("Sprache").selectOption("en");
    await click("Speichern");
    await tab("Today");
    assert.equal(
      await page.evaluate(
        () =>
          plugin.db.filter(
            (e) =>
              e.title === "Drachen steigen lassen" &&
              e.kind === "event" &&
              !e.voided,
          ).length,
      ),
      2,
    );
    assert.deepEqual(errors, []);
    await tab("People");
    await click("Add person");
    await modal().getByLabel("Name", { exact: true }).fill("Kai");
    await save("Save");
    await click("Add group");
    await modal().getByLabel("Name", { exact: true }).fill("Friends");
    await click("Kai", "article");
    await click("Sam", "article");
    await save("Save");
    await click("Friends");
    await click("Log moment");
    await modal().getByLabel("Title").fill("Sea");
    await modal().locator("details summary").last().click();
    await modal()
      .locator('input[type="file"]')
      .setInputFiles({
        name: "test.png",
        mimeType: "image/png",
        buffer: Buffer.from(
          "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
          "base64",
        ),
      });
    await modal().locator("img").waitFor();
    await save("Save");
    await tab("Album");
    await page.locator(".ot-album img").first().waitFor();
    assert.equal(
      await page.evaluate(
        () => plugin.db.find((e) => e.title === "Sea").people.length,
      ),
      2,
    );
    assert.equal(
      await page.evaluate(
        () =>
          plugin.app.vault.getFiles().filter((e) => e.extension === "png")
            .length,
      ),
      1,
    );
    await page.evaluate(() => {
      const f = plugin.store.files.get(
        plugin.db.find((e) => e.title === "Sea").id,
      ).file;
      f.raw += "Outside";
      plugin.app.vault.listeners.modify(f);
    });
    await page.getByText("Outside", { exact: true }).first().waitFor();
    console.log(
      "PASS profile, group, offline photo import, shared album and external update",
    );
    assert.deepEqual(errors, []);
    console.log(
      "PASS partial completion, spontaneous entry, English UI, no uncaught browser errors",
    );
    await page.evaluate(() => {
      window.jpegCalls = [];
      const encode = HTMLCanvasElement.prototype.toBlob;
      HTMLCanvasElement.prototype.toBlob = function (callback, mime, quality) {
        if (mime === "image/jpeg")
          window.jpegCalls.push([quality, this.width, this.height]);
        return encode.call(this, callback, mime, quality);
      };
    });
    const photo = readFileSync("tests/colors.heic");
    // Confirm display really works, including the stride and colour channels.
    const pictureCheck = async (locator, w = 160, h = 96) => {
      const result = await locator.first().evaluate(async (img) => {
        await img.decode();
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);
        return [
          img.naturalWidth,
          img.naturalHeight,
          ...ctx.getImageData(5, 5, 1, 1).data,
          ...ctx.getImageData(5, img.naturalHeight - 6, 1, 1).data,
        ];
      });
      assert.deepEqual(result.slice(0, 2), [w, h]);
      if (w === 160) {
        assert.ok(result[2] > 180 && result[4] < 80);
        assert.ok(result[8] > 180 && result[6] < 80);
      }
    };
    await click("Log moment");
    await modal().getByLabel("Title").fill("Beach");
    await modal().locator("details summary").last().click();
    await modal().locator("input[type=file]").setInputFiles({
      name: "iPhone.HEIC",
      mimeType: "image/heic",
      buffer: photo,
    });
    await pictureCheck(modal().locator("img"));
    assert.deepEqual(
      await page.evaluate(() => window.jpegCalls.at(-1)),
      [1, 160, 96],
    );
    assert.equal(
      await page.evaluate(
        () =>
          plugin.app.vault
            .getFiles()
            .filter((f) => /heic|heif/i.test(f.extension)).length,
      ),
      0,
    );
    await save("Save");
    const beach = page.locator(".ot-card").filter({ hasText: "Beach" });
    await pictureCheck(beach.locator("img"));
    assert.deepEqual(
      await page.evaluate(() => {
        const f = plugin.app.vault.getFileByPath(
          plugin.db.find((e) => e.title === "Beach").files[0],
        );
        return [f.extension, ...new Uint8Array(f.raw).slice(0, 3)];
      }),
      ["jpg", 255, 216, 255],
    );
    console.log(
      "PASS offline .HEIC conversion, JPEG signature, colour and dimensions in album",
    );
    await page.evaluate(
      async (data) => {
        const path = "ourTime/Attachments/Legacy.heif";
        plugin.app.vault.createBinary(path, new Uint8Array(data).buffer);
        const row = plugin.db.find((e) => e.title === "Beach");
        await plugin.store.save({ ...row, files: [path] }, row);
      },
      [...photo],
    );
    await click("Beach");
    await modal().locator("details summary").last().click();
    await click("Convert to JPEG", "article");
    await pictureCheck(modal().locator("img"));
    await save("Save");
    await pictureCheck(beach.locator("img"));
    assert.deepEqual(
      await page.evaluate(() => [
        ...new Uint8Array(
          plugin.app.vault.getFileByPath("ourTime/Attachments/Legacy.heif").raw,
        ),
      ]),
      [...photo],
    );
    console.log(
      "PASS repair legacy reference, original remains byte-identical",
    );
    await tab("People");
    await click("Add person");
    await modal().getByLabel("Name", { exact: true }).fill("Aurora");
    await click("From vault", "article");
    await click("Browse vault", "article");
    await click("ourTime", "article");
    await click("Attachments", "article");
    await modal().getByLabel("Search this folder").fill("Legacy");
    await click("ourTime/Attachments/Legacy.heif", "article");
    console.log("PASS browsing folders and filtering attachments");
    await pictureCheck(modal().locator("img"));
    await save("Save");
    await pictureCheck(
      page.locator(".ot-card").filter({ hasText: "Aurora" }).locator("img"),
    );
    console.log("PASS HEIF from vault as profile image");
    await click("New idea");
    await modal().locator("details summary").first().click();
    await modal().locator("details summary").last().click();
    await modal()
      .locator("input[type=file]")
      .setInputFiles([
        {
          name: "bad.heic",
          mimeType: "image/heic",
          buffer: Buffer.from("not-a-photo"),
        },
        { name: "works.heif", mimeType: "image/heif", buffer: photo },
      ]);
    await pictureCheck(modal().locator("img"));
    assert.equal(await modal().locator("img").count(), 1);
    assert.ok(
      await page.evaluate(() =>
        notices.some((n) => n.includes("Could not convert")),
      ),
    );
    console.log(
      "PASS corrupt HEIC followed by valid HEIF in the same selection",
    );
    await modal()
      .locator("input[type=file]")
      .setInputFiles({
        name: "portrait.HEIC",
        mimeType: "image/heic",
        buffer: readFileSync("tests/portrait.heic"),
      });
    await pictureCheck(modal().locator("img").nth(1), 3024, 4032);
    console.log("PASS 12 MP portrait HEIC conversion");
    if (process.env.MULTI_HEIC) {
      await modal()
        .locator("input[type=file]")
        .setInputFiles({
          name: "multiple.heic",
          mimeType: "image/heic",
          buffer: readFileSync(process.env.MULTI_HEIC),
        });
      await pictureCheck(modal().locator("img").nth(2), 1280, 854);
      console.log("PASS primary frame of multi-image HEIC");
    }
    const portrait = await modal().locator("img").nth(1).getAttribute("alt");
    await click("Cancel", "article");
    await tab("Album");
    await page.evaluate(async (filename) => {
      const file = plugin.app.vault.getFiles().find((f) => f.name === filename);
      const row = plugin.db.find((e) => e.title === "Beach");
      await plugin.store.save(
        { ...row, files: [file.path, ...row.files] },
        row,
      );
    }, portrait);
    // A constrained image button can clip the photo even if the image itself
    // has the right ratio. Verify both rectangles in two orientations.
    for (const orientation of ["portrait", "landscape"]) {
      if (orientation === "landscape")
        await page.evaluate(async () => {
          const row = plugin.db.find((e) => e.title === "Beach");
          await plugin.store.save(
            { ...row, files: [...row.files].reverse() },
            row,
          );
        });
      for (const width of [320, 390, 1160]) {
        await page.setViewportSize({ width, height: 844 });
        const lead = beach.locator(".ot-lead-photo img");
        await lead.scrollIntoViewIfNeeded();
        const d = await lead.evaluate(async (im) => {
          await im.decode();
          const r = im.getBoundingClientRect(),
            b = im.parentElement.getBoundingClientRect();
          return {
            width: r.width,
            height: r.height,
            ratio: im.naturalWidth / im.naturalHeight,
            fit: getComputedStyle(im).objectFit,
            clipped:
              r.top < b.top - 1 ||
              r.bottom > b.bottom + 1 ||
              r.left < b.left - 1 ||
              r.right > b.right + 1,
          };
        });
        assert.equal(d.fit, "contain");
        assert.ok(
          !d.clipped &&
            d.height > 50 &&
            Math.abs(d.width / d.height - d.ratio) < 0.02,
          JSON.stringify(d),
        );
        assert.equal(d.height > d.width, orientation === "portrait");
        await checkLayout();
        if (process.env.SCREEN && width === 390)
          await beach.screenshot({
            path: process.env.SCREEN + orientation + ".png",
          });
      }
      console.log(
        "PASS full first album image and no clipped edges, " +
          orientation +
          " at 320, 390 and 1160 px",
      );
    }
    await tab("Settings");
    assert.equal(await page.getByLabel("JPEG quality").inputValue(), "100");
    await page.getByLabel("JPEG quality").selectOption("70");
    await page.getByLabel("Keep original resolution").uncheck();
    await page.getByLabel("Also save the HEIC").check();
    await click("Save");
    await page.waitForFunction(() => plugin.app.config.jpegQuality === 70);
    assert.deepEqual(
      await page.evaluate(() => [
        plugin.prefs.getControlValue("jpegQuality"),
        plugin.app.config.fullResolution,
        plugin.app.config.keepOriginal,
      ]),
      ["70", false, true],
    );
    await click("Log moment");
    await modal().locator("details summary").last().click();
    await modal()
      .locator("input[type=file]")
      .setInputFiles({
        name: "reduced.HEIF",
        mimeType: "image/heif",
        buffer: readFileSync("tests/portrait.heic"),
      });
    await pictureCheck(modal().locator("img"), 1536, 2048);
    assert.deepEqual(
      await page.evaluate(() => window.jpegCalls.at(-1)),
      [0.7, 1536, 2048],
    );
    await click("Cancel", "article");
    const result = await page.evaluate(
      async (data) => {
        const vault = plugin.app.vault;
        const before = vault.getFiles().length;
        const original = new File([new Uint8Array(data)], "sample.HEIC", {
          type: "image/heic",
        });
        const jpg = await plugin.store.attach(original);
        const path = jpg.replace(/\.jpg$/, ".heic");
        const bytes = [...new Uint8Array(vault.getFileByPath(path).raw)];
        const imports = vault.getFiles().length - before;
        const settings = plugin.prefs;
        for (const q of [80, 90, 95, 100]) {
          await settings.setControlValue("jpegQuality", String(q));
          await plugin.store.fromVault(path);
        }
        const copies = vault.getFiles().length - before - imports;
        const jpegFile = vault.getFileByPath(jpg);
        const direct = await plugin.store.attach(
          new File([jpegFile.raw], "image.jpg", { type: "image/jpeg" }),
        );
        const same = new Uint8Array(vault.getFileByPath(direct).raw);
        const source = new Uint8Array(jpegFile.raw);
        return {
          imports,
          bytes,
          copies,
          calls: window.jpegCalls.slice(-5),
          sameJpeg:
            same.length === source.length &&
            source.every((v, i) => v === same[i]),
        };
      },
      [...photo],
    );
    assert.equal(result.imports, 2);
    assert.deepEqual(result.bytes, [...photo]);
    assert.equal(result.copies, 4);
    assert.deepEqual(
      result.calls,
      [0.7, 0.8, 0.9, 0.95, 1].map((n) => [n, 160, 96]),
    );
    assert.ok(result.sameJpeg);
    console.log(
      "PASS all JPEG qualities, 2048 px limit, no upscaling, original pair, vault reuse and unchanged JPEG",
    );
    assert.deepEqual(errors, []);
  } catch (e) {
    console.log(
      errors,
      await page.evaluate(() => [notices, document.body.innerText.slice(-700)]),
    );
    throw e;
  }
} finally {
  await browser.close();
}
