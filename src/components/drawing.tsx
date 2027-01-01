import { ARCH, FRONT, HALF, REAR, WHEEL, body, cabin, plain, type Shape } from "../scenes/body";

const K = 150, N = 72, steps = (n: number) => Array.from({ length: n + 1 }, (_, i) => i / n);
const line = (p: number[][]) => "M" + p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L");

/**
 * The car as flat drawings, cut from the same maths as the 3D one.
 * stage 1 sets wheels and ground, 2 adds the outline, 3 the joints, 4 the contours, 5 the paint.
 */
export default function Drawing({ shape = plain, stage = 5, paint, views = "side", label }: { shape?: Shape; stage?: number; paint?: string; views?: "side" | "two" | "three"; label?: string }) {
  const X = (x: number) => 375 + x * K, Y = (y: number) => 218 - y * K, Z = (z: number) => 385 + z * K, F = (z: number) => 905 + z * K;
  const rows = steps(N), sec = steps(30);
  const crown = rows.map((u) => sec.map((s) => body(u, s, shape)).reduce((a, b) => (b[1] > a[1] ? b : a)));
  const sill = rows.map((u) => body(u, 0, shape)), wide = rows.map((u) => [body(u, 0, shape)[0], Math.max(...sec.map((s) => body(u, s, shape)[2]))]);
  const roof = steps(40).map((a) => cabin(a, 1, shape)), glass = steps(30).map((a) => cabin(0.05 + a * 0.62, 0.72, shape));
  const shell = line([...crown.map((p) => [X(p[0]), Y(p[1])]), ...sill.toReversed().map((p) => [X(p[0]), Y(p[1])])]) + "Z";
  const top = line(roof.map((p) => [X(p[0]), Y(p[1])]));
  const plan = line([...wide.map(([x, z]) => [X(x), Z(z)]), ...wide.toReversed().map(([x, z]) => [X(x), Z(-z)])]) + "Z";
  const on = (n: number) => `draw-set${stage >= n ? " is-on" : ""}`;
  const size = views === "side" ? "20 12 710 243" : views === "two" ? "20 12 710 538" : "20 12 1060 538";
  return (
    <svg aria-hidden={label ? undefined : true} aria-label={label} className="drawing" role={label ? "img" : undefined} viewBox={size}>
      <g className={on(1)}>
        <path className="thin" d={`M20 218H${views === "three" ? 1080 : 730}`} />
        {[FRONT, REAR].map((x) => <g key={x}><circle cx={X(x)} cy={Y(WHEEL)} r={WHEEL * K} /><circle cx={X(x)} cy={Y(WHEEL)} r={WHEEL * K * 0.68} /><path className="thin" d={`M${X(x)} ${Y(WHEEL) - 66}V${views === "side" ? 236 : 530}`} /></g>)}
      </g>
      <g className={on(2)} style={paint && stage >= 5 ? { fill: paint } : undefined}><path d={top + "Z"} /><path d={shell} /></g>
      <g className={on(3)}>
        {[FRONT, REAR].map((x) => <circle className={paint ? "arch" : undefined} cx={X(x)} cy={Y(WHEEL)} key={x} r={ARCH * K} />)}
        {paint && [FRONT, REAR].map((x) => <circle className="tyre" cx={X(x)} cy={Y(WHEEL)} key={x} r={WHEEL * K} />)}
        {[0.424, 0.584, 0.86].map((u) => <path d={line(steps(14).map((s) => { const p = body(u, s * 0.72, shape); return [X(p[0]), Y(p[1])]; }))} key={u} />)}
        <path d={line(glass.map((p) => [X(p[0]), Y(p[1])])) + "Z"} />
      </g>
      {views !== "side" && <g className={on(2)} style={paint && stage >= 5 ? { fill: paint } : undefined}><path d={plan} /><path className="thin" d={`M${X(-HALF) - 20} 385H${X(HALF) + 20}`} /></g>}
      {views !== "side" && <g className={on(3)}><path d={line([...steps(36).map((a) => { const p = cabin(a, 0, shape); return [X(p[0]), Z(p[2])]; }), ...steps(36).toReversed().map((a) => { const p = cabin(a, 0, shape); return [X(p[0]), Z(-p[2])]; })]) + "Z"} /></g>}
      <g className={on(4)}>
        {[0.2, 0.34, 0.48, 0.62, 0.8].map((s) => <g key={s}>
          <path className="thin" d={line(rows.map((u) => { const p = body(u, s, shape); return [X(p[0]), Y(p[1])]; }))} />
          {views !== "side" && [1, -1].map((z) => <path className="thin" d={line(rows.map((u) => { const p = body(u, s, shape); return [X(p[0]), Z(p[2] * z)]; }))} key={z} />)}
        </g>)}
      </g>
      {views === "three" && <g className={on(2)}>
        {[0.5, 0.62, 0.74, 0.84, 0.9, 0.95].map((u) => <path className={u > 0.5 ? "thin" : undefined} d={line([...sec.map((s) => { const p = body(u, s, shape); return [F(p[2]), Y(p[1])]; }), ...sec.toReversed().map((s) => { const p = body(u, s, shape); return [F(-p[2]), Y(p[1])]; })])} key={u} />)}
        <path d={line([...sec.map((f) => { const p = cabin(0.34, f, shape); return [F(p[2]), Y(p[1])]; }), ...sec.toReversed().map((f) => { const p = cabin(0.34, f, shape); return [F(-p[2]), Y(p[1])]; })])} />
        {[1, -1].map((z) => <rect height={WHEEL * 2 * K} key={z} rx="8" width={26} x={F(z * 0.69) - 13} y={Y(WHEEL * 2)} />)}
      </g>}
    </svg>
  );
}
