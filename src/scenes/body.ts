/** The car body as plain maths, so the 3D car and the flat drawings come from the same lines. */
export type Shape = { nose: number; roof: number; tail: number; hips: number };
export const plain: Shape = { nose: 0, roof: 0, tail: 0, hips: 0 };

export const HALF = 2.2, WHEEL = 0.335, FRONT = 1.3, REAR = -1.24, ARCH = 0.39;

const bump = (t: number, at: number, w: number) => Math.exp(-(((t - at) / w) ** 2));
const round = (t: number, n: number) => (1 - Math.min(1, Math.abs(t)) ** n) ** (1 / n);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (k: number) => { const c = Math.min(1, Math.max(0, k)); return c * c * (3 - 2 * c); };

/** One uniform cubic B-spline through a short list of control points: no kinks, so reflections run clean. */
function spline(p: number[][], s: number): [number, number] {
  const n = p.length - 1, f = Math.min(n - 1e-6, Math.max(0, s * n)), i = Math.floor(f), k = f - i;
  const at = (j: number) => p[j < 0 ? 0 : j > n ? n : j];
  const w = [(1 - k) ** 3 / 6, (3 * k ** 3 - 6 * k * k + 4) / 6, (-3 * k ** 3 + 3 * k * k + 3 * k + 1) / 6, k ** 3 / 6];
  let y = 0, z = 0;
  for (let j = 0; j < 4; j++) {
    // mirror past the centre line so the two halves meet flat
    const a = i + j - 1, q = a > n ? [p[2 * n - a][0], -p[2 * n - a][1]] : at(a);
    y += w[j] * q[0]; z += w[j] * q[1];
  }
  return [y, z];
}

/** Lower body. u runs tail (0) to nose (1), s runs sill (0) to centre line (1). Returns x, y and half width z. */
export function body(u: number, s: number, c: Shape): [number, number, number] {
  const t = -Math.cos(Math.PI * Math.min(1, Math.max(0, u)));
  const long = HALF + (t > 0 ? 0.24 * c.nose * t : 0.2 * c.tail * -t);
  const end = t > 0 ? round(t, 2.5) : round(t, 2.9), plan = t > 0 ? round(t, 2.75) : round(t, 3);
  const w = 0.87 * plan * (1 + (0.05 + 0.05 * c.hips) * bump(t, -0.56, 0.25) + 0.025 * bump(t, 0.58, 0.22) - 0.035 * bump(t, 0.02, 0.28));
  const mid = t > 0 ? 0.47 : 0.56;
  const sill = mix(mid, 0.2 + 0.1 * Math.abs(t) ** 5, end);
  const crown = mix(mid, 0.77 + 0.1 * bump(t, 0.56, 0.26) + (0.13 + 0.06 * c.hips) * bump(t, -0.56, 0.3) - 0.05 * bump(t, 0.02, 0.24), end);
  const middle = mix(mid, 0.8 + 0.03 * bump(t, 0.25, 0.3) + 0.05 * bump(t, -0.6, 0.35), t > 0 ? round(t, 2.1) : end);
  const h = crown - sill;
  const [y, z] = spline([
    [sill, 0.9], [sill + h * 0.2, 0.985], [sill + h * 0.55, 1.03], [sill + h * 0.9, 0.97], [crown + h * 0.06, 0.78], [mix(crown, middle, 0.55), 0.56], [middle, 0.28], [middle + 0.012, 0],
  ], s);
  return [t * long, y, z * w];
}

/** Cabin. a runs windscreen foot (0) to tail (1), f runs belt (0) to roof centre (1). */
export function cabin(a: number, f: number, c: Shape): [number, number, number] {
  const back = -1.86 - 0.16 * c.tail, x = mix(0.66, back, a);
  const rise = ease(a / 0.34) ** 0.82, fall = 1 - ease((a - 0.36) / 0.66) ** (1.12 + 0.3 * c.roof);
  const tall = (0.47 + 0.07 * c.roof) * rise * fall;
  const wide = 0.7 * mix(0.9, 1, ease(a / 0.3)) * (1 - 0.42 * ease((a - 0.45) / 0.55));
  const th = (f * Math.PI) / 2, up = Math.sin(th) ** 0.86, out = Math.cos(th) ** 0.62;
  const z = wide * out * (1 - 0.2 * up);
  // the screen and the back window wrap round in plan
  const wrap = (z / 0.7) ** 2;
  return [x - 0.34 * wrap * (1 - ease(a / 0.3)) + 0.12 * wrap * ease((a - 0.5) / 0.5), 0.74 + tall * up, z];
}

/** Where along the body a point x falls, as u. */
const along = (x: number, c: Shape) => {
  let lo = 0, hi = 1;
  for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (body(m, 0.3, c)[0] < x) lo = m; else hi = m; }
  return (lo + hi) / 2;
};
/** Height of the bottom edge. */
export const sill = (x: number, c: Shape) => body(along(x, c), 0, c)[1];
/** Outer half width of the body at a height, by walking up the section. */
export function side(x: number, y: number, c: Shape): number {
  const u = along(x, c);
  let lo = 0, hi = 0.62;
  for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (body(u, m, c)[1] < y) lo = m; else hi = m; }
  return body(u, (lo + hi) / 2, c)[2];
}
