/*
 * Builds public/brand: every logo as SVG and PNG, the colours as CSS and JSON, the guidelines as a PDF, and one zip of it all.
 *
 *   npm run dev              # or any running copy of the app: the PDF borrows its typeface
 *   npm run brand:kit        # BASE=http://localhost:3000 by default
 *
 * The artwork and the colours come from src/app/website/v2/brand/_lib, the same files the brand page draws from.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import sharp from "sharp";
import { FILES, SHAPES, svgFile } from "../src/app/website/v2/brand/_lib/art.mjs";
import { FUNCTIONAL, MODES, PALETTE, SCALES, STEPS, hexOf, textOn, written } from "../src/app/website/v2/brand/_lib/colours.mjs";

const OUT = "public/brand";
const BASE = process.env.BASE || "http://localhost:3000";
const playwright = await import(process.env.PLAYWRIGHT || "playwright-core");
const { chromium } = playwright.default ?? playwright;

/* The brand's colours are the products' colours. */
const css = readFileSync("src/app/globals.css", "utf8");
for (const s of SCALES) s.hex.forEach((hex, i) => {
  const real = css.match(new RegExp(`--color-${s.id}-${STEPS[i]}:\\s*(#[0-9a-f]{6})`, "i"))?.[1].toLowerCase();
  if (real !== hex) throw new Error(`${s.id}-${STEPS[i]} is ${hex} here and ${real} in globals.css`);
});

rmSync(OUT, { recursive: true, force: true });
const put = (name, data) => { mkdirSync(dirname(`${OUT}/${name}`), { recursive: true }); writeFileSync(`${OUT}/${name}`, data); };

for (const [name, kind, colour, width] of FILES) {
  const svg = svgFile(kind, colour);
  put(`${name}.svg`, svg + "\n");
  put(`${name}.png`, await sharp(Buffer.from(svg), { density: (72 * width) / SHAPES[kind][0] }).resize(width).png({ compressionLevel: 9 }).toBuffer());
}
put("colour/counterfoil-colours.css", `/* Counterfoil colours */\n:root {\n${SCALES.map((s) => s.hex.map((h, i) => `  --counterfoil-${s.id === "brand" ? "ember" : s.id}-${STEPS[i]}: ${h};`).join("\n")).join("\n\n")}\n}\n`);
put("colour/counterfoil-colours.json", JSON.stringify({ palette: Object.fromEntries(PALETTE.map((c) => [c.name, c.hex])), scales: Object.fromEntries(SCALES.map((s) => [s.name, Object.fromEntries(s.hex.map((h, i) => [STEPS[i], h]))])) }, null, 2) + "\n");

/* ── the PDF ── */
const art = (kind, colour, style = "") => svgFile(kind, colour).replace("<svg ", `<svg style="${style}" `);
let n = 0;
const page = (title, text, body, dark = false) => `<section class="${dark ? "dark" : ""}"><header><h2>${title}</h2><p>${text}</p></header><div class="body">${body}</div><footer>${art("mark", dark ? "#F5F2EB" : "#141413", "height:16px;width:auto")}<span>Counterfoil brand guidelines</span><span>${++n + 1}</span></footer></section>`;
const plate = (kind, ground, colour, h, label) => `<figure><div style="background:${ground}">${art(kind, colour, `height:${h}px;width:auto`)}</div><figcaption>${label}</figcaption></figure>`;
const wrong = (label, ground, body) => `<figure><div style="background:${ground}">${body}</div><figcaption>${label}</figcaption></figure>`;
const L = (style, colour = "#000000") => art("logo", colour, `height:38px;width:auto;${style}`);
const swatch = (h, label, on) => `<div style="background:${h};color:${on}"><b>${label}</b><span>${h.toUpperCase()}</span></div>`;
const T = 80 / 3;
const space = `<svg viewBox="${-T - 8} ${-T - 8} ${470 + 2 * T + 16} ${80 + 2 * T + 16}" style="height:300px"><rect x="${-T}" y="${-T}" width="${470 + 2 * T}" height="${80 + 2 * T}" fill="#F94A00" fill-opacity=".1" stroke="#F94A00" stroke-width=".7" stroke-dasharray="4 3"/><rect width="470" height="80" fill="#F5F2EB"/>${SHAPES.logo[2]}${[[-T, -T], [470, -T], [-T, 80], [470, 80]].map(([x, y]) => `<rect x="${x}" y="${y}" width="${T}" height="${T}" fill="#F94A00" fill-opacity=".85"/>`).join("")}</svg>`;

