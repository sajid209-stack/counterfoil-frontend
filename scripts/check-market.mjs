/** Crawls a running site (BASE, default http://localhost:3222) from both home pages and fails on
 *  - a page that does not answer 200, or a section link with nothing at the end of it;
 *  - a link from one country's pages into the other's (the country switch excepted);
 *  - Bangladesh's money, payments, places or names on the United States pages, in text, labels or titles.
 *  Policies and jobs are the same text in both countries (most jobs are in Dhaka), and the company page names its offices, so
 *  their body is not read for words. */
const BASE = process.env.BASE ?? "http://localhost:3222";
const BANGLADESH = /৳|taka\b|bkash|nagad|rocket\b(?!rez)|bangla|dhaka|lalbagh|sundarban|chattogram|sylhet|uttara|\bVAT\b|turf\b|\btills?\b|\bSMS\b|haque|hossain|rahman|akter|chowdhury|nogor|ternary|futsal|colour|centre\b|catalogue|enrolment|cancelled|\b1[3-9]:\d\d\b/i;
const text = (h) => h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]*?\b(?:alt|title|aria-label|content)="([^"]*)"[^>]*>/g, " $1 ").replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ");
const seen = new Map(), bad = [], anchors = [];

async function visit(path, market) {
  if (seen.has(path)) return;
  seen.set(path, null);
  const res = await fetch(BASE + path, { redirect: "manual" });
  if (res.status !== 200) return void bad.push(`${path}: ${res.status}`);
  const html = await res.text();
  seen.set(path, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  const body = html.replace(/<div role="group" aria-label="Country"[\s\S]*?<\/div>/g, "").replace(/<link rel="alternate"[^>]*>/g, "");
  if (market === "us") {
    const words = text(path.includes("/careers") ? "" : /\/(legal|about|press)(\/|$)/.test(path) ? body.replace(/<main[\s\S]*<\/main>/, "") : body);
    for (const m of words.matchAll(new RegExp(BANGLADESH, "gi"))) bad.push(`${path}: “${words.slice(Math.max(0, m.index - 40), m.index + 40)}”`);
  }
  const next = [];
  for (const [, raw] of body.matchAll(/<a\s[^>]*?href="([^"]+)"/g)) {
    const [to, hash] = raw.replace(/&amp;/g, "&").split("#");
    if (hash) anchors.push([path, to.split("?")[0] || path, hash]);
    if (!to.startsWith("/website")) continue;
    const at = to.split("?")[0];
    if (/\.\w+$/.test(at)) continue;
    if (!at.startsWith(`/website/${market}`)) bad.push(`${path}: links to ${at}`);
    else next.push(at);
  }
  await Promise.all(next.map((p) => visit(p, market)));
}

for (const market of ["bd", "us"]) await visit(`/website/${market}`, market);
for (const [from, to, hash] of anchors) if (seen.get(to) && !seen.get(to).has(hash)) bad.push(`${from}: no #${hash} on ${to}`);
const found = [...new Set(bad)];
console.log(`${seen.size} pages read, ${found.length} problems`);
for (const b of found) console.log("  " + b);
process.exit(found.length ? 1 : 0);
