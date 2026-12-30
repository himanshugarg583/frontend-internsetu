"use client";

import { useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Glossy, Studio, brandColor } from "./brand-mark-3d";
import { STROKES, shapeFor } from "./domain-shapes";
import { look } from "./look";
import { SoftShadow } from "./soft-shadow";
import { SceneCanvas, type SceneProps } from "./scene-canvas";
import { stepSpin, type Spin } from "./spin";
import { PaperPlane } from "./paper-plane";

const UP = new THREE.Vector3(0, 1, 0);
const DURATION = 1.05;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Lets every cylinder end in its own radius. */
const applyTaper: THREE.Material["onBeforeCompile"] = (shader) => {
  shader.vertexShader = shader.vertexShader
    .replace("#include <common>", "#include <common>\nattribute float taper;")
    .replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed.xz *= mix(1.0, taper, position.y + 0.5);");
};

function Morph({ slug, spin, still }: { slug: string; spin: RefObject<Spin>; still: boolean }) {
  const root = useRef<THREE.Group>(null);
  const bodies = useRef<THREE.InstancedMesh>(null);
  const caps = useRef<THREE.InstancedMesh>(null);
  const invalidate = useThree((s) => s.invalidate);
  const target = useMemo(() => shapeFor(slug), [slug]);
  const tapers = useMemo(() => new Float32Array(STROKES).fill(1), []);
  const time = useRef(DURATION * 2);
  const idle = useRef(0);
  const pitch = useRef(0.2);
  // What is on screen right now, and where it was when the current change began.
  const now = useRef(shapeFor(slug).strokes.map((s) => ({ ...s, a: s.a.clone(), b: s.b.clone() })));
  const from = useRef(shapeFor(slug).strokes.map((s) => ({ ...s, a: s.a.clone(), b: s.b.clone() })));
  const tools = useRef({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), dir: new THREE.Vector3(), mid: new THREE.Vector3(), scale: new THREE.Vector3() });

  useLayoutEffect(() => {
    now.current.forEach((s, i) => {
      from.current[i].a.copy(s.a);
      from.current[i].b.copy(s.b);
      from.current[i].r = s.r;
      from.current[i].end = s.end;
    });
    time.current = 0;
    invalidate();
  }, [target, invalidate]);

  useFrame((_, delta) => {
    const g = root.current;
    const body = bodies.current;
    const cap = caps.current;
    if (!g || !body || !cap) return;
    const d = Math.min(delta, 0.05);
    time.current = still ? DURATION * 2 : time.current + d;
    idle.current += still ? 0 : d;
    const taper = body.geometry.getAttribute("taper") as THREE.BufferAttribute;
    const { m, q, dir, mid, scale } = tools.current;

    now.current.forEach((s, i) => {
      const k = ease(THREE.MathUtils.clamp((time.current - i * 0.007) / DURATION, 0, 1));
      const f = from.current[i];
      const t = target.strokes[i];
      s.a.lerpVectors(f.a, t.a, k);
      s.b.lerpVectors(f.b, t.b, k);
      s.r = THREE.MathUtils.lerp(f.r, t.r, k);
      s.end = THREE.MathUtils.lerp(f.end, t.end, k);
      taper.setX(i, s.end / s.r);
      // Pieces swell outwards halfway, so shapes open up instead of sliding through each other.
      const swell = 1 + Math.sin(k * Math.PI) * 0.28;
      const a = mid.copy(s.a).multiplyScalar(swell);
      m.makeScale(s.r, s.r, s.r).setPosition(a);
      cap.setMatrixAt(i * 2, m);
      dir.copy(s.b).multiplyScalar(swell).sub(a);
      const length = dir.length();
      m.makeScale(s.end, s.end, s.end).setPosition(a.x + dir.x, a.y + dir.y, a.z + dir.z);
      cap.setMatrixAt(i * 2 + 1, m);
      mid.addScaledVector(dir, 0.5);
      if (length > 1e-4) q.setFromUnitVectors(UP, dir.divideScalar(length));
      m.compose(mid, q, scale.set(s.r, Math.max(length, 1e-4), s.r));
      body.setMatrixAt(i, m);
      const color = brandColor((mid.x + 1.6) / 6.4 + (mid.y + 1.6) / 6.4);
      body.setColorAt(i, color);
      cap.setColorAt(i * 2, color);
      cap.setColorAt(i * 2 + 1, color);
    });
    taper.needsUpdate = true;
    for (const mesh of [body, cap]) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }

    stepSpin(spin.current, d);
    const turn = still ? 0 : (ease(Math.min(1, time.current / (DURATION + 0.3))) - 1) * Math.PI * 2;
    pitch.current = still ? target.pitch : THREE.MathUtils.damp(pitch.current, target.pitch, 4, d);
    g.rotation.y = (still ? 0.4 : Math.sin(idle.current * 0.6) * 0.45 + look.x * 0.2) + turn + spin.current.yaw;
    g.rotation.x = pitch.current + spin.current.pitch;
    g.position.y = Math.sin(idle.current * 0.9) * 0.06;
  });

  return (
    <group ref={root}>
      <instancedMesh ref={bodies} args={[undefined, undefined, STROKES]} frustumCulled={false}>
        <cylinderGeometry args={[1, 1, 1, 24, 1, true]}><instancedBufferAttribute attach="attributes-taper" args={[tapers, 1]} /></cylinderGeometry>
        <Glossy onBeforeCompile={applyTaper} />
      </instancedMesh>
      <instancedMesh ref={caps} args={[undefined, undefined, STROKES * 2]} frustumCulled={false}><sphereGeometry args={[1, 24, 18]} /><Glossy /></instancedMesh>
    </group>
  );
}

export default function DomainScene({ still, inView, slug, spin, plane = false }: SceneProps & { slug: string; spin: RefObject<Spin>; /** Let a paper plane circle the object. */ plane?: boolean }) {
  return (
    <SceneCanvas still={still} inView={inView} camera={{ position: [0, 0, 9.2], fov: 30 }}>
      <Studio />
      <directionalLight position={[4, 6, 6]} intensity={1.5} />
      <pointLight position={[-4, -2, 3]} intensity={12} color="#7c5cff" />
      <Morph slug={slug} spin={spin} still={still} />
      {plane && <PaperPlane still={still} />}
      <SoftShadow y={-1.98} width={4.2} depth={1.5} opacity={0.34} />
    </SceneCanvas>
  );
}
