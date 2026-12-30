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

/** One object per popular domain, keyed by its slug in data/domains.ts. `pitch` is the best viewing angle. */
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
  // Cloud with data coming down
  "cloud-devops": { pitch: 0.1, strokes: [ball([-1.05, 0.05], 0.6), ball([-0.35, 0.6], 0.82), ball([0.55, 0.45], 0.7), ball([1.15, 0], 0.54), ...[-0.2, 0.2].map((z) => seg([-1.05, -0.12, z], [1.15, -0.12, z], 0.42)), ...[-0.7, 0, 0.7].map((x, i) => seg([x, -0.95, 0], [x, -1.3 - (i % 2) * 0.3, 0], 0.11))] },
};

/** Strokes for a domain, padded to STROKES by doubling up (copies sit exactly on top of each other). */
export function shapeFor(slug: string) {
  const { strokes, pitch } = shapes[slug] ?? shapes["web-development"];
  return { pitch, strokes: Array.from({ length: STROKES }, (_, i) => strokes[i % strokes.length]) };
}
