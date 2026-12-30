"use client";

import { useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { BrandMark3D, DOT_POSITION, DOT_RADIUS, Glossy, Studio, brandColor } from "./brand-mark-3d";
import { companion } from "./companion-state";
import { look } from "./look";
import { SceneCanvas, type SceneProps } from "./scene-canvas";
import { stepObjects } from "./step-objects";

const COUNT = 6;
const GAP = 1.62;
const MARK_SCALE = 0.5;
const BALL = 0.27;
const UNLIT = new THREE.Color("#8e9fcd");
const stepX = (i: number) => (i - (COUNT - 1) / 2) * GAP;
const stepHeight = (i: number) => 0.55 + i * 0.4;
const markPosition = new THREE.Vector3(stepX(COUNT - 1), stepHeight(COUNT - 1) + 1.52 * MARK_SCALE, 0);
/** The ball rests on each step in turn and finally becomes the dot of the logo. */
const stops = [
  ...Array.from({ length: COUNT }, (_, i) => new THREE.Vector3(stepX(i), stepHeight(i) + BALL, i === COUNT - 1 ? 0.75 : 0.62)),
  DOT_POSITION.clone().multiplyScalar(MARK_SCALE).add(markPosition),
];

/** Splits overall progress into a hop index and how far that hop has gone (it waits a little on each step). */
function hopAt(progress: number) {
  const u = THREE.MathUtils.clamp(progress, 0, 1) * COUNT;
  const hop = Math.min(COUNT - 1, Math.floor(u));
  return { hop, t: THREE.MathUtils.smoothstep(u - hop, 0.35, 0.95) };
}

function numberTexture(n: number) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  g.font = "800 96px Inter, system-ui, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = "#fff";
  g.fillText(String(n), 64, 70);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function Stairs({ progress, still }: { progress: RefObject<number>; still: boolean }) {
  const root = useRef<THREE.Group>(null);
  const ball = useRef<THREE.Mesh>(null);
  const steps = useRef<THREE.Group>(null);
  const objects = useRef<THREE.Group>(null);
  const point = useRef(new THREE.Vector3());
  const smooth = useRef(still ? 1 : 0);
  const items = useMemo(() => Array.from({ length: COUNT }, (_, i) => ({
    geometry: new RoundedBoxGeometry(1.42, stepHeight(i), 1.9, 5, 0.13),
    color: brandColor(i / (COUNT - 1)),
    label: numberTexture(i + 1),
  })), []);

  useFrame(({ camera, size, gl }, delta) => {
    const d = Math.min(delta, 0.05);
    if (!still) smooth.current = THREE.MathUtils.damp(smooth.current, progress.current, 7, d);
    const p = smooth.current;
    const { hop, t } = hopAt(p);

    // Fit the whole staircase whatever the canvas shape is.
    const half = Math.tan(THREE.MathUtils.degToRad(13));
    const distance = Math.max(2.72 / half, 5.5 / half / (size.width / size.height));
    camera.position.set(0, 2.1 + distance * 0.2, distance);
    camera.lookAt(0, 1.8, 0);

    if (root.current) root.current.rotation.y = THREE.MathUtils.lerp(-0.42, 0.1, p) + (still ? 0 : look.x * 0.07);
    if (ball.current) {
      const last = hop === COUNT - 1;
      ball.current.position.lerpVectors(stops[hop], stops[hop + 1], t);
      ball.current.position.y += Math.sin(t * Math.PI) * 0.7;
      ball.current.scale.setScalar(last ? THREE.MathUtils.lerp(1, (DOT_RADIUS * MARK_SCALE) / BALL, t) : 1);
    }
    const reached = hop + (t > 0.85 ? 1 : 0);
    // Each object pops up when the ball lands on its step.
    const here = !companion.active || companion.stairsDocked;
    objects.current?.children.forEach((o, i) => {
      if (still) return;
      const v = o.userData as { size?: number; speed?: number };
      const speed = (v.speed ?? 0) + (((here && i <= reached ? 1 : 0) - (v.size ?? 0)) * 130 - (v.speed ?? 0) * 13) * d;
      v.speed = speed;
      v.size = (v.size ?? 0) + speed * d;
      o.scale.setScalar(Math.max(0.0001, v.size));
      o.visible = v.size > 0.01;
      if (i < COUNT - 1) o.rotation.y = (1 - v.size) * 2.4;
    });
    if (ball.current && root.current) {
      ball.current.visible = here;
      camera.updateMatrixWorld();
      root.current.updateWorldMatrix(true, false);
      const at = root.current.localToWorld(point.current.copy(ball.current.position));
      const r = (BALL * ball.current.scale.x) / (2 * half * camera.position.distanceTo(at));
      at.project(camera);
      companion.stairs = { el: gl.domElement, x: (at.x + 1) / 2, y: (1 - at.y) / 2, r };
    }
    steps.current?.children.forEach((s, i) => {
      const mat = (s.children[0] as THREE.Mesh).material as THREE.MeshPhysicalMaterial;
      if (still) mat.color.copy(items[i].color);
      else mat.color.lerp(i <= reached ? items[i].color : UNLIT, 1 - Math.exp(-6 * d));
      // The step gives slightly under the ball.
      const pressed = i === reached && t < 0.3 && hop === i ? 0.97 : 1;
      s.scale.y = THREE.MathUtils.damp(s.scale.y, pressed, 9, d);
    });
  });

  return (
    <group ref={root} rotation={[0, still ? 0.1 : -0.42, 0]}>
      <group ref={steps}>
        {items.map((it, i) => (
          <group key={i} position={[stepX(i), 0, 0]}>
            <mesh geometry={it.geometry} position={[0, stepHeight(i) / 2, 0]} castShadow receiveShadow><Glossy color={UNLIT} /></mesh>
            <mesh position={[0, stepHeight(i) - 0.29, 0.955]}>
              <planeGeometry args={[0.42, 0.42]} />
              <meshBasicMaterial map={it.label} transparent toneMapped={false} />
            </mesh>
          </group>
        ))}
      </group>
      <group ref={objects}>
        {stepObjects.map((Item, i) => <group key={i} position={[stepX(i), stepHeight(i), i === COUNT - 1 ? -0.4 : -0.3]}><Item /></group>)}
      </group>
      <group position={markPosition} scale={MARK_SCALE}><BrandMark3D dot={false} /></group>
      <mesh ref={ball} position={stops[0]} castShadow><sphereGeometry args={[BALL, 40, 28]} /><Glossy color="#6a3df0" /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40, 20]} /><shadowMaterial opacity={0.13} color="#1e1b4b" /></mesh>
    </group>
  );
}

export default function StairsScene({ still, inView, progress }: SceneProps & { progress: RefObject<number> }) {
  return (
    <SceneCanvas still={still} inView={inView} shadows camera={{ position: [0, 4, 16], fov: 26 }}>
      <Studio />
      <directionalLight position={[-4, 9, 7]} intensity={1.15} castShadow shadow-mapSize={[1024, 1024]} shadow-radius={6}>
        <orthographicCamera attach="shadow-camera" args={[-8, 8, 7, -4, 0.1, 30]} />
      </directionalLight>
      <Stairs progress={progress} still={still} />
    </SceneCanvas>
  );
}
