import { Vector3 } from "three";

/** A rounded stroke from a (radius r) to b (radius end); when a equals b it is a ball. */
export interface Stroke { a: Vector3; b: Vector3; r: number; end: number }
type P = [number, number, number?];

/** Every shape is drawn with this many strokes, so any shape can turn into any other. */
export const STROKES = 72;

const v = ([x, y, z = 0]: P) => new Vector3(x, y, z);
const seg = (a: P, b: P, r: number, end = r): Stroke => ({ a: v(a), b: v(b), r, end });
const ball = (p: P, r: number) => seg(p, p, r);
const line = (points: P[], r: number, closed = false) =>
  points.slice(0, closed ? undefined : -1).map((p, i) => seg(p, points[(i + 1) % points.length], r));
const ring = (at: (cos: number, sin: number) => P, r: number, n = 24) =>
  line(Array.from({ length: n }, (_, i) => at(Math.cos((i / n) * Math.PI * 2), Math.sin((i / n) * Math.PI * 2))), r, true);
const box = (w: number, h: number, z: number, r: number) => line([[-w, h, z], [w, h, z], [w, -h, z], [-w, -h, z]], r, true);
/** Four-point sparkle: each arm is a chain of ever thinner strokes. */
const star = ([x, y, z = 0]: P, size: number, r: number, n: number) =>
  ([[0.8, 0], [-0.8, 0], [0, 1], [0, -1]] as const).flatMap(([dx, dy]) =>
    Array.from({ length: n }, (_, i) => {
      const p = (t: number): P => [x + dx * size * t, y + dy * size * t, z];
      const radius = (t: number) => r * (0.13 + 0.87 * Math.pow(1 - t, 1.7));
      return seg(p(i / n), p((i + 1) / n), radius(i / n), radius((i + 1) / n));
    }));

/** 27 pieces lying around at random, and the same 27 neatly stacked. */
const noise = (n: number) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const scattered = Array.from({ length: 27 }, (_, i) => {
  const c = [0, 1, 2].map((k) => (noise(i * 3 + k) - 0.5) * (k === 2 ? 2.4 : 3.5));
  const d = [3, 4, 5].map((k) => (noise(i * 7 + k * 5) - 0.5) * 0.75);
  return seg([c[0] - d[0], c[1] - d[1], c[2] - d[2]], [c[0] + d[0], c[1] + d[1], c[2] + d[2]], 0.15);
});
const stacked = [-0.88, 0, 0.88].flatMap((y) => [-0.88, 0, 0.88].flatMap((x) => [-0.88, 0, 0.88].map((z) => seg([x - 0.17, y, z], [x + 0.17, y, z], 0.25))));
const oval = (w: number, h: number, dy: number, r: number) => ring((c, s) => [Math.sign(c) * Math.pow(Math.abs(c), 0.55) * w, Math.sign(s) * Math.pow(Math.abs(s), 0.55) * h + dy, 0], r, 28);

