import { build } from "esbuild";
import { resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";
const testFile = ".ourtime-tests.cjs";
try {
  await build({
    entryPoints: ["tests/domain.ts"],
    bundle: true,
    platform: "node",
    outfile: testFile,
    alias: { obsidian: resolve("tests/mock.mjs") },
  });
  execFileSync(process.execPath, [testFile], {
    stdio: "inherit",
    env: { ...process.env, TZ: "Europe/Berlin" },
  });
} finally {
  rmSync(testFile, { force: true });
}