const pages = [
  `<section class="dark cover">${art("mark", "#F5F2EB", "height:300px;width:auto")}<h1>Counterfoil<br>brand guidelines</h1><p>counterfoil.app</p></section>`,
  page("Counterfoil logo", "The mark and the name, side by side. It speaks for the company and for Counterfoil OS.", `<div class="two">${plate("logo", "#FFFFFF", "#000000", 74, "Black, for light grounds")}${plate("logo", "#141413", "#FFFFFF", 74, "White, for dark grounds")}</div>`),
  page("Counterfoil Go logo", "For the till and the gate scanner only. The orange streaks and GO belong to it: never add them to the Counterfoil logo. Keep this one off ember, where its own orange would vanish.", `<div class="two">${plate("go", "#FFFFFF", "#000000", 66, "For light grounds")}${plate("go", "#141413", "#FFFFFF", 66, "For dark grounds")}</div>`),
  page("Mark and app icons", "Use the mark alone where the name is already close by, or where there is no room for it.", `<div class="four">${plate("mark", "#FFFFFF", "#000000", 130, "Counterfoil mark")}${plate("goMark", "#FFFFFF", "#000000", 130, "Counterfoil Go mark")}${plate("icon", "#E2DED5", "#FFFFFF", 160, "Counterfoil app icon")}${plate("goIcon", "#E2DED5", "#000000", 160, "Counterfoil Go app icon")}</div>`),
  page("Construction", "The torn edge has three notches, evenly spaced. The step from one to the next, a third of the mark, is the space to keep clear on every side. On screen, never show the logo under 20 px high or the mark under 16 px. In print, 6 mm and 5 mm.", `<div class="mid">${space}</div>`),
  page("Colour versions", "The logo is black or white. Pick the one that stands out more. On ember it is always white.", `<div class="four">${plate("logo", "#FFFFFF", "#000000", 34, "Black on white")}${plate("logo", "#F5F2EB", "#000000", 34, "Black on paper")}${plate("logo", "#141413", "#FFFFFF", 34, "White on ink")}${plate("logo", "#F94A00", "#FFFFFF", 34, "White on ember")}</div>`),
  page("Logo misuse", "Use the files as they are. If it looks like one of these, start again from the download.", `<div class="four six">${[
    wrong("Do not stretch it", "#FFFFFF", L("transform:scale(1.18,.7)")),
    wrong("Do not tilt it", "#FFFFFF", L("transform:rotate(-12deg)")),
    wrong("Do not recolour it", "#FFFFFF", L("", "#7C3AED")),
    wrong("Do not put black on ember", "#F94A00", L("")),
    wrong("Do not outline it", "#FFFFFF", L("overflow:visible;fill:none;stroke:#000;stroke-width:1.6")),
    wrong("Do not add a shadow or glow", "#FFFFFF", `<div style="position:relative">${L("position:absolute;left:6px;top:6px;opacity:.25")}${L("position:relative;display:block")}</div>`),
    wrong("Do not move its parts", "#FFFFFF", `<div class="swap"><svg viewBox="97 0 373 80" style="height:38px">${SHAPES.logo[2].slice(SHAPES.logo[2].indexOf("<path fill-rule"))}</svg>${art("mark", "#000000", "height:38px;width:auto")}</div>`),
    wrong("Do not retype the name", "#FFFFFF", `<span style="font:italic 40px Georgia,serif;color:#000">Counterfoil</span>`),
  ].join("")}</div>`),
  page("Colour palette", "Ink and paper carry nearly everything. Ember is for the one thing to notice.", `<div class="bar">${PALETTE.map((c, i) => `<div style="background:${c.hex};color:${c.on};flex:${[4.6, 3, 2.2, 2.2][i]}"><b>${c.name}</b><p>${c.use}</p><span>${written(c.hex, "HEX")}<br>${written(c.hex, "RGB")}<br>${written(c.hex, "HSL")}</span></div>`).join("")}</div>`),
  page("Colour scales", "Six scales of eleven steps, from 50 to 950. Every colour in the products is one of these.", `<div class="scales">${SCALES.map((s) => `<div><p><b>${s.name}</b>${s.use}</p>${s.hex.map((h, i) => swatch(h, STEPS[i], textOn(s.id, STEPS[i], h))).join("")}</div>`).join("")}</div>`),
  page("Functional colour", "These four mean something, so never use them as decoration. Always say it in words too.", `<div class="four">${FUNCTIONAL.map((f) => `<figure class="fn">${["light", "dark"].map((m) => `<div style="background:${m === "light" ? "#FFFFFF" : "#22211F"}"><span style="color:${hexOf(f[m][0])};background:${hexOf(f[m][1])};border:1px solid ${hexOf(f[m][2])}">${f.eg}</span></div>`).join("")}<figcaption><b>${f.name}</b><br>${f.says}</figcaption></figure>`).join("")}</div>`),
  page("Light and dark", "Same layout, same words, same ember. Only the greys change places.", `<table><tr><th></th><th>Light</th><th>Dark</th></tr>${MODES.map((m) => `<tr><td>${m.name}</td>${["light", "dark"].map((k) => `<td><i style="background:${hexOf(m[k])}"></i>${m[k]}<span>${hexOf(m[k]).toUpperCase()}</span></td>`).join("")}</tr>`).join("")}</table>`),
  `<section class="dark cover end"><h1>Not sure?<br>Ask us.</h1><p>counterfoil.app/contact</p><p class="fine">All Counterfoil trademarks and copyrights are the sole property of Counterfoil, Inc. and may not be used without prior written permission. When a credit line is needed, use: “Counterfoil is a registered trademark of Counterfoil, Inc. All rights reserved.”</p></section>`,
];
const style = `@page{size:1600px 900px;margin:0}*{box-sizing:border-box;margin:0}html,body{background:none!important}body{font-family:var(--cf-f),Inter,sans-serif;color:#22211f;-webkit-print-color-adjust:exact}
section{position:relative;width:1600px;height:900px;padding:88px 96px;background:#F5F2EB;break-after:page;overflow:hidden;display:flex;flex-direction:column}section:last-child{break-after:auto}.dark{background:#141413;color:#F5F2EB}
header{display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:start}h2{font-size:56px;font-weight:600;letter-spacing:-.04em;line-height:1}header p{font-size:21px;line-height:1.5;color:#514e48;max-width:640px}
.body{flex:1;margin:56px 0 44px;min-height:0;display:flex}.body>*{flex:1}footer{display:flex;gap:14px;align-items:center;font-size:14px;color:#706c65}footer span:last-child{margin-left:auto}
.two,.four{display:grid;gap:24px;grid-template-columns:1fr 1fr}.four{grid-template-columns:repeat(4,1fr)}.six{grid-template-rows:1fr 1fr}figure{display:flex;flex-direction:column;min-height:0}figure>div{flex:1;box-shadow:inset 0 0 0 1px rgb(20 20 19/.1);border-radius:24px;display:grid;place-items:center;overflow:hidden}figcaption{padding-top:14px;font-size:16px;line-height:1.45;color:#514e48}figcaption b{color:#22211f}
.mid{display:grid;place-items:center}.swap{display:flex;gap:9px}.bar{display:flex;border:1px solid #d1cdc3;border-radius:28px;overflow:hidden}.bar>div{padding:32px;display:flex;flex-direction:column}.bar b{font-size:28px;letter-spacing:-.03em}.bar p{margin-top:10px;font-size:19px;font-weight:600;line-height:1.4;max-width:280px}.bar span{margin-top:auto;font-size:19px;font-weight:600;line-height:1.6}
.scales{display:grid;gap:10px}.scales>div{display:grid;grid-template-columns:200px repeat(11,1fr);gap:4px}.scales p{font-size:14px;color:#706c65}.scales p b{display:block;font-size:18px;color:#22211f}.scales>div>div{border-radius:8px;padding:9px 10px;font-size:12px;display:flex;flex-direction:column;justify-content:space-between}
.fn{gap:10px}.fn span{padding:9px 16px;border-radius:99px;font-size:19px;font-weight:500}
table{border-collapse:collapse;font-size:20px;align-self:start}td,th{padding:15px 0;border-bottom:1px solid #d1cdc3;text-align:left;font-weight:500}th{font-size:15px;color:#706c65}td i{display:inline-block;width:30px;height:30px;border-radius:9px;border:1px solid #b8b3a8;vertical-align:middle;margin-right:14px}td span{margin-left:14px;color:#706c65;font-weight:400}
.cover{justify-content:flex-end}.cover>svg{position:absolute;right:120px;top:110px}.cover h1{font-size:112px;line-height:.96;letter-spacing:-.05em;font-weight:600}.cover>p{margin-top:32px;font-size:22px;color:#b8b3a8}.cover>.fine{font-size:15px;line-height:1.6;max-width:760px;color:#969188}`;

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const tab = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
await tab.goto(`${BASE}/website/v2`);
await tab.evaluate(([html, css]) => {
  const face = getComputedStyle(document.querySelector("#cf-root")).fontFamily;
  document.querySelectorAll("style").forEach((s) => s.remove());
  document.body.className = "";
  document.body.innerHTML = `<style>${css.replace("var(--cf-f),Inter,sans-serif", face)}</style>${html}`;
}, [pages.join(""), style]);
await tab.evaluate(() => document.fonts.ready.then(() => 1));
await tab.waitForTimeout(800);
put("counterfoil-brand-guidelines.pdf", await tab.pdf({ width: "1600px", height: "900px", printBackground: true }));
await browser.close();

execFileSync("zip", ["-q", "-r", "-X", "counterfoil-brand-assets.zip", ".", "-x", "*.zip"], { cwd: OUT });
const size = (f) => `${Math.round(readFileSync(`${OUT}/${f}`).length / 1024)} KB`;
console.log(`${FILES.length * 2} logo files, PDF ${size("counterfoil-brand-guidelines.pdf")}, zip ${size("counterfoil-brand-assets.zip")}`);
