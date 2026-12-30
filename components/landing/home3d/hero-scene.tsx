"use client";

import { useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { BrandMark3D, FloatingBits, Studio, pointer, type Bit } from "./brand-mark-3d";
import { SceneCanvas, type SceneProps } from "./scene-canvas";
import { stepSpin, type Spin } from "./spin";

const bits: Bit[] = [
  { p: [-2.5, 1.35, -1.4], s: 0.24, t: 0.1 },
  { p: [2.5, 1.5, -2], s: 0.3, t: 0.9, ball: true },
  { p: [2.35, -0.5, 0.7], s: 0.22, t: 0.75 },
  { p: [-2.35, -0.55, 0.9], s: 0.24, t: 0.35, ball: true },
  { p: [-1.3, 2, -2.6], s: 0.2, t: 0.6, ball: true },
  { p: [1.2, 2.05, -3], s: 0.26, t: 0.3 },
];

function Mark({ still, spin }: { still: boolean; spin: RefObject<Spin> }) {
  const ref = useRef<THREE.Group>(null);
  const time = useRef(0);
  const sway = useRef({ x: 0.06, y: -0.38 });
  useFrame((_, delta) => {
    const g = ref.current;
    if (still || !g) return;
    const d = Math.min(delta, 0.05);
    time.current += d;
    const s = sway.current;
    s.y = THREE.MathUtils.damp(s.y, Math.sin(time.current * 0.55) * 0.38 + pointer.x * 0.45, 3, d);
    s.x = THREE.MathUtils.damp(s.x, 0.06 + pointer.y * 0.2, 3, d);
    stepSpin(spin.current, d);
    g.rotation.y = s.y + spin.current.yaw;
    g.rotation.x = s.x + spin.current.pitch;
    g.position.y = 0.42 + Math.sin(time.current * 0.9) * 0.07;
  });
  return <group ref={ref} rotation={[0.06, -0.38, 0]} position={[0, 0.42, 0]} scale={1}><BrandMark3D assemble={!still} spin={spin} /></group>;
}

export default function HeroScene({ still, inView, spin }: SceneProps & { spin: RefObject<Spin> }) {
  return (
    <SceneCanvas still={still} inView={inView} camera={{ position: [0, 0, 9.5], fov: 30 }}>
      <Studio />
      <directionalLight position={[4, 6, 6]} intensity={1.6} />
      <pointLight position={[-4, -2, 3]} intensity={14} color="#7c5cff" />
      <Mark still={still} spin={spin} />
      <FloatingBits bits={bits} />
    </SceneCanvas>
  );
}
