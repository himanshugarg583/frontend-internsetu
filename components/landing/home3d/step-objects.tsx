"use client";

import { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Glossy } from "./brand-mark-3d";

type V3 = [number, number, number];
const VIOLET = "#6a3df0", BLUE = "#2f6df2", CYAN = "#12b8ea", PAPER = "#ffffff", LINE = "#b9c6ec", GREEN = "#12b981";

export function Slab({ size, at = [0, 0, 0], color, tilt = [0, 0, 0], round = 0.05 }: { size: V3; at?: V3; color: string; tilt?: V3; round?: number }) {
  const [w, h, d] = size;
  const geometry = useMemo(() => new RoundedBoxGeometry(w, h, d, 4, Math.min(round, w / 2.1, h / 2.1, d / 2.1)), [w, h, d, round]);
  return <mesh geometry={geometry} position={at} rotation={tilt} castShadow><Glossy color={color} /></mesh>;
}
/** A round stroke between two points on one plane. */
export function Stroke({ from, to, z = 0, r = 0.035, color = LINE }: { from: [number, number]; to: [number, number]; z?: number; r?: number; color?: string }) {
  const dx = to[0] - from[0], dy = to[1] - from[1];
  return (
    <mesh position={[(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, z]} rotation={[0, 0, Math.atan2(dy, dx) - Math.PI / 2]}>
      <capsuleGeometry args={[r, Math.hypot(dx, dy), 6, 14]} /><Glossy color={color} />
    </mesh>
  );
}

export const IdCard = () => (
  <group position={[0, 0.5, 0]} rotation={[-0.12, 0.2, 0]}>
    <Slab size={[0.72, 0.96, 0.09]} color={PAPER} />
    <Slab size={[0.72, 0.26, 0.1]} at={[0, 0.36, 0.005]} color={VIOLET} />
    <mesh position={[0, 0.1, 0.07]}><sphereGeometry args={[0.12, 24, 18]} /><Glossy color={BLUE} /></mesh>
    <Stroke from={[-0.1, -0.12]} to={[0.1, -0.12]} z={0.05} r={0.08} color={BLUE} />
    <Stroke from={[-0.2, -0.32]} to={[0.2, -0.32]} z={0.045} />
    <Stroke from={[-0.1, 0.4]} to={[0.1, 0.4]} z={0.06} r={0.03} color={PAPER} />
  </group>
);
export const Layers = () => (
  <group>
    {[VIOLET, BLUE, CYAN].map((c, i) => <Slab key={c} size={[0.68, 0.13, 0.68]} at={[0, 0.12 + i * 0.29, 0]} tilt={[0, Math.PI / 4, 0]} color={c} round={0.06} />)}
  </group>
);
export const Letter = () => (
  <group position={[0, 0.36, 0]} rotation={[-0.12, -0.12, 0]}>
    <Slab size={[0.78, 0.86, 0.06]} at={[0, 0.28, -0.04]} color={PAPER} />
    <Stroke from={[-0.24, 0.55]} to={[0.04, 0.55]} z={0} color={VIOLET} />
    <Stroke from={[-0.24, 0.42]} to={[0.24, 0.42]} z={0} />
    <Slab size={[1.02, 0.66, 0.12]} at={[0, 0, 0.06]} color={BLUE} />
    <Stroke from={[-0.42, 0.24]} to={[0, -0.06]} z={0.13} color="#cfe0ff" />
    <Stroke from={[0, -0.06]} to={[0.42, 0.24]} z={0.13} color="#cfe0ff" />
  </group>
);
export const Laptop = () => (
  <group>
    <Slab size={[1.14, 0.07, 0.72]} at={[0, 0.04, 0.12]} color="#dfe6fa" round={0.03} />
    <group position={[0, 0.06, -0.24]} rotation={[-0.2, 0, 0]}>
      <Slab size={[1.14, 0.8, 0.07]} at={[0, 0.4, 0]} color="#dfe6fa" />
      <Slab size={[1, 0.66, 0.02]} at={[0, 0.41, 0.034]} color="#1c1f4e" round={0.01} />
      <Stroke from={[-0.36, 0.6]} to={[-0.02, 0.6]} z={0.05} color={CYAN} />
      <Stroke from={[-0.24, 0.46]} to={[0.24, 0.46]} z={0.05} color="#8b7bff" />
      <Stroke from={[-0.24, 0.32]} to={[0.06, 0.32]} z={0.05} color={GREEN} />
      <Stroke from={[-0.36, 0.18]} to={[-0.12, 0.18]} z={0.05} color={CYAN} />
    </group>
  </group>
);
const Approved = () => (
  <group position={[0, 0.5, 0]} rotation={[-0.1, -0.18, 0]}>
    <mesh rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.47, 0.47, 0.14, 48]} /><Glossy color={GREEN} /></mesh>
    <mesh><torusGeometry args={[0.46, 0.075, 16, 48]} /><Glossy color={GREEN} /></mesh>
    <Stroke from={[-0.21, 0]} to={[-0.05, -0.17]} z={0.1} r={0.06} color={PAPER} />
    <Stroke from={[-0.05, -0.17]} to={[0.23, 0.17]} z={0.1} r={0.06} color={PAPER} />
  </group>
);
/** Stands behind the logo on the top step, like the crest on a framed certificate. */
export const Certificate = () => (
  <group position={[0, 0.79, -0.1]}>
    <Slab size={[1.95, 1.56, 0.08]} color={BLUE} />
    <Slab size={[1.83, 1.44, 0.08]} at={[0, 0, 0.02]} color="#f6f8ff" />
  </group>
);

export const Chart = () => (
  <group>
    <Slab size={[1.2, 0.08, 0.5]} at={[0, 0.04, 0]} color="#dfe6fa" round={0.03} />
    {[0.3, 0.5, 0.72, 0.98].map((h, i) => <Slab key={h} size={[0.2, h, 0.2]} at={[-0.42 + i * 0.28, 0.08 + h / 2, 0]} color={[VIOLET, "#4c56f0", BLUE, CYAN][i]} round={0.07} />)}
    <Stroke from={[-0.45, 0.62]} to={[0.12, 0.98]} z={0.12} r={0.03} color={GREEN} />
    <Stroke from={[0.12, 0.98]} to={[0.48, 1.3]} z={0.12} r={0.03} color={GREEN} />
  </group>
);

/** One object per step of the journey, in order. */
export const stepObjects = [IdCard, Layers, Letter, Laptop, Approved, Certificate];
