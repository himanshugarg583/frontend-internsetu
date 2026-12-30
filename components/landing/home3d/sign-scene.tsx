"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { BrandMark3D, Glossy, Studio } from "./brand-mark-3d";
import { look } from "./look";
import { SceneCanvas, type SceneProps } from "./scene-canvas";
import { stepSpin, type Spin } from "./spin";
import { Slab } from "./step-objects";

/** A line of text on a transparent plane, drawn in the font of the page. */
function Words({ text, size, color, at, weight = 800 }: { text: string; size: number; color: string; at: [number, number, number]; weight?: number }) {
  const invalidate = useThree((s) => s.invalidate);
  const canvas = useMemo(() => Object.assign(document.createElement("canvas"), { width: 1024, height: 192 }), []);
  const texture = useMemo(() => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [canvas]);
  const mesh = useRef<THREE.Mesh>(null);
  useEffect(() => {
    void document.fonts.ready.then(() => {
      const g = canvas.getContext("2d");
      if (!g) return;
      g.clearRect(0, 0, 1024, 192);
      g.font = `${weight} 128px ${getComputedStyle(document.body).fontFamily}`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillStyle = color;
      g.fillText(text, 512, 100, 1000);
      const map = (mesh.current?.material as THREE.MeshBasicMaterial | undefined)?.map;
      if (map) map.needsUpdate = true;
      invalidate();
    });
  }, [canvas, text, color, weight, invalidate]);
  return <mesh ref={mesh} position={at}><planeGeometry args={[size * (1024 / 192), size]} /><meshBasicMaterial map={texture} transparent depthWrite={false} /></mesh>;
}

function Cords({ x, y, length }: { x: number; y: number; length: number }) {
  return [-x, x].map((v) => <mesh key={v} position={[v, y + length / 2, 0]}><capsuleGeometry args={[0.035, length, 6, 12]} /><Glossy color="#8b97c9" /></mesh>);
}

/** Two boards hanging one below the other: the parent company on top, Infovance under it. */
function Boards({ spin, still }: { spin: RefObject<Spin>; still: boolean }) {
  const top = useRef<THREE.Group>(null);
  const bottom = useRef<THREE.Group>(null);
  const time = useRef(0);
  const width = useThree((s) => s.viewport.width);
  useFrame((_, delta) => {
    if (still || !top.current || !bottom.current) return;
    const d = Math.min(delta, 0.05);
    time.current += d;
    const s = spin.current;
    stepSpin(s, d);
    // The lower board follows the upper one a moment later.
    top.current.rotation.set(Math.sin(time.current * 1.3) * 0.05 + s.pitch * 0.6, Math.sin(time.current * 0.5) * 0.22 + look.x * 0.25 + s.yaw, Math.sin(time.current * 0.9) * 0.025);
    bottom.current.rotation.set(Math.sin(time.current * 1.3 - 0.9) * 0.09 + s.pitch * 0.4, Math.sin(time.current * 0.5 - 0.8) * 0.12 - s.speed * 0.03, Math.sin(time.current * 0.9 - 0.8) * 0.04);
  });
  return (
    <group scale={Math.min(1, width / 4.7)}>
      <group ref={top} position={[0, 2.6, 0]} rotation={[0, still ? -0.2 : 0, 0]}>
        <Cords x={1.35} y={-1.15} length={1.4} />
        <group position={[0, -1.7, 0]}>
          <Slab size={[3.9, 1.15, 0.2]} color="#232a86" round={0.1} />
          <Slab size={[3.72, 0.97, 0.2]} at={[0, 0, 0.02]} color="#10123f" round={0.09} />
          <Words text="InternPe" size={0.82} color="#ffffff" at={[0, 0, 0.13]} />
          <group ref={bottom} position={[0, -0.55, 0]}>
            <Cords x={1} y={-0.55} length={0.5} />
            <group position={[0, -1.3, 0]}>
              <Slab size={[3.3, 1.6, 0.18]} color="#3f7bff" round={0.09} />
              <Slab size={[3.14, 1.44, 0.18]} at={[0, 0, 0.02]} color="#ffffff" round={0.08} />
              <group position={[0, 0.2, 0.2]} scale={0.31}><BrandMark3D /></group>
              <Words text="Infovance Technology" size={0.44} color="#0b1020" weight={700} at={[0, -0.48, 0.12]} />
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}

export default function SignScene({ still, inView, spin }: SceneProps & { spin: RefObject<Spin> }) {
  return (
    <SceneCanvas still={still} inView={inView} camera={{ position: [0, 0, 10], fov: 30 }}>
      <Studio />
      <directionalLight position={[3, 5, 7]} intensity={1.2} />
      <Boards spin={spin} still={still} />
    </SceneCanvas>
  );
}
