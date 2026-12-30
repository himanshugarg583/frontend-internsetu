"use client";

import { useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { Spin } from "./spin";

/** The logo is six rounded strokes; coordinates are read off public/brand/symbol.png. */
const at = (x: number, y: number) => new THREE.Vector3((x - 138) / 60, (134 - y) / 60, 0);
const STROKE = 14.5 / 60;
export const DOT_RADIUS = 19.5 / 60;
export const DOT_POSITION = at(61, 56);
const strokes: [THREE.Vector3, THREE.Vector3][] = [
  [at(61, 107), at(61, 210)],
  [at(112, 81), at(156, 210)],
  [at(156, 210), at(213, 68)],
  [at(178, 66), at(215, 66)],
  [at(215, 66), at(215, 102)],
];
/** Where each piece flies in from (the last one is the dot): deep in the background, so nothing is cut off at the canvas edge. */
const origins = [[-3, -2, -16], [-2, 1.5, -22], [3, -2, -18], [2.5, 1, -24], [3.5, 0.5, -20], [-1, 1.2, -28]].map((p) => new THREE.Vector3(...p));

/** Which way each piece is thrown when the logo is clicked. */
const throws = [[-0.45, 0.15, -0.6], [-0.3, 0.6, -1.4], [0.5, -0.35, 0.4], [0.35, 0.3, 0.3], [0.8, -0.5, -0.4], [-0.9, 0.2, 0.4]].map((p) => new THREE.Vector3(...p));
const BURST = 2.3;
/** Out fast, hang for a moment, then back together one piece after another. */
function burstAt(time: number, i: number) {
  if (time < 0.35) return 1 - Math.pow(1 - time / 0.35, 3);
  const p = THREE.MathUtils.clamp((time - 0.7 - i * 0.07) / 1.15, 0, 1);
  return Math.pow(1 - p, 4);
}

const stops = ["#5b2be8", "#2f6df2", "#12b8ea"].map((c) => new THREE.Color(c));
/** Brand gradient, violet (0) to cyan (1). */
export function brandColor(t: number) {
  const k = THREE.MathUtils.clamp(t, 0, 1) * 2;
  return k < 1 ? stops[0].clone().lerp(stops[1], k) : stops[1].clone().lerp(stops[2], k - 1);
}

/** Bakes the gradient into the vertices so it runs across the whole logo, not per stroke. */
function paint(geometry: THREE.BufferGeometry, offset: THREE.Vector3) {
  const pos = geometry.getAttribute("position");
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + offset.x;
    const y = pos.getY(i) + offset.y;
    brandColor(((x + 1.5) / 3) * 0.5 + ((y + 1.5) / 3) * 0.5).toArray(colors, i * 3);
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return geometry;
}

function buildPieces() {
  const up = new THREE.Vector3(0, 1, 0);
  const pieces = strokes.map(([a, b]) => {
    const dir = b.clone().sub(a);
    const center = a.clone().add(b).multiplyScalar(0.5);
    const geometry = new THREE.CapsuleGeometry(STROKE, dir.length(), 12, 28);
    geometry.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, dir.clone().normalize()));
    return { center, geometry: paint(geometry, center) };
  });
  pieces.push({ center: DOT_POSITION, geometry: paint(new THREE.SphereGeometry(DOT_RADIUS, 36, 24), DOT_POSITION) });
  return pieces;
}

export const Glossy = (props: { color?: THREE.ColorRepresentation; vertexColors?: boolean; onBeforeCompile?: THREE.Material["onBeforeCompile"] }) => (
  <meshPhysicalMaterial roughness={0.24} metalness={0.05} clearcoat={1} clearcoatRoughness={0.12} envMapIntensity={0.42} {...props} />
);

