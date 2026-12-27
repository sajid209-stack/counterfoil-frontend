/* Counterfoil's colours for the brand page and its downloads. The scales are the ones in src/app/globals.css:
   scripts/brand-kit.mjs stops if a value here and there stop matching. */
export const PALETTE = [
  { name: "Ink", hex: "#141413", token: "neutral-950", on: "#F5F2EB", use: "Grounds and text. Most of what we make starts here." },
  { name: "Paper", hex: "#F5F2EB", token: "neutral-50", on: "#141413", use: "The light ground. Warm, so it never looks clinical." },
  { name: "Ember", hex: "#F94A00", token: "brand-500", on: "#FFFFFF", use: "The one thing to notice. A button, a line, a light." },
  { name: "White", hex: "#FFFFFF", token: "white", on: "#141413", use: "Cards on paper, and the logo on anything dark." },
];

export const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
export const SCALES = [
  { id: "brand", name: "Ember", use: "Actions and emphasis", hex: ["#fff5ee", "#ffe6d5", "#ffc9a8", "#ffa572", "#ff7a3d", "#f94a00", "#d63d00", "#aa3000", "#802500", "#541900", "#2d0d00"] },
  { id: "neutral", name: "Warm grey", use: "Text, lines and grounds", hex: ["#f5f2eb", "#efece5", "#e2ded5", "#d1cdc3", "#b8b3a8", "#969188", "#706c65", "#514e48", "#383632", "#22211f", "#141413"] },
  { id: "green", name: "Green", use: "Success", hex: ["#f0fdf4", "#dcfce7", "#bbf7d0", "#86efac", "#4ade80", "#22c55e", "#16a34a", "#15803d", "#166534", "#14532d", "#052e16"] },
  { id: "amber", name: "Amber", use: "Warning", hex: ["#fffbeb", "#fef3c7", "#fde68a", "#fcd34d", "#fbbf24", "#f59e0b", "#d97706", "#b45309", "#92400e", "#78350f", "#451a03"] },
  { id: "red", name: "Red", use: "Danger", hex: ["#fef2f2", "#fee2e2", "#fecaca", "#fca5a5", "#f87171", "#ef4444", "#dc2626", "#b91c1c", "#991b1b", "#7f1d1d", "#450a0a"] },
  { id: "blue", name: "Blue", use: "Information", hex: ["#eff6ff", "#dbeafe", "#bfdbfe", "#93c5fd", "#60a5fa", "#3b82f6", "#2563eb", "#1d4ed8", "#1e40af", "#1e3a8a", "#172554"] },
];

/** "red-700" to its hex. */
export function hexOf(token) {
  if (token === "white") return "#ffffff";
  const [id, step] = token.split("-");
  return SCALES.find((s) => s.id === id).hex[STEPS.indexOf(Number(step))];
}

/** What a colour says. Each has three parts, text, ground and line, in light and in dark. */
export const FUNCTIONAL = [
  { name: "Success", scale: "green", says: "It worked, or it is settled.", eg: "Paid", light: ["green-800", "green-50", "green-200"], dark: ["green-400", "green-950", "green-900"] },
  { name: "Warning", scale: "amber", says: "It needs a look, but nothing is broken.", eg: "Due tomorrow", light: ["amber-800", "amber-50", "amber-200"], dark: ["amber-400", "amber-950", "amber-900"] },
  { name: "Danger", scale: "red", says: "It failed, or it cannot be undone.", eg: "Refund failed", light: ["red-700", "red-50", "red-200"], dark: ["red-400", "red-950", "red-900"] },
  { name: "Information", scale: "blue", says: "Good to know. Nothing to do.", eg: "Sold on Viator", light: ["blue-700", "blue-50", "blue-200"], dark: ["blue-400", "blue-950", "blue-900"] },
];

/** The same job in light and in dark. */
export const MODES = [
  { name: "Page", light: "neutral-50", dark: "neutral-950" },
  { name: "Card", light: "white", dark: "neutral-900" },
  { name: "Line", light: "neutral-200", dark: "neutral-800" },
  { name: "Text", light: "neutral-900", dark: "neutral-100" },
  { name: "Quiet text", light: "neutral-600", dark: "neutral-500" },
  { name: "Action", light: "brand-500", dark: "brand-500" },
  { name: "Orange text", light: "brand-700", dark: "brand-300" },
];

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export function written(hex, as) {
  const [r, g, b] = rgb(hex);
  if (as === "RGB") return `rgb(${r} ${g} ${b})`;
  if (as === "HSL") {
    const [x, y, z] = [r / 255, g / 255, b / 255], hi = Math.max(x, y, z), lo = Math.min(x, y, z), d = hi - lo, l = (hi + lo) / 2;
    const h = !d ? 0 : hi === x ? ((y - z) / d + 6) % 6 : hi === y ? (z - x) / d + 2 : (x - y) / d + 4;
    return `hsl(${Math.round(h * 60)} ${Math.round((d ? d / (1 - Math.abs(2 * l - 1)) : 0) * 100)}% ${Math.round(l * 100)}%)`;
  }
  return hex.toUpperCase();
}
/** What to write on a colour. Black never goes on ember, so from its step 500 on that scale is always white. */
export function textOn(id, step, hex) {
  return id === "brand" && step >= 500 ? "#ffffff" : contrast(hex, "#ffffff") > contrast(hex, "#141413") ? "#ffffff" : "#141413";
}
/** WCAG contrast between two colours. */
export function contrast(a, b) {
  const [x, y] = [a, b].map((h) => rgb(h).map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0));
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
