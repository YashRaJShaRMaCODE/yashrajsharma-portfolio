import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ARCH, FRONT, REAR, WHEEL, body, cabin, plain, side, sill, type Shape } from "./body";
import type { SceneApi } from "./types";

/**
 * A coachbuilt car, made the old way: a wire buck, hand-beaten panels, polish, then paint.
 * stage 0 to 1 draws the wire, 1 to 2 hangs the panels, 2 to 3 polishes, 3 to 4 paints.
 */
export type Look = {
  stage: number; paint: string; ground: string; wall: string;
  /** Camera: turn and lift in radians, distance in metres, and how far the car sits off centre (share of the screen). */
  turn: number; lift: number; far: number; x: number; y: number;
  /** Where the overhead lights sit across the car, -1 to 1. */
  light: number;
};
export type Car = SceneApi & { look(l: Partial<Look>, jump?: boolean): void; shape(s: Shape): void };

const common = /* glsl */ `
uniform vec3 uGround, uWall; uniform float uSweep, uTime, uDay;
float box(float d, float half_, float soft) { return smoothstep(half_ + soft, half_ - soft, abs(d)); }
/** The room, as seen along a reflected ray: three long tubes overhead, one that travels, dim walls, pale floor. */
vec3 room(vec3 p, vec3 r, float soft) {
  float up = max(r.y, 0.02), d = (2.9 - p.y) / up;
  vec2 c = p.xz + r.xz * d;
  float fade = smoothstep(0.03, 0.2, r.y), s = soft * (1. + d * .35), k = 1. / (1. + soft * 3.);
  float z = c.y - uSweep * 1.7;
  float tubes = (box(z, .2, s) + .75 * box(z - 1.45, .13, s) + .75 * box(z + 1.45, .13, s) + .4 * box(abs(z) - 3.1, .24, s * 1.4)) * box(c.x, 4.6, s * 2. + .3);
  float cross_ = .5 * box(c.x - mod(uTime * .55, 16.) + 8., .16, s * 1.3) * box(c.y, 2.6, s + .5);
  // tall soft panels down both sides light the flanks, a dimmer one waits at each end
  float e = .05 + soft * .5, a = abs(r.z) / max(length(r.xz), .001);
  float panel = smoothstep(.07 - e, .07 + e, r.y) * smoothstep(.34 + e, .34 - e, r.y) * mix(.3, 1., smoothstep(.25, .6, a));
  vec3 sky = mix(uWall * .8, uWall * .3, smoothstep(0., .8, r.y)) + vec3(1., .965, .91) * (tubes * 2.3 + cross_ * 1.6) * fade * k + vec3(.86, .93, 1.) * panel * .62;
  vec3 low = mix(uWall * .7, uGround * .6 + uWall * .12, smoothstep(0., -.4, r.y));
  return mix(low, sky, smoothstep(-.05, .05, r.y));
}
/** The studio sweep behind everything: floor and wall are one surface. */
vec3 sweep(vec3 d) { return mix(mix(uGround, uWall, .55), uWall * .42, smoothstep(-.02, .5, d.y)); }`;

const vertex = /* glsl */ `
attribute float aPart; attribute vec3 aOut; attribute vec2 aAt;
uniform float uPart[10];
varying vec3 vP, vN, vO; varying vec2 vAt; varying float vIn, vPart;
void main() {
  float k = uPart[int(aPart + .5)], e = 1. - pow(1. - k, 3.);
  vec3 p = position + aOut * (1. - e);
  vO = position; vAt = aAt; vIn = k; vPart = aPart;
  vec4 w = modelMatrix * vec4(p, 1.);
  vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const fragment = /* glsl */ `