/** The logo in 3D. With `assemble`, its pieces fly in and lock together. With `spin`, each click bursts it apart. */
export function BrandMark3D({ assemble = false, dot = true, spin }: { assemble?: boolean; dot?: boolean; spin?: RefObject<Spin> }) {
  const pieces = useMemo(() => buildPieces(), []);
  const group = useRef<THREE.Group>(null);
  const time = useRef(0);
  const burst = useRef({ time: BURST, taps: 0 });
  useFrame((_, delta) => {
    if (!assemble || !group.current) return;
    const b = burst.current;
    if (spin && spin.current.taps !== b.taps) {
      b.taps = spin.current.taps;
      if (b.time >= BURST && time.current > 3) b.time = 0;
    }
    if (time.current > 3) {
      if (b.time >= BURST) return;
      b.time = Math.min(BURST, b.time + Math.min(delta, 0.05));
      group.current.children.forEach((m, i) => {
        const away = b.time >= BURST ? 0 : burstAt(b.time, i);
        m.position.copy(pieces[i].center).addScaledVector(throws[i], away);
        m.rotation.set(away * 2.2, away * 3, away * 1.4);
      });
      return;
    }
    time.current += Math.min(delta, 0.05);
    group.current.children.forEach((m, i) => {
      const p = THREE.MathUtils.clamp((time.current - 0.12 * i) / 1.5, 0, 1);
      const away = Math.pow(1 - p, 4);
      m.position.copy(pieces[i].center).addScaledVector(origins[i], away);
      m.rotation.set(away * 4, away * 5, away * 2);
    });
  });
  return (
    <group ref={group}>
      {pieces.slice(0, dot ? 6 : 5).map((p, i) => (
        <mesh key={i} geometry={p.geometry} position={assemble ? p.center.clone().add(origins[i]) : p.center} castShadow>
          <Glossy vertexColors />
        </mesh>
      ))}
    </group>
  );
}

/** Studio reflections generated locally, so no image has to be downloaded. */
export function Studio() {
  const gl = useThree((s) => s.gl);
  const texture = useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const { texture: t } = pmrem.fromScene(new RoomEnvironment(), 0.04);
    pmrem.dispose();
    return t;
  }, [gl]);
  return (
    <>
      <primitive object={texture} attach="environment" />
      <ambientLight intensity={0.55} />
    </>
  );
}

/** Pointer position over the window, -1..1 on both axes. */
export const pointer = { x: 0, y: 0 };
if (typeof window !== "undefined")
  window.addEventListener("pointermove", (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

export interface Bit { p: [number, number, number]; s: number; t: number; ball?: boolean }

/** Loose logo pieces (capsules and dots) drifting in space. */
export function FloatingBits({ bits, fitWidth = false }: { bits: Bit[]; /** Read x as a fraction of half the canvas width. */ fitWidth?: boolean }) {
  const halfWidth = useThree((s) => s.viewport.width / 2);
  const spread = fitWidth ? halfWidth : 1;
  const group = useRef<THREE.Group>(null);
  const time = useRef(0);
  useFrame((_, delta) => {
    time.current += Math.min(delta, 0.05);
    group.current?.children.forEach((m, i) => {
      const { p } = bits[i];
      // Nearer pieces shift more with the pointer, which reads as depth.
      const near = 0.1 + (p[2] + 4) * 0.05;
      m.position.set(p[0] * spread - pointer.x * near, p[1] + Math.sin(time.current * 0.7 + i * 1.9) * 0.16 + pointer.y * near, p[2]);
      m.rotation.set(time.current * 0.22 + i, 0, time.current * 0.16 + i * 2);
    });
  });
  return (
    <group ref={group}>
      {bits.map((b, i) => (
        <mesh key={i} position={[b.p[0] * spread, b.p[1], b.p[2]]} rotation={[i, 0, i * 2]} scale={b.s}>
          {b.ball ? <sphereGeometry args={[0.6, 28, 20]} /> : <capsuleGeometry args={[0.42, 1.3, 10, 22]} />}
          <Glossy color={brandColor(b.t)} />
        </mesh>
      ))}
    </group>
  );
}
