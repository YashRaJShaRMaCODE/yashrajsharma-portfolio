/** A car body as a short link: four lines, a paint, a room and a name. */
export const paints = [
  { name: "racing green", hex: "#1f4a3f" }, { name: "river blue", hex: "#33558d" }, { name: "trail clay", hex: "#9a5238" }, { name: "ledger olive", hex: "#6d7236" },
  { name: "midnight navy", hex: "#22345c" }, { name: "marigold", hex: "#c58a24" }, { name: "stone", hex: "#8d918f" }, { name: "soot", hex: "#1d1e20" },
];
export const lines = [
  { id: "nose", label: "Nose", low: "short", high: "long" }, { id: "roof", label: "Roof", low: "low", high: "tall" },
  { id: "tail", label: "Tail", low: "short", high: "long" }, { id: "hips", label: "Hips", low: "slim", high: "wide" },
];
export const start = { name: "", shape: { nose: 0.3, roof: 0, tail: 0, hips: 0.3 }, paint: 1, dark: true };

const first = (v) => (Array.isArray(v) ? v[0] : v) ?? "";
const whole = (v, max, other) => (/^\d{1,2}$/.test(v) && Number(v) <= max ? Number(v) : other);

/** @param {Record<string, string | string[] | undefined>} q */
export function readBuild(q) {
  const s = first(q.s).split("-");
  return {
    name: first(q.n).replace(/\s+/g, " ").trim().slice(0, 24),
    shape: /** @type {typeof start.shape} */ (Object.fromEntries(lines.map((l, i) => [l.id, whole(s[i] ?? "", 20, start.shape[l.id] * 10 + 10) / 10 - 1]))),
    paint: whole(first(q.p), paints.length - 1, start.paint),
    dark: first(q.r) !== "1",
  };
}
export function buildPath(b) {
  const q = new URLSearchParams({ n: b.name, s: lines.map((l) => Math.round(b.shape[l.id] * 10 + 10)).join("-"), p: String(b.paint), r: b.dark ? "0" : "1" });
  return `/build?${q}`;
}
/** "Long nose, low roof, wide hips. Painted river blue." Lines near the middle go unmentioned. */
export function describe(b) {
  const said = lines.filter((l) => Math.abs(b.shape[l.id]) > 0.25).map((l) => `${b.shape[l.id] < 0 ? l.low : l.high} ${l.id}`).join(", ") || "drawn by the book";
  return `${said[0].toUpperCase()}${said.slice(1)}. Painted ${paints[b.paint].name}.`;
}