${common}
uniform vec3 uPaint; uniform float uPolish, uCoat, uMirror, uLamp;
varying vec3 vP, vN, vO; varying vec2 vAt; varying float vIn, vPart;
vec2 h2(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(h2(i).x, h2(i + vec2(1., 0.)).x, u.x), mix(h2(i + vec2(0., 1.)).x, h2(i + 1.).x, u.x), u.y); }
/** Hammer marks: the slope of soft overlapping dents. */
vec2 dents(vec2 p) { const float e = .12; float c = n2(p); return vec2(n2(p + vec2(e, 0.)) - c, n2(p + vec2(0., e)) - c) / e; }
void main() {
  if (vIn < .01) discard;
  vec2 f = vec2(${FRONT.toFixed(3)}, ${WHEEL.toFixed(3)}), r = vec2(${REAR.toFixed(3)}, ${WHEEL.toFixed(3)});
  bool cab = vPart > 8.5;
  float arch = min(distance(vO.xy, f), distance(vO.xy, r));
  if (!cab && abs(vO.z) > .42 && arch < ${ARCH.toFixed(3)}) discard;
  // the mouth
  vec2 m = vec2(abs(vO.z) / .33, (vO.y - .475) / .105);
  if (!cab && vO.x > 1.7 && dot(m, m) < 1.) discard;
  vec3 V = normalize(cameraPosition - vP), N = normalize(vN);
  if (uMirror > .5) V = normalize(vec3(cameraPosition.x, -cameraPosition.y, cameraPosition.z) - vec3(vP.x, -vP.y, vP.z)), N = vec3(vN.x, -vN.y, vN.z);
  vec3 P = vec3(vP.x, abs(vP.y), vP.z);
  if (!gl_FrontFacing) { gl_FragColor = vec4(room(P, reflect(-V, -N), .6) * .16 + uWall * .1, smoothstep(0., .25, vIn)); return; }
  float grain = h2(floor(vO.xy * 40.)).x * .05;
  float shine = smoothstep(-.16, .16, uPolish - vO.x + sin(vO.y * 9. + vO.z * 5.) * .05);
  float coat = smoothstep(-.05, .05, uCoat - vO.x + (sin(vO.y * 31.) + sin(vO.z * 23. + vO.y * 11.)) * .018 + grain);
  vec2 d = dents(vec2(vO.x, vO.y + vO.z) * 15.) + .45 * dents(vec2(vO.x - vO.y, vO.z + vO.x * .4) * 27.);
  vec3 Nn = normalize(N + (1. - shine) * .11 * vec3(d.x, d.y * .6, d.y * .6));
  vec3 R = reflect(-V, Nn);
  float fres = pow(1. - max(dot(Nn, V), 0.), 5.);
  vec3 alu = room(P, R, mix(.34, .05, shine)) * mix(vec3(.62, .63, .645), vec3(.83, .85, .87), shine);
  float lit = .22 + .78 * max(Nn.y * .75 + .25, 0.);
  vec3 body_ = uPaint * (lit * (1.25 + uDay * .35) + .16) * mix(1., .55, pow(1. - max(dot(Nn, V), 0.), 2.));
  vec3 enamel = body_ + room(P, R, .035) * (.075 + .9 * fres);
  vec3 c = mix(alu, enamel, coat);
  // glass
  if (cab) {
    float front = smoothstep(.16, .06, abs(vAt.x - .155) - .0) , a = vAt.x, g = vAt.y;
    float screen = step(.03, a) * step(a, .285 - .1 * smoothstep(.5, 0., g)) * step(.16, g);
    float doorG = step(.235, a + .12 * g) * step(a, .62 - .16 * g) * step(.1, g) * step(g, .47);
    float pillar = smoothstep(.014, .008, abs(a + .12 * g - .222)) * step(g, .5);
    float mid_ = smoothstep(.006, .003, abs(a + .05 * g - .47)) * step(g, .5);
    float backG = step(.66, a) * step(a, .86) * step(.5 + .25 * smoothstep(.74, .88, a), g);
    float glass = max(max(screen, doorG), backG) * (1. - max(pillar, mid_)) * smoothstep(.0, .3, uPolish + 2.4);
    vec3 pane = uWall * .05 + room(P, reflect(-V, N), .02) * (.1 + .8 * fres);
    c = mix(c, pane, glass);
  } else {
    // shut lines
    float line = 9.;
    bool flank = vAt.y < .6;
    if (flank) { line = min(abs(vO.x - .56 - .05 * sin(vO.y * 4.)), abs(vO.x + .5 - .05 * sin(vO.y * 4.))); if (vO.y < .3) line = 9.; }
    else { float hz = abs(abs(vO.z) - .5), x0 = .78, x1 = 1.72; if (abs(vO.z) < .5) line = min(abs(vO.x - x0), abs(vO.x - x1)); if (vO.x > x0 && vO.x < x1) line = min(line, hz); }
    c *= mix(.12, 1., smoothstep(.0028, .0062, line));
    c *= mix(.35, 1., smoothstep(0., .03, arch - ${ARCH.toFixed(3)}));
    c *= mix(.25, 1., smoothstep(.2, .42, vO.y));
  }
  gl_FragColor = vec4(c, smoothstep(0., .25, vIn));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const partVertex = /* glsl */ `
varying vec3 vP, vN, vO;
void main() { vO = position; vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
/** Bright trim, rubber and lamps. uKind: 0 chrome, 1 rubber, 2 lamp, 3 plain shadow. */
const partFragment = /* glsl */ `
${common}
uniform vec3 uTint; uniform float uKind, uLamp, uMirror; varying vec3 vP, vN, vO;
void main() {
  vec3 V = normalize(cameraPosition - vP), N = normalize(vN);
  if (uMirror > .5) V = normalize(vec3(cameraPosition.x, -cameraPosition.y, cameraPosition.z) - vec3(vP.x, -vP.y, vP.z)), N.y = -N.y;
  vec3 P = vec3(vP.x, abs(vP.y), vP.z), R = reflect(-V, N);
  float fres = pow(1. - max(dot(N, V), 0.), 4.);
  vec3 c = room(P, R, uKind > .5 && uKind < 1.5 ? .6 : .22);
  c = uKind < .5 ? c * uTint : uKind < 1.5 ? uTint * (.25 + .5 * max(N.y, 0.)) + c * (.02 + .2 * fres) : uKind > 2.5 ? uTint : c * .5 + uTint * (.05 + uLamp * (.22 + 1.1 * pow(max(dot(N, V), 0.), 9.)));
  gl_FragColor = vec4(c, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const wireVertex = /* glsl */ `
attribute float aOrder; varying float vO, vL; varying vec3 vP, vN;
void main() { vO = aOrder; vL = uv.x; vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
const wireFragment = /* glsl */ `
${common}
uniform float uWire, uGone; varying float vO, vL; varying vec3 vP, vN;
void main() {
  float k = uWire * 1.25 - vO; if (vL > k * 4.) discard;
  vec3 V = normalize(cameraPosition - vP);
  float hot = smoothstep(.06, .0, abs(vL - k * 4.)) * step(k * 4., 1.05);
  vec3 c = room(vP, reflect(-V, normalize(vN)), .3) * vec3(.95, .9, .84) + vec3(.16, .15, .14) * (.3 + uWall * 4.) + vec3(3., 1.3, .4) * hot;
  gl_FragColor = vec4(c, 1. - uGone);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const floorFragment = /* glsl */ `
${common}
uniform float uShade; varying vec3 vP, vN, vO;
void main() {
  vec3 V = normalize(cameraPosition - vP), R = reflect(-V, vec3(0., 1., 0.));
  float fres = pow(1. - max(V.y, 0.), 4.), far = length(vP.xz * vec2(.8, 1.));
  float under = exp(-pow(abs(vP.x) / 2.15, 4.) - pow(abs(vP.z) / .84, 2.6)) * uShade;
  float pool = exp(-far * far * .07);
  vec3 c = uGround * mix(.5 + .6 * pool, 1., uDay) + room(vP, R, .5) * (.035 + .3 * fres) * (1. - uDay * .6);
  c *= 1. - .82 * under;
  // the floor runs up into the wall, like a studio sweep
  float edge = smoothstep(3.5, 13., far);
  c = mix(c, sweep(vec3(0.)), edge);
  gl_FragColor = vec4(c, mix(mix(.84, .9, uDay), 1., smoothstep(2.4, 4.5, far)));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const domeFragment = /* glsl */ `
${common}
varying vec3 vP, vN, vO;
void main() {
  vec3 d = normalize(vP - cameraPosition), c = sweep(d);
  gl_FragColor = vec4(c, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

type Fn = (a: number, b: number) => [number, number, number];

/** A patch of a surface as a grid, with normals taken from the whole surface so panels meet smoothly. */
function patch(fn: Fn, part: number, out: [number, number, number], [u0, u1, s0, s1]: number[], sign: number, nu: number, ns: number) {
  const pos: number[] = [], nor: number[] = [], at: number[] = [], idx: number[] = [];
  const a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3(), e = 0.004;
  const P = (u: number, s: number, v: THREE.Vector3) => { const [x, y, z] = fn(u, s); return v.set(x, y, z * sign); };
  const p = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= ns; j++) {
    const u = u0 + ((u1 - u0) * i) / nu, s = s0 + ((s1 - s0) * j) / ns;
    const uc = Math.min(1 - 2 * e, Math.max(2 * e, u)), sc = Math.min(1 - e, Math.max(e, s));
    P(uc + e, sc, a).sub(P(uc - e, sc, b)); P(uc, Math.min(1, sc + e), p).sub(P(uc, sc - e, q));
    n.crossVectors(a, p).normalize().multiplyScalar(sign);
    if (fn(0, 0.5)[0] > fn(1, 0.5)[0]) n.negate();
    if (s > 0.996) n.z = 0;
    P(u, s, p);
    pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); at.push(u, s);
    if (i < nu && j < ns) { const k = i * (ns + 1) + j, l = k + ns + 1; idx.push(k, l, k + 1, l, l + 1, k + 1); }
  }
  const g = new THREE.BufferGeometry(), c = pos.length / 3;
  // wind every triangle to face the way its normal points
  for (let i = 0; i < idx.length; i += 3) {
    const [i0, i1, i2] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3];
    a.set(pos[i1] - pos[i0], pos[i1 + 1] - pos[i0 + 1], pos[i1 + 2] - pos[i0 + 2]); b.set(pos[i2] - pos[i0], pos[i2 + 1] - pos[i0 + 1], pos[i2 + 2] - pos[i0 + 2]);
    a.cross(b);
    if (a.x * (nor[i0] + nor[i1]) + a.y * (nor[i0 + 1] + nor[i1 + 1]) + a.z * (nor[i0 + 2] + nor[i1 + 2]) < 0) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]];
  }
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("aAt", new THREE.Float32BufferAttribute(at, 2));
  g.setAttribute("aPart", new THREE.Float32BufferAttribute(new Float32Array(c).fill(part), 1));
  g.setAttribute("aOut", new THREE.Float32BufferAttribute(Array.from({ length: c * 3 }, (_, i) => out[i % 3]), 3));
  g.setIndex(idx);
  return g;
}

const skin = (c: Shape, q: number) => {
  const b: Fn = (u, s) => body(u, s, c), k: Fn = (a, f) => cabin(a, f, c), chin: Fn = (u, s) => { const e = body(u, 0, c); return [e[0], e[1], e[2] * s * 2]; }, n = (x: number) => Math.round(x * q), out: THREE.BufferGeometry[] = [];
  const D = 0.424, F = 0.584, N = 0.86, T = 0.6; // door, front wing and nose joints along the car; wing line across it
  for (const z of [1, -1]) {
    const i = z > 0 ? 0 : 1;
    out.push(patch(b, 4 + i, [-0.9, 0.3, 1.5 * z], [0, D, 0, T], z, n(64), n(30)), patch(b, 2 + i, [0, 0.5, 1.7 * z], [D, F, 0, T], z, n(26), n(30)),
      patch(b, i, [0.8, 0.35, 1.5 * z], [F, N, 0, T], z, n(44), n(30)), patch(b, 6, [1.9, 0.2, 0], [N, 1, 0, 1], z, n(40), n(44)),
      patch(b, 7, [0.5, 1.6, 0], [F, N, T, 1], z, n(40), n(18)), patch(b, 8, [-0.8, 1.5, 0], [0, F, T, 1], z, n(84), n(18)),
      patch(k, 9, [0, 1.9, 0], [0, 1, 0, 1], z, n(80), n(40)),
      patch(chin, 6, [1.9, 0.2, 0], [0.78, 1, 0, 0.5], z, n(30), 8), patch(chin, 4 + i, [-0.9, 0.3, 1.5 * z], [0, 0.2, 0, 0.5], z, n(30), 8));
  }
  const g = mergeGeometries(out); out.forEach((x) => x.dispose());
  return g;
};

/** The buck: hoops across the car, rods along it. */
function wire(c: Shape) {
  const list: THREE.BufferGeometry[] = [], v = (p: [number, number, number], z: number) => new THREE.Vector3(p[0], p[1], p[2] * z);
  const rod = (pts: THREE.Vector3[], order: number, r: number) => {
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 2, r, 5);
    g.setAttribute("aOrder", new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(order), 1));
    list.push(g);
  };
  const hoop = (fn: (s: number) => [number, number, number], order: number, r: number) => {
    const half = Array.from({ length: 17 }, (_, i) => v(fn(i / 16), 1));
    rod([...half, ...half.slice(0, -1).reverse().map((p) => new THREE.Vector3(p.x, p.y, -p.z))], order, r);
  };
  for (let i = 1; i < 27; i++) { const u = i / 27; hoop((s) => body(u, s, c), u * 0.55, 0.0062); }
  for (let i = 1; i < 12; i++) { const a = i / 12; hoop((f) => cabin(a, f, c), 0.5 + (1 - a) * 0.3, 0.0062); }
  for (const z of [1, -1]) {
    for (const s of [0.02, 0.17, 0.32, 0.46, 0.6, 0.78]) rod(Array.from({ length: 41 }, (_, i) => v(body(0.004 + (i / 40) * 0.992, s, c), z)), 0.35 + s * 0.4, 0.0048);
    for (const f of [0.05, 0.3, 0.6]) rod(Array.from({ length: 25 }, (_, i) => v(cabin(i / 24, f, c), z)), 0.7 + f * 0.2, 0.0048);
  }
  rod(Array.from({ length: 41 }, (_, i) => v(body(0.004 + (i / 40) * 0.992, 1, c), 1)), 0.8, 0.006);
  rod(Array.from({ length: 25 }, (_, i) => v(cabin(i / 24, 1, c), 1)), 0.9, 0.006);
  const g = mergeGeometries(list); list.forEach((x) => x.dispose());
  return g;
}

