"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { BrandMark3D, FloatingBits, Studio, pointer, type Bit } from "./brand-mark-3d";
import { SceneCanvas, type SceneProps } from "./scene-canvas";

const bits: Bit[] = [
  { p: [-2.5, 1.35, -1.4], s: 0.24, t: 0.1 },
  { p: [2.5, 1.5, -2], s: 0.3, t: 0.9, ball: true },
  { p: [2.35, -0.5, 0.7], s: 0.22, t: 0.75 },
  { p: [-2.35, -0.55, 0.9], s: 0.24, t: 0.35, ball: true },
  { p: [-1.3, 2, -2.6], s: 0.2, t: 0.6, ball: true },
  { p: [1.2, 2.05, -3], s: 0.26, t: 0.3 },
];

function Mark({ still }: { still: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const time = useRef(0);
  useFrame((_, delta) => {
    const g = ref.current;
    if (still || !g) return;
    const d = Math.min(delta, 0.05);
    time.current += d;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, Math.sin(time.current * 0.55) * 0.38 + pointer.x * 0.45, 3, d);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, 0.06 + pointer.y * 0.2, 3, d);
    g.position.y = 0.42 + Math.sin(time.current * 0.9) * 0.07;
  });
  return <group ref={ref} rotation={[0.06, -0.38, 0]} position={[0, 0.42, 0]} scale={1}><BrandMark3D assemble={!still} /></group>;
}

export default function HeroScene({ still, inView }: SceneProps) {
  return (
    <SceneCanvas still={still} inView={inView} camera={{ position: [0, 0, 9.5], fov: 30 }}>
      <Studio />
      <directionalLight position={[4, 6, 6]} intensity={1.6} />
      <pointLight position={[-4, -2, 3]} intensity={14} color="#7c5cff" />
      <Mark still={still} />
      <FloatingBits bits={bits} />
    </SceneCanvas>
  );
}
