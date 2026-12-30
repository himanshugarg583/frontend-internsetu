"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { brandColor } from "./brand-mark-3d";

const TRAIL = 16;
/** Tilted loop around the middle of the scene; the plane passes in front of the object and behind it. */
const path = (t: number, to: THREE.Vector3) => to.set(Math.cos(t) * 2.15, Math.sin(t) * 0.95 + Math.sin(t * 2) * 0.3, Math.sin(t) * -1.7 + 0.2);

function buildPlane() {
  const nose = [0, 0, 1], left = [-0.72, 0.16, -0.7], right = [0.72, 0.16, -0.7], innerL = [-0.1, 0.1, -0.62], innerR = [0.1, 0.1, -0.62], keel = [0, -0.26, -0.62];
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([nose, left, innerL, nose, innerR, right, nose, innerL, keel, nose, keel, innerR].flat(), 3));
  g.computeVertexNormals();
  return g;
}

export function PaperPlane({ still }: { still: boolean }) {
  const plane = useRef<THREE.Group>(null);
  const dots = useRef<THREE.Group>(null);
  const time = useRef(2.4);
  const geometry = useMemo(() => buildPlane(), []);
  const spot = useRef(new THREE.Vector3());
  useFrame((_, delta) => {
    const g = plane.current;
    if (!g) return;
    if (!still) time.current += Math.min(delta, 0.05) * 0.85;
    path(time.current, g.position);
    g.lookAt(path(time.current + 0.08, spot.current).applyMatrix4(g.parent!.matrixWorld));
    g.rotateZ(Math.sin(time.current) * 0.5);
    dots.current?.children.forEach((d, i) => path(time.current - 0.3 - i * 0.1, d.position));
  });
  return (
    <group>
      <group ref={plane} scale={0.52}>
        <mesh geometry={geometry}><meshStandardMaterial color="#ffffff" emissive="#8fa6ff" emissiveIntensity={0.18} roughness={0.5} side={THREE.DoubleSide} flatShading /></mesh>
      </group>
      <group ref={dots}>
        {Array.from({ length: TRAIL }, (_, i) => (
          <mesh key={i} scale={0.035 * (1 - i / (TRAIL + 4))}><sphereGeometry args={[1, 12, 8]} /><meshBasicMaterial color={brandColor(1 - i / TRAIL)} /></mesh>
        ))}
      </group>
    </group>
  );
}
