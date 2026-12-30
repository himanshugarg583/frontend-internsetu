"use client";

import { FloatingBits, Studio, type Bit } from "./brand-mark-3d";
import { SceneCanvas, type SceneProps } from "./scene-canvas";

/** Kept to the sides so the pieces never sit behind the text. */
const bits: Bit[] = [
  { p: [-0.74, 1.1, 0], s: 0.6, t: 0.2 },
  { p: [-0.64, -1.35, 1], s: 0.42, t: 0.7, ball: true },
  { p: [-0.98, -0.7, -2], s: 0.55, t: 0.95 },
  { p: [-0.72, 1.9, -2], s: 0.36, t: 0.5, ball: true },
  { p: [0.76, -1, 0.4], s: 0.62, t: 0.85 },
  { p: [0.64, 1.35, 0], s: 0.46, t: 0.3, ball: true },
  { p: [0.98, 0.9, -2], s: 0.5, t: 0.6 },
  { p: [0.74, -2, -2], s: 0.32, t: 0.05, ball: true },
];

export default function CtaScene({ still, inView }: SceneProps) {
  return (
    <SceneCanvas still={still} inView={inView} camera={{ position: [0, 0, 10], fov: 30 }}>
      <Studio />
      <directionalLight position={[3, 5, 6]} intensity={1.6} />
      <FloatingBits bits={bits} fitWidth />
    </SceneCanvas>
  );
}