/** Wheel: tyre, rim and crossed wire spokes, lying on the z axis. */
function wheel(small: boolean) {
  const prof = (p: number[][]) => new THREE.LatheGeometry(p.map(([r, x]) => new THREE.Vector2(r, x)), small ? 40 : 64).rotateX(Math.PI / 2);
  const tyre = prof([[0.235, -0.07], [0.27, -0.088], [0.31, -0.084], [0.33, -0.06], [0.335, 0], [0.33, 0.06], [0.31, 0.084], [0.27, 0.088], [0.235, 0.07], [0.235, -0.07]]);
  const bright: THREE.BufferGeometry[] = [prof([[0.238, -0.072], [0.244, 0.076], [0.226, 0.07], [0.216, 0.03], [0.216, -0.06]]), prof([[0.0, 0.112], [0.018, 0.11], [0.03, 0.092], [0.04, 0.06], [0.044, -0.05]])];
  const n = small ? 32 : 48, up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, b = a + (i % 2 ? 0.34 : -0.34), z = i % 4 < 2 ? 0.07 : -0.03;
    const p = new THREE.Vector3(Math.cos(a) * 0.04, Math.sin(a) * 0.04, z), q = new THREE.Vector3(Math.cos(b) * 0.218, Math.sin(b) * 0.218, 0.02), d = q.clone().sub(p);
    bright.push(new THREE.CylinderGeometry(0.0026, 0.0026, d.length(), 4, 1, true).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, d.clone().normalize())).translate((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2));
  }
  // two-eared knock-off
  bright.push(new THREE.BoxGeometry(0.1, 0.02, 0.012).translate(0, 0, 0.11));
  return [tyre, mergeGeometries(bright.map((g) => (g.index ? g.toNonIndexed() : g)))] as const;
}

