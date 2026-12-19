// Generate the brand assets Next.js picks up by file convention:
//   app/favicon.ico, app/apple-icon.png, app/opengraph-image.png
// The mark is typeset in the site's own font so it matches the header wordmark.
//
//   node scripts/generate-brand-assets.mjs
//
// Needs the locked Playwright Chromium (`npx playwright install chromium`).
import { createRequire } from "node:module";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright-core");

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const app = path.join(root, "app");
const blue = "#3f31d9";
const font = await readFile(
  path.join(
    root,
    "node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2",
  ),
);

const document = (
  css,
  body,
) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:"Plus Jakarta Sans Variable";src:url(data:font/woff2;base64,${font.toString("base64")}) format("woff2");font-weight:200 800;font-display:block}
*{box-sizing:border-box;margin:0}
html,body{background:#fff}
body{font-family:"Plus Jakarta Sans Variable",system-ui,sans-serif}
${css}
</style></head><body>${body}</body></html>`;

// The header wordmark, scaled up: 900 weight, -0.09em tracking, a 6px radius
// on a 40 by 36 badge. Corners stay transparent for the favicon and are filled
// for the home-screen icon, which the operating system masks.
const iconCss = `#mark{width:512px;height:512px;border-radius:110px;background:${blue};color:#fff;display:grid;place-items:center;font-weight:900;font-size:296px;letter-spacing:-0.07em;line-height:1;padding:0 30px 22px 12px}`;

const socialCss = `body{width:1200px;height:630px;background:${blue};color:#fff;padding:52px 60px 48px;display:flex;flex-direction:column;justify-content:space-between}
.brand{display:flex;align-items:center;gap:16px}
.mark{display:inline-grid;place-items:center;background:#fff;color:${blue};font-weight:800;font-size:36px;letter-spacing:-0.07em;line-height:1;min-height:64px;padding:0 18px 5px 12px;border-radius:8px}
.brand strong{display:block;font-size:29px;font-weight:800;line-height:1.1}
.brand div span{display:block;font-size:16px;opacity:.82;margin-top:2px}
h1{font-size:66px;line-height:1.06;font-weight:800;letter-spacing:-0.025em;max-width:980px}
.tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
.tile{background:#fff;color:#1a1a1a;border-radius:7px;padding:18px 20px 20px}
.tile i{display:inline-block;padding:4px 11px;border-radius:999px;font-size:14px;font-weight:700;font-style:normal;background:var(--stamp)}
.tile b{display:block;font-size:24px;font-weight:800;line-height:1.15;margin-top:40px}
.foot{font-size:17px;opacity:.85}`;

const socialBody = `<div class="brand"><span class="mark">No</span><div><strong>Money</strong><span>The No Series</span></div></div>
<h1>What do you need to do with your money?</h1>
<div class="tiles">
  <div class="tile" style="--stamp:#b5c995"><i>Fixed deposits &amp; savings</i><b>Park money</b></div>
  <div class="tile" style="--stamp:#f4ed36"><i>Prepaid dollar cards</i><b>Pay in dollars</b></div>
  <div class="tile" style="--stamp:#f8c1ba"><i>Mobile banking &amp; everyday costs</i><b>Bank from my phone</b></div>
</div>
<p class="foot">Independent bank rates and fees for Nepal · every figure carries its source</p>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
  });

  // 1. Sharing image, exactly 1200 by 630.
  await page.setContent(document(socialCss, socialBody), {
    waitUntil: "load",
  });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: path.join(app, "opengraph-image.png"),
    clip: { x: 0, y: 0, width: 1200, height: 630 },
  });

  // 2. The mark at 512 px, resampled in one pass for each icon size.
  await page.setContent(
    document(
      "html,body{background:transparent}" + iconCss,
      `<div id="mark">No</div>`,
    ),
    { waitUntil: "load" },
  );
  await page.evaluate(() => document.fonts.ready);
  const master = (
    await page
      .locator("#mark")
      .screenshot({ type: "png", omitBackground: true })
  ).toString("base64");
  const icons = await page.evaluate(async (source) => {
    const image = new Image();
    image.src = "data:image/png;base64," + source;
    await new Promise((done) => (image.onload = done));
    const render = (size, fillCorners) => {
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const context = canvas.getContext("2d");
      if (fillCorners) {
        context.fillStyle = "#3f31d9";
        context.fillRect(0, 0, size, size);
      }
      context.imageSmoothingQuality = "high";
      context.drawImage(image, 0, 0, size, size);
      return canvas.toDataURL("image/png").split(",")[1];
    };
    return {
      favicon: [16, 32, 48].map((size) => render(size, false)),
      apple: render(180, true),
    };
  }, master);

  // 3. favicon.ico: an icon directory that wraps PNG images.
  const images = icons.favicon.map((png, index) => ({
    size: [16, 32, 48][index],
    png: Buffer.from(png, "base64"),
  }));
  const header = Buffer.alloc(6);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  const directory = Buffer.alloc(16 * images.length);
  let offset = 6 + directory.length;
  images.forEach((image, index) => {
    const at = 16 * index;
    directory.writeUInt8(image.size, at);
    directory.writeUInt8(image.size, at + 1);
    directory.writeUInt16LE(1, at + 4);
    directory.writeUInt16LE(32, at + 6);
    directory.writeUInt32LE(image.png.length, at + 8);
    directory.writeUInt32LE(offset, at + 12);
    offset += image.png.length;
  });
  await writeFile(
    path.join(app, "favicon.ico"),
    Buffer.concat([header, directory, ...images.map((image) => image.png)]),
  );
  await writeFile(
    path.join(app, "apple-icon.png"),
    Buffer.from(icons.apple, "base64"),
  );
  console.log(
    "wrote app/favicon.ico, app/apple-icon.png, app/opengraph-image.png",
  );
} finally {
  await browser.close();
}
