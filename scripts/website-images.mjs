/* Makes the website's pictures in the sizes a screen needs: `node scripts/website-images.mjs`.
   Reads the JPEGs named in src/app/website (and everything in public/website), writes WebP to public/website/w and the list of
   widths to src/app/website/_components/pictures.json, which `picture()` turns into srcset. Run it after adding a picture. */
import { mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const SRC = "src/app/website", PUB = "public", OUT = "public/website/w";
const WIDTHS = [480, 960, 1800];

const walk = async (dir) => (await Promise.all((await readdir(dir, { withFileTypes: true })).map((e) => (e.isDirectory() ? walk(join(dir, e.name)) : join(dir, e.name))))).flat();

const code = (await Promise.all((await walk(SRC)).filter((f) => /\.tsx?$/.test(f)).map((f) => readFile(f, "utf8")))).join("\n");
// A capture counts as used when its name is written somewhere in the website's code; the till's are numbered.
const used = (f) => { const n = f.split("/").pop().slice(0, -4); return /^till-\d$/.test(n) || new RegExp(`["'\\s{]${n}["':]`).test(code); };
const wanted = new Set((await walk(join(PUB, "website"))).filter((f) => f.endsWith(".jpg") && used(f)).map((f) => f.slice(PUB.length)));
for (const [m] of code.matchAll(/\/(?:demo|seed)\/[\w/.-]+\.jpg/g)) wanted.add(m);

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
const list = {};
let before = 0, after = 0;
await Promise.all([...wanted].sort().map(async (src) => {
  const file = join(PUB, src);
  const { width } = await sharp(file).metadata();
  const screen = src.includes("/dark");   // small type: keep it sharp
  // Every step the picture is wide enough for, and its own width when the largest step would lose something you could see.
  const widths = WIDTHS.filter((w) => w <= width);
  if (width < WIDTHS.at(-1) && width > (widths.at(-1) ?? 0) * 1.25) widths.push(width);
  const name = src.slice(1, -4).replaceAll("/", "-");
  for (const w of widths) {
    const out = join(OUT, `${name}-${w}.webp`);
    await sharp(file).resize({ width: w }).webp({ quality: screen ? 80 : 74, effort: 4, smartSubsample: screen }).toFile(out);
    if (w === widths.at(-1)) { const n = (await stat(out)).size; after += n; }
  }
  { const n = (await stat(file)).size; before += n; }
  list[src] = widths;
}));
await writeFile(join(SRC, "_components/pictures.json"), JSON.stringify(Object.fromEntries(Object.entries(list).sort()), null, 1) + "\n");
console.log(`${wanted.size} pictures, full size ${Math.round(before / 1024)} KB as JPEG, ${Math.round(after / 1024)} KB as WebP`);