export function makeCar(canvas: HTMLCanvasElement, small: boolean): Car {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  gl.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 0.1, 80);
  const U = { uGround: { value: new THREE.Color() }, uWall: { value: new THREE.Color() }, uSweep: { value: 0 }, uTime: { value: 0 }, uDay: { value: 0 } };
  const S = { uPaint: { value: new THREE.Color() }, uPolish: { value: -3 }, uCoat: { value: -3 }, uPart: { value: new Array(10).fill(0) }, uLamp: { value: 0 } };
  const W = { uWire: { value: 0 }, uGone: { value: 0 } }, shade = { value: 0 };
  const own: { dispose(): void }[] = [gl];
  const keep = <T extends { dispose(): void }>(x: T) => { own.push(x); return x; };
  const mat = (m: number) => ({
    skin: keep(new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms: { ...U, ...S, uMirror: { value: m } }, side: THREE.DoubleSide, transparent: true })),
    wire: keep(new THREE.ShaderMaterial({ vertexShader: wireVertex, fragmentShader: wireFragment, uniforms: { ...U, ...W }, transparent: true })),
    part: (kind: number, tint: string) => keep(new THREE.ShaderMaterial({ vertexShader: partVertex, fragmentShader: partFragment, side: THREE.DoubleSide, uniforms: { ...U, uKind: { value: kind }, uTint: { value: new THREE.Color(tint) }, uLamp: S.uLamp, uMirror: { value: m } } })),
  });
  const q = small ? 0.7 : 1;
  let form = plain, skinG = skin(form, q), wireG = wire(form);
  const [tyreG, brightG] = wheel(small); keep(tyreG); keep(brightG);
  /** A wheel well that ends just inside the skin and never hangs below the sill. */
  const well = (wx: number) => {
    const g = new THREE.PlaneGeometry(1, 1, 40, 1), c = new THREE.CircleGeometry(ARCH + 0.012, 40, -0.1, Math.PI + 0.2).translate(wx, WHEEL, 0.28), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const a = -0.3 + ((k % 41) / 40) * (Math.PI + 0.6), x = wx + Math.cos(a) * (ARCH + 0.012), y = Math.max(WHEEL + Math.sin(a) * (ARCH + 0.012), sill(x, form) + 0.004); p.setXYZ(k, x, y, k < 41 ? 0.28 : side(x, y, form) - 0.006); }
    return mergeGeometries([g, c]);
  };
  const meshes: { skin: THREE.Mesh[]; wire: THREE.Mesh[]; trim: THREE.Group[]; lamp: THREE.Group[] } = { skin: [], wire: [], trim: [], lamp: [] };
  const wheels: THREE.Group[] = [];
  const mats = [mat(0), mat(1)].map((m) => ({ ...m, chrome: m.part(0, "#dfe3e6"), rubber: m.part(1, "#0d0d0e"), dark: m.part(3, "#030304"), lamp: m.part(2, "#ffe2ae"), red: m.part(2, "#a5180f") }));
  const sets = mats.map((m, i) => {
    const g = new THREE.Group(); g.scale.y = i ? -1 : 1; scene.add(g);
    const s = new THREE.Mesh(skinG, m.skin), w = new THREE.Mesh(wireG, m.wire), t = new THREE.Group();
    s.frustumCulled = w.frustumCulled = false; w.renderOrder = -1;
    g.add(s, w, t); meshes.skin.push(s); meshes.wire.push(w); meshes.trim.push(t);
    for (const [x, z] of [[FRONT, 1], [FRONT, -1], [REAR, 1], [REAR, -1]]) {
      const k = new THREE.Group(); k.add(new THREE.Mesh(tyreG, m.rubber), new THREE.Mesh(brightG, m.chrome));
      k.position.set(x, WHEEL, z * 0.69); if (z < 0) k.rotation.y = Math.PI;
      g.add(k); wheels.push(k);
    }
    return g;
  });
  const floor = new THREE.Mesh(keep(new THREE.CircleGeometry(34, 48).rotateX(-Math.PI / 2)), keep(new THREE.ShaderMaterial({ vertexShader: partVertex, fragmentShader: floorFragment, uniforms: { ...U, uShade: shade }, transparent: true })));
  scene.add(floor);
  const dome = new THREE.Mesh(keep(new THREE.SphereGeometry(36, 32, 24)), keep(new THREE.ShaderMaterial({ vertexShader: partVertex, fragmentShader: domeFragment, uniforms: U, side: THREE.BackSide, depthWrite: false })));
  dome.renderOrder = -9; scene.add(dome);
  // mirror first, then the floor over it, then the car
  sets[1].traverse((o) => (o.renderOrder = o === meshes.wire[1] ? -6 : -5)); floor.renderOrder = -4;

  /** Everything that sits on the body and has to follow its shape. */
  function trim() {
    meshes.trim.forEach((t, i) => {
      t.children.forEach((m) => (m as THREE.Mesh).geometry.dispose()); t.clear();
      const m = mats[i], add = (g: THREE.BufferGeometry, mm: THREE.Material) => { const k = new THREE.Mesh(g, mm); if (i) k.renderOrder = -5; t.add(k); return k; };
      const tube = (pts: THREE.Vector3[], r: number, closed = false, n = 80) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), n, r, 7, closed), m.chrome);
      const noseX = (y: number, z: number) => { let lo = 0.7, hi = 1; for (let k = 0; k < 22; k++) { const u = (lo + hi) / 2; let out = true; for (let s = 0; s < 1; s += 0.02) { const a = body(u, s, form), b = body(u, s + 0.02, form); if ((a[2] - z) * (b[2] - z) <= 0) { const yy = a[1] + ((b[1] - a[1]) * (a[2] - z)) / (a[2] - b[2] || 1); if (yy > y) { out = false; break; } } } if (y < 0.47) { const e = body(u, 0, form); out = e[1] > y || e[2] < z; } if (out) hi = u; else lo = u; } return body(lo, 0.5, form)[0]; };
      // mouth ring and bars
      const ring = Array.from({ length: 28 }, (_, k) => { const a = (k / 28) * Math.PI * 2, y = 0.475 + Math.sin(a) * 0.107, z = Math.cos(a) * 0.335; return new THREE.Vector3(noseX(y, Math.abs(z)) + 0.004, y, z); });
      tube(ring, 0.011, true, 110);
      const back = Math.min(...ring.map((p) => p.x));
      for (let k = -9; k <= 9; k++) { const z = k * 0.033, h = 0.1 * Math.sqrt(Math.max(0, 1 - (z / 0.33) ** 2)); add(new THREE.CylinderGeometry(0.0042, 0.0042, h * 2, 6).translate(noseX(0.475, Math.abs(z)) - 0.05, 0.475, z), m.chrome); }
      add(new THREE.PlaneGeometry(0.72, 0.24).rotateY(Math.PI / 2).translate(back - 0.06, 0.475, 0), m.dark);
      // floor pan, so the reflection shows an underside and not the inside of the shell
      const pan = new THREE.PlaneGeometry(1, 1, 60, 1), a = pan.attributes.position;
      for (let k = 0; k < a.count; k++) { const e = body(0.01 + (k % 61) / 61, 0, form); a.setXYZ(k, e[0], e[1] + 0.005, k < 61 ? e[2] : -e[2]); }
      pan.computeVertexNormals(); add(pan, m.dark);
      for (const z of [1, -1]) {
        for (const wx of [FRONT, REAR]) {
          tube(Array.from({ length: 26 }, (_, k) => { const a = -0.3 + (k / 25) * (Math.PI + 0.6), x = wx + Math.cos(a) * ARCH, y = WHEEL + Math.sin(a) * ARCH; return y < sill(x, form) ? null : new THREE.Vector3(x, y, (side(x, y, form) + 0.002) * z); }).filter((p) => p !== null), 0.0055);
          add(well(wx).scale(1, 1, z), m.dark);
        }
        const lamp = (u: number, s: number, r: number, mm: THREE.Material, depth: number) => {
          const p = body(u, s, form), a = body(u + 0.004, s, form), b = body(u, s + 0.01, form);
          const P = new THREE.Vector3(p[0], p[1], p[2] * z), n = new THREE.Vector3(a[0] - p[0], a[1] - p[1], (a[2] - p[2]) * z).cross(new THREE.Vector3(b[0] - p[0], b[1] - p[1], (b[2] - p[2]) * z)).normalize();
          if (n.x * (u > 0.5 ? 1 : -1) < 0) n.negate();
          n.x *= 2.2; n.normalize();
          const turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
          P.addScaledVector(n, r * 0.35);
          add(new THREE.CylinderGeometry(r * 1.02, r * 0.55, r * 1.1, 36, 1, true).rotateX(Math.PI / 2).translate(0, 0, -r * 0.55).applyQuaternion(turn).translate(P.x, P.y, P.z), m.chrome);
          add(new THREE.SphereGeometry(r, 28, 16).scale(1, 1, depth).applyQuaternion(turn).translate(P.x, P.y, P.z), mm);
          add(new THREE.TorusGeometry(r, r * 0.11, 10, 44).applyQuaternion(turn).translate(P.x, P.y, P.z), m.chrome);
        };
        lamp(0.868, 0.53, 0.092, m.lamp, 0.45);
        lamp(0.055, 0.45, 0.038, m.red, 0.6);
      }
      for (const z of [-1, 1]) add(new THREE.CylinderGeometry(0.022, 0.024, 0.16, 20, 1, true).rotateZ(Math.PI / 2).translate(-2.0, 0.27, z * 0.34), m.chrome);
    });
  }
  trim();

  const now: Look = { stage: 0, paint: "#1c3a34", ground: "#0d0d0e", wall: "#3a3733", turn: 0.62, lift: 0.12, far: 7.6, x: 0, y: 0, light: 0 };
  const want = { ...now }, paint = new THREE.Color(now.paint), ground = new THREE.Color(now.ground), wall = new THREE.Color(now.wall);
  const tone = { paint: paint.clone(), ground: ground.clone(), wall: wall.clone() };
  let w = 1, h = 1, still = true;
  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  // quarters, deck, roof, doors, wings, nose, bonnet: the order the panels go on
  const order = [0.52, 0.6, 0.36, 0.42, 0, 0.06, 0.66, 0.76, 0.14, 0.26];

  return {
    look(l, jump) {
      Object.assign(want, l);
      if (l.paint) tone.paint.set(l.paint); if (l.ground) tone.ground.set(l.ground); if (l.wall) tone.wall.set(l.wall);
      if (jump || still) { Object.assign(now, l); paint.copy(tone.paint); ground.copy(tone.ground); wall.copy(tone.wall); }
    },
    shape(s) {
      form = s; skinG.dispose(); wireG.dispose(); skinG = skin(s, q); wireG = wire(s);
      meshes.skin.forEach((m) => (m.geometry = skinG)); meshes.wire.forEach((m) => (m.geometry = wireG)); trim();
    },
    resize(a, b) { w = a; h = b; gl.setSize(w, h, false); cam.aspect = w / h; },
    frame(t, dt) {
      still = false;
      const k = 1 - Math.exp(-dt * 4.2), c = 1 - Math.exp(-dt * 3);
      for (const n of ["stage", "turn", "lift", "far", "x", "y", "light"] as const) now[n] += (want[n] - now[n]) * (n === "stage" ? 1 - Math.exp(-dt * 6) : k);
      paint.lerp(tone.paint, c); ground.lerp(tone.ground, c); wall.lerp(tone.wall, c);
      S.uPaint.value.copy(paint); U.uGround.value.copy(ground); U.uWall.value.copy(wall);
      U.uDay.value = THREE.MathUtils.smoothstep(ground.r * 0.3 + ground.g * 0.6 + ground.b * 0.1, 0.08, 0.4);
      U.uTime.value = t; U.uSweep.value = now.light;
      const s = now.stage;
      W.uWire.value = clamp(s); W.uGone.value = clamp((s - 1.85) * 6);
      order.forEach((o, i) => (S.uPart.value[i] = clamp((s - 1 - o * 0.62) / 0.34)));
      S.uPolish.value = -2.7 + clamp(s - 2) * 5.6; S.uCoat.value = -2.7 + clamp(s - 3) * 5.6;
      shade.value = clamp(s - 1);
      S.uLamp.value = clamp((s - 3.7) * 4) * 1.3;
      meshes.wire.forEach((m) => (m.visible = s < 2.05)); meshes.skin.forEach((m) => (m.visible = s > 1));
      meshes.trim.forEach((m) => (m.visible = s > 1.97));
      wheels.forEach((m, i) => { const e = clamp((s - 1.55 - (i % 4) * 0.06) / 0.35), o = (1 - e) ** 3; m.visible = e > 0; const z = i % 2 ? -1 : 1; m.position.z = z * (0.69 + o * 2.6); m.children.forEach((x) => (x.rotation.z = -o * 7)); });
      const d = now.far * (cam.aspect > 1 ? Math.max(1, 1.6 / cam.aspect) : 1.1 / Math.max(0.34, cam.aspect));
      cam.position.set(Math.cos(now.turn) * Math.cos(now.lift) * d, 0.55 + Math.sin(now.lift) * d, Math.sin(now.turn) * Math.cos(now.lift) * d);
      cam.lookAt(0, 0.55, 0);
      cam.setViewOffset(w, h, -now.x * w, -now.y * h, w, h);
      gl.render(scene, cam);
    },
    dispose() { skinG.dispose(); wireG.dispose(); meshes.trim.forEach((t) => t.children.forEach((m) => (m as THREE.Mesh).geometry.dispose())); own.forEach((o) => o.dispose()); },
  };
}