/** Popular domains are keyed by their slug in data/domains.ts; the rest belong to the inner pages. `pitch` is the best viewing angle. */
const shapes: Record<string, { strokes: Stroke[]; pitch: number }> = {
  // Globe
  "web-development": { pitch: 0.35, strokes: [...ring((c, s) => [c * 1.5, 0, s * 1.5], 0.1), ...ring((c, s) => [c * 1.5, s * 1.5, 0], 0.1), ...ring((c, s) => [0, s * 1.5, c * 1.5], 0.1)] },
  // Three stacked layers
  "full-stack-development": { pitch: 0.55, strokes: [-0.95, 0, 0.95].flatMap((y) => [-7, -5, -3, -1, 1, 3, 5, 7].map((k) => seg([k * 0.1 - 0.75, y, k * 0.1 + 0.75], [k * 0.1 + 0.75, y, k * 0.1 - 0.75], 0.15))) },
  // </>
  "python-programming": { pitch: 0.1, strokes: [...line([[-0.85, 0.85], [-1.65, 0], [-0.85, -0.85]], 0.21), seg([0.3, 1.1], [-0.3, -1.1], 0.21), ...line([[0.85, 0.85], [1.65, 0], [0.85, -0.85]], 0.21)] },
  // Phone with a profile screen
  "app-development": { pitch: 0.12, strokes: [...box(0.88, 1.55, 0.1, 0.12), ...box(0.88, 1.55, -0.15, 0.12), ball([0, 0.72, 0.05], 0.36), seg([-0.42, 0.02, 0.05], [0.42, 0.02, 0.05], 0.1), seg([-0.26, -0.34, 0.05], [0.26, -0.34, 0.05], 0.08), seg([-0.4, -0.95, 0.08], [0.4, -0.95, 0.08], 0.19)] },
  // Bars with a rising trend
  "data-science": { pitch: 0.16, strokes: [...([[-1.35, -0.75], [-0.45, -0.35], [0.45, 0], [1.35, 0.55]] as const).map(([x, top]) => seg([x, -1.4], [x, top], 0.27)), ...line([[-1.5, 0.1], [-0.55, 0.55], [0.25, 0.75], [1.4, 1.6]], 0.1), ...line([[0.85, 1.62], [1.4, 1.6], [1.28, 1.08]], 0.1)] },
  // Sparkles
  "generative-ai": { pitch: 0.18, strokes: [...star([-0.2, -0.15], 1.6, 0.52, 9), ...star([1.25, 1.15, 0.2], 0.62, 0.21, 5), ...star([1.15, -1.2, 0.2], 0.45, 0.16, 4)] },
  // Shield with a tick
  "cybersecurity": { pitch: 0.1, strokes: [...line([[0, 1.65], [0.65, 1.38], [1.3, 1.25], [1.25, 0.1], [0.85, -0.85], [0, -1.6], [-0.85, -0.85], [-1.25, 0.1], [-1.3, 1.25], [-0.65, 1.38]], 0.17, true), ...line([[-0.55, 0.12, 0.1], [-0.12, -0.35, 0.1], [0.62, 0.6, 0.1]], 0.18)] },
  scattered: { pitch: 0.2, strokes: scattered },
  stacked: { pitch: 0.45, strokes: stacked },
  compass: { pitch: -0.25, strokes: [...ring((c, s) => [c * 1.6, s * 1.6, 0], 0.14, 32), ...[0, 1, 2, 3].map((k) => { const c = Math.cos((k * Math.PI) / 2), s = Math.sin((k * Math.PI) / 2); return seg([c * 1.3, s * 1.3, 0], [c * 1.12, s * 1.12, 0], 0.08); }), seg([0, 0, 0.12], [0.66, 0.92, 0.12], 0.25, 0.05), seg([0, 0, 0.12], [-0.66, -0.92, 0.12], 0.25, 0.05)] },
  target: { pitch: -0.2, strokes: [...ring((c, s) => [c * 1.55, s * 1.55, 0], 0.17, 28), ...ring((c, s) => [c * 0.92, s * 0.92, 0.05], 0.16, 20), ball([0, 0, 0.1], 0.36), seg([0.1, 0.1, 0.45], [1.5, 1.35, 1.3], 0.075), seg([1.5, 1.35, 1.3], [1.85, 1.4, 1.35], 0.07), seg([1.5, 1.35, 1.3], [1.52, 1.72, 1.35], 0.07)] },
  chat: { pitch: 0.08, strokes: [...oval(1.6, 1.08, 0.25, 0.16), ...line([[-0.75, -0.8], [-1.05, -1.5], [-0.1, -0.84]], 0.14), ...[-0.68, 0, 0.68].map((x) => ball([x, 0.25, 0.05], 0.22))] },
  mail: { pitch: 0.1, strokes: [...box(1.6, 1.08, 0, 0.17), ...line([[-1.5, 0.98, 0.08], [0, -0.22, 0.08], [1.5, 0.98, 0.08]], 0.14)] },
  approved: { pitch: 0.08, strokes: [...ring((c, s) => [c * 1.55, s * 1.55, 0], 0.17, 32), ...line([[-0.72, 0.02, 0.08], [-0.18, -0.55, 0.08], [0.8, 0.62, 0.08]], 0.23)] },
  rejected: { pitch: 0.08, strokes: [...ring((c, s) => [c * 1.55, s * 1.55, 0], 0.17, 32), seg([-0.6, 0.6, 0.08], [0.6, -0.6, 0.08], 0.23), seg([-0.6, -0.6, 0.08], [0.6, 0.6, 0.08], 0.23)] },
  // Cloud with data coming down
  "cloud-devops": { pitch: 0.1, strokes: [ball([-1.05, 0.05], 0.6), ball([-0.35, 0.6], 0.82), ball([0.55, 0.45], 0.7), ball([1.15, 0], 0.54), ...[-0.2, 0.2].map((z) => seg([-1.05, -0.12, z], [1.15, -0.12, z], 0.42)), ...[-0.7, 0, 0.7].map((x, i) => seg([x, -0.95, 0], [x, -1.3 - (i % 2) * 0.3, 0], 0.11))] },
};

/** Strokes for a domain, padded to STROKES by doubling up (copies sit exactly on top of each other). */
export function shapeFor(slug: string) {
  const { strokes, pitch } = shapes[slug] ?? shapes["web-development"];
  return { pitch, strokes: Array.from({ length: STROKES }, (_, i) => strokes[i % strokes.length]) };
}
