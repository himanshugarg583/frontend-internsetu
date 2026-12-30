"use client";

import { useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { BrandMark3D, Studio } from "./brand-mark-3d";
import { look } from "./look";
import { SceneCanvas, type SceneProps } from "./scene-canvas";
import { SoftShadow } from "./soft-shadow";
import { stepSpin, type Spin } from "./spin";
import { stepObjects } from "./step-objects";

const RADIUS = 2.05;
const COUNT = stepObjects.length;

/** The objects of the journey on a turning carousel, always facing the reader. */
function Ring({ spin, still }: { spin: RefObject<Spin>; still: boolean }) {
  const items = useRef<THREE.Group>(null);
  const time = useRef(0);
  const width = useThree((s) => s.viewport.width);
  useFrame((_, delta) => {
    const d = Math.min(delta, 0.05);
    if (!still) time.current += d;
    stepSpin(spin.current, d);
    items.current?.children.forEach((o, i) => {
      const angle = (i / COUNT) * Math.PI * 2 + time.current * 0.38 + spin.current.yaw;
      const front = Math.cos(angle);
      o.position.set(Math.sin(angle) * RADIUS, -0.55 - front * 0.62 + Math.sin(time.current * 1.2 + i * 1.7) * 0.05, front * RADIUS * 0.8);
      o.rotation.y = Math.sin(angle) * 0.5 + look.x * 0.15;
      o.scale.setScalar(0.92 + front * 0.2);
    });
  });
  return (
    <group position={[0, 0.3, 0]} scale={Math.min(1, width / 6.1)}>
      <group ref={items}>
        {stepObjects.map((Item, i) => (
          <group key={i}>
            <Item />
            {i === COUNT - 1 && <group position={[0, 0.79, 0.06]} scale={0.42}><BrandMark3D /></group>}
          </group>
        ))}
      </group>
      <SoftShadow y={-1.35} width={6.4} depth={2.6} opacity={0.26} />
    </group>
  );
}

export default function OrbitScene({ still, inView, spin }: SceneProps & { spin: RefObject<Spin> }) {
  return (
    <SceneCanvas still={still} inView={inView} camera={{ position: [0, 0, 10], fov: 30 }}>
      <Studio />
      <directionalLight position={[3, 6, 6]} intensity={1.2} />
      <Ring spin={spin} still={still} />
    </SceneCanvas>
  );
}
