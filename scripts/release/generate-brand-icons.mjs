// Usage: node scripts/release/generate-brand-icons.mjs [--channel chrome|msedge]
import { chromium } from "@playwright/test";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";

const { values } = parseArgs({ options: { channel: { type: "string" } } });
const root = path.resolve(import.meta.dirname, "../..");
const assets = path.join(root, "crates/launcher/assets");
const desktop = path.join(root, "apps/desktop-shell/src-tauri/icons");
const web = path.join(root, "apps/web-ui/apps/web/public");
const relay = path.join(root, "services/relay-v2/web-shell/assets");
const source = await readFile(path.join(assets, "codexhost.png"));
const ico = await readFile(path.join(assets, "codexhost.ico"));

// Keep the approved Windows frames intact, including the small tray artwork.
function frame(size) {
  for (let i = 0; i < ico.readUInt16LE(4); i++) {
    const entry = 6 + i * 16;
    if ((ico[entry] || 256) !== size) continue;
    const start = ico.readUInt32LE(entry + 12);
    return ico.subarray(start, start + ico.readUInt32LE(entry + 8));
  }
  throw new Error("Missing ICO frame for size " + size);
}

function icnsChunk(type, data) {
  const header = Buffer.alloc(8);
  header.write(type);
  header.writeUInt32BE(data.length + 8, 4);
  return Buffer.concat([header, data]);
}

const browser = await chromium.launch({ channel: values.channel });
try {
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  await page.setContent(
    `<style>body{margin:0}img{display:block;width:100%}</style><img src="data:image/png;base64,${source.toString("base64")}">`,
  );
  await page.locator("img").evaluate((image) => image.decode());
  async function render(size, opaque = false) {
    await page.setViewportSize({ width: size, height: size });
    return page.screenshot({ omitBackground: !opaque });
  }
  const large = await render(1024);
  const pwa = await render(512);
  const small = await render(192);
  const touch = await render(180, true);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><image width="128" height="128" href="data:image/png;base64,${frame(128).toString("base64")}"/></svg>\n`;
  for (const dir of [web, relay]) {
    await writeFile(path.join(dir, "apple-touch-icon.png"), touch);
    await writeFile(path.join(dir, "icon-192.png"), small);
    await writeFile(path.join(dir, "icon-512.png"), pwa);
    await writeFile(path.join(dir, "favicon.ico"), ico);
    await writeFile(path.join(dir, "favicon.svg"), svg);
  }
  await writeFile(path.join(web, "favicon-dark.svg"), svg);
  await writeFile(
    path.join(root, "packages/renderer-extension/src/assets/codexhost-app-icon.svg"),
    svg,
  );
  await writeFile(path.join(root, "apps/wiki/public/favicon.svg"), svg);
  await writeFile(path.join(desktop, "icon.ico"), ico);
  await writeFile(path.join(desktop, "tray.png"), frame(32));
  await writeFile(path.join(desktop, "dock.png"), large);
  const icons = {
    icp4: frame(16),
    icp5: frame(32),
    icp6: frame(64),
    ic07: frame(128),
    ic08: frame(256),
    ic09: pwa,
    ic10: large,
    ic11: frame(32),
    ic12: frame(64),
    ic13: frame(256),
    ic14: pwa,
  };
  const chunks = Object.entries(icons).map(([type, data]) => icnsChunk(type, data));
  await writeFile(path.join(desktop, "AppIcon.icns"), icnsChunk("icns", Buffer.concat(chunks)));
} finally {
  await browser.close();
}
