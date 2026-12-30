"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { BrandMark3D, Glossy, Studio, brandColor } from "./brand-mark-3d";
import { look } from "./look";
import { SceneCanvas, type SceneProps } from "./scene-canvas";
import { SoftShadow } from "./soft-shadow";
import { Slab } from "./step-objects";

const HEIGHT = 1.9;
const FLUTES = 12;

function Pillar({ color }: { color: string }) {
  return (
    <group>
      <Slab size={[1.15, 0.2, 1.15]} at={[0, 0.1, 0]} color={color} round={0.06} />
      <mesh position={[0, HEIGHT / 2, 0]}><cylinderGeometry args={[0.36, 0.4, HEIGHT - 0.3, 32]} /><Glossy color={color} /></mesh>
      {Array.from({ length: FLUTES }, (_, i) => {
        const a = (i / FLUTES) * Math.PI * 2;
        return <mesh key={i} position={[Math.sin(a) * 0.38, HEIGHT / 2, Math.cos(a) * 0.38]}><capsuleGeometry args={[0.075, HEIGHT - 0.55, 6, 12]} /><Glossy color={color} /></mesh>;
      })}
      <Slab size={[1.05, 0.18, 1.05]} at={[0, HEIGHT - 0.09, 0]} color={color} round={0.06} />
    </group>
  );
}

/** Four pillars that rise one by one and carry the platform. The active one steps forward. */
function Temple({ active, still }: { active: number; still: boolean }) {
  const pillars = useRef<THREE.Group>(null);
  const roof = useRef<THREE.Group>(null);
  const root = useRef<THREE.Group>(null);
  const time = useRef(0);
  const width = useThree((s) => s.viewport.width);
  // Narrow screens: move the pillars closer together and shrink them to fit.
  const gap = Math.min(2.6, width / 4.35);
  const scale = Math.min(1, gap / 1.5);
  useFrame((_, delta) => {
    const d = Math.min(delta, 0.05);
    time.current += d;
    const grow = (from: number) => (still ? 1 : 1 - Math.pow(1 - THREE.MathUtils.clamp((time.current - from) / 0.9, 0, 1), 3));
    pillars.current?.children.forEach((p, i) => {
      const on = i === active;
      p.position.y = (grow(0.2 + i * 0.22) - 1) * 3;
      p.position.z = THREE.MathUtils.damp(p.position.z, on ? 0.75 : 0, 7, d);
      p.scale.setScalar(THREE.MathUtils.damp(p.scale.x, on ? scale * 1.06 : scale, 7, d));
    });
    const landed = grow(1.3);
    if (roof.current) roof.current.position.y = HEIGHT * scale + (1 - landed) * 4;
    if (root.current && !still) root.current.rotation.y = look.x * 0.07;
  });
  return (
    <group ref={root} position={[0, -1.45, 0]} rotation={[0.1, 0, 0]}>
      <group ref={pillars}>
        {[0, 1, 2, 3].map((i) => <group key={i} position={[(i - 1.5) * gap, 0, 0]} scale={scale}><Pillar color={`#${brandColor(i / 3).getHexString()}`} /></group>)}
      </group>
      <group ref={roof} position={[0, HEIGHT * scale, 0]}>
        <Slab size={[gap * 3 + 1.5 * scale, 0.26 * scale, 1.35 * scale]} at={[0, 0.13 * scale, 0]} color="#eef2ff" round={0.08} />
        <group position={[0, 0.98 * scale, 0]} scale={0.48 * scale}><BrandMark3D /></group>
      </group>
      <SoftShadow y={-0.12} width={gap * 4.4} depth={1.5} opacity={0.3} />
    </group>
  );
}

export default function PillarsScene({ still, inView, active }: SceneProps & { active: number }) {
  return (
    <SceneCanvas still={still} inView={inView} camera={{ position: [0, 0.35, 10], fov: 26 }}>
      <Studio />
      <directionalLight position={[3, 6, 6]} intensity={1.2} />
      <Temple active={active} still={still} />
    </SceneCanvas>
  );
}
