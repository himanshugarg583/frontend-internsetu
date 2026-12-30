"use client";

import { useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Glossy, Studio } from "./brand-mark-3d";
import { letter } from "./letter-state";
import { look } from "./look";
import { SceneCanvas, type SceneProps } from "./scene-canvas";
import { SoftShadow } from "./soft-shadow";
import { stepSpin, type Spin } from "./spin";
import { Slab } from "./step-objects";

const W = 2.9;
const H = 1.75;
const FLIGHT = 4.2;
const LINE_COLORS = ["#6a3df0", "#2f6df2", "#12b8ea", "#6a3df0", "#7f8bb8", "#7f8bb8", "#7f8bb8"];

/** A flat triangular or notched panel with a little thickness. */
function panel(points: [number, number][], depth = 0.05) {
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 });
}
const phase = (t: number, from: number, to: number) => THREE.MathUtils.smootherstep(t, from, to);

function Envelope({ spin, still }: { spin: RefObject<Spin>; still: boolean }) {
  const root = useRef<THREE.Group>(null);
  const flap = useRef<THREE.Group>(null);
  const paper = useRef<THREE.Group>(null);
  const lines = useRef<THREE.Group>(null);
  const time = useRef(0);
  const flight = useRef({ t: FLIGHT, sent: letter.sent });
  const width = useThree((s) => s.viewport.width);
  const pocket = useMemo(() => panel([[-W / 2, H / 2], [0, -0.12], [W / 2, H / 2], [W / 2, -H / 2], [-W / 2, -H / 2]]), []);
  const lid = useMemo(() => panel([[-W / 2, 0], [W / 2, 0], [0, 1.15]], 0.03), []);

  useFrame((_, delta) => {
    const g = root.current;
    if (!g || !flap.current || !paper.current || !lines.current) return;
    const d = Math.min(delta, 0.05);
    if (!still) time.current += d;
    const f = flight.current;
    if (letter.sent !== f.sent) {
      f.sent = letter.sent;
      f.t = 0;
    }
    f.t = Math.min(FLIGHT, f.t + d);
    const t = still ? FLIGHT : f.t;

    // Sending: the letter slides in, the flap closes, it flies off, and a fresh one glides in.
    const flying = t < FLIGHT;
    const gone = phase(t, 1.2, 2.2);
    const back = phase(t, 2.9, 4.1);
    const shut = flying && t < 2.9 ? phase(t, 0.45, 1) : 0;
    const filled = letter.lines.reduce((a, b) => a + b, 0) / letter.lines.length;
    const height = flying && t < 2.9 ? THREE.MathUtils.lerp(0.95, -0.1, phase(t, 0, 0.5)) : 0.5 + filled * 0.45;
    paper.current.position.y = still ? height : THREE.MathUtils.damp(paper.current.position.y, height, flying ? 14 : 5, d);
    flap.current.rotation.x = THREE.MathUtils.lerp(-0.35, Math.PI - 0.04, shut);
    // Open, the flap stands behind the letter; closed, it lies on the front.
    flap.current.position.z = THREE.MathUtils.lerp(-0.1, 0.17, shut);
    lines.current.children.forEach((l, i) => {
      const v = Math.max(0.02, letter.lines[i]);
      l.scale.x = still ? v : THREE.MathUtils.damp(l.scale.x, v, 9, d);
      l.position.x = -0.95 + (l.scale.x * (i === 0 ? 1.1 : 1.9)) / 2;
    });

    stepSpin(spin.current, d);
    const away = t < 2.9 ? gone : back - 1;
    g.position.set(away * 7, -0.35 + Math.sin(time.current * 1.1) * 0.07 + Math.abs(away) * 2.4, -Math.abs(away) * 3);
    g.rotation.set(0.08 + look.y * 0.1 + spin.current.pitch, -0.25 + Math.sin(time.current * 0.6) * 0.16 + look.x * 0.25 + spin.current.yaw, -away * 0.5);
  });

  return (
    <group scale={Math.min(1, width / 4.1)}>
      <group ref={root}>
        <Slab size={[W + 0.06, H + 0.06, 0.06]} at={[0, 0, -0.12]} color="#2456d8" />
        <group ref={paper} position={[0, 0.5, 0]}>
          <Slab size={[2.45, 1.75, 0.04]} color="#ffffff" />
          <group ref={lines}>
            {LINE_COLORS.map((c, i) => (
              <mesh key={i} position={[0, 0.66 - i * 0.18, 0.035]} scale={[0.02, 1, 1]}>
                <planeGeometry args={[i === 0 ? 1.1 : 1.9, 0.075]} /><meshBasicMaterial color={c} />
              </mesh>
            ))}
          </group>
        </group>
        <mesh geometry={pocket} position={[0, 0, 0.06]}><Glossy color="#3f7bff" /></mesh>
        <group ref={flap} position={[0, H / 2, 0]}><mesh geometry={lid}><Glossy color="#6a4df2" /></mesh></group>
      </group>
      <SoftShadow y={-1.75} width={4} depth={1.1} opacity={0.3} />
    </group>
  );
}

export default function LetterScene({ still, inView, spin }: SceneProps & { spin: RefObject<Spin> }) {
  return (
    <SceneCanvas still={still} inView={inView} camera={{ position: [0, 0, 8.6], fov: 30 }}>
      <Studio />
      <directionalLight position={[3, 5, 6]} intensity={1.2} />
      <Envelope spin={spin} still={still} />
    </SceneCanvas>
  );
}
