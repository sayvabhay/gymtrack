// Renders public/icon.svg into the PNG sizes the manifest and iOS need.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { readFileSync } from 'node:fs';
const svg = readFileSync(new URL('../public/icon.svg', import.meta.url), 'utf8');
const out = (p) => new URL(`../public/${p}`, import.meta.url).pathname;
const browser = await chromium.launch();
const page = await browser.newPage();
async function render(size, file, pad = 0) {
  await page.setViewportSize({ width: size, height: size });
  const inner = size - pad * 2;
  // maskable: full-bleed background, logo inside the safe zone
  await page.setContent(`<body style="margin:0;background:#0060df;display:grid;place-items:center;height:${size}px">
    <div style="width:${inner}px;height:${inner}px">${svg.replace('<svg ', `<svg width="${inner}" height="${inner}" `)}</div></body>`);
  await page.screenshot({ path: out(file), omitBackground: false });
}
await render(192, 'icons/icon-192.png');
await render(512, 'icons/icon-512.png');
await render(512, 'icons/maskable-512.png', 60);
await render(180, 'apple-touch-icon.png');
await browser.close();
console.log('icons written');
