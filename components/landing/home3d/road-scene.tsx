"use client";

import { useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { BrandMark3D, DOT_POSITION, DOT_RADIUS, Glossy, Studio, brandColor } from "./brand-mark-3d";
import { look } from "./look";
import { STATIONS, rideAt } from "./road-timing";
import { SceneCanvas, type SceneProps } from "./scene-canvas";
import { Certificate, Chart, IdCard, Laptop, Layers, Letter } from "./step-objects";

const SEGMENTS = STATIONS + 2;
const END = (STATIONS + 1.2) / SEGMENTS;
const SLEEPERS = 96;
const BALL = 0.3;
const MARK = 1.15;
const points = Array.from({ length: SEGMENTS + 1 }, (_, k) => new THREE.Vector3(Math.sin(k * 1.25) * 1.9, Math.sin(k * 0.9) * 0.55, -k * 6));
const road = new THREE.CatmullRomCurve3(points);
const stationT = (i: number) => (i + 1) / SEGMENTS;
const stops = [0.35 / SEGMENTS, ...Array.from({ length: STATIONS }, (_, i) => stationT(i)), END];
/** Same order as the steps in the text: discover, enroll, tasks, submit, progress, documents. */
const objects = [Layers, IdCard, Laptop, Letter, Chart, Certificate];
const sideOf = (i: number) => (i % 2 ? -1 : 1);
const stationPosition = (i: number) => road.getPoint(stationT(i)).add(new THREE.Vector3(sideOf(i) * 1.95, -0.1, -0.7));
const markPosition = road.getPoint(END).add(new THREE.Vector3(0, 1.75, -2.6));
const dotPosition = DOT_POSITION.clone().multiplyScalar(MARK).add(markPosition);
const UNLIT = new THREE.Color("#39407e");

function rail(offset: number) {
  const line = Array.from({ length: 90 }, (_, i) => road.getPoint((i / 89) * END));
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line.map((p) => p.clone().add(new THREE.Vector3(offset, -0.04, 0)))), 260, 0.05, 8);
}

function World({ progress, still }: { progress: RefObject<number>; still: boolean }) {
  const ball = useRef<THREE.Group>(null);
  const sleepers = useRef<THREE.InstancedMesh>(null);
  const stations = useRef<THREE.Group>(null);
  const mark = useRef<THREE.Group>(null);
  const smooth = useRef(still ? 0.4 : 0);
  const rails = useMemo(() => [rail(-0.5), rail(0.5)], []);
  const eye = useRef(new THREE.Vector3(0, 3, 6));
  const aim = useRef(new THREE.Vector3());
  const tools = useRef({ at: new THREE.Vector3(), eye: new THREE.Vector3(), aim: new THREE.Vector3(), color: new THREE.Color(), ready: false });

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const lying = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2);
    for (let i = 0; i < SLEEPERS; i++) {
      const t = (i / (SLEEPERS - 1)) * END;
      const ahead = road.getTangent(t);
      const turn = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(-ahead.x, -ahead.z) * 0.8).multiply(lying);
      sleepers.current?.setMatrixAt(i, m.compose(road.getPoint(t), turn, new THREE.Vector3(1, 1, 1)));
      sleepers.current?.setColorAt(i, UNLIT);
    }
    if (sleepers.current) sleepers.current.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame(({ camera, size, clock }, delta) => {
    const d = Math.min(delta, 0.05);
    if (!still) smooth.current = THREE.MathUtils.damp(smooth.current, progress.current, 6, d);
    const { stage, ride } = rideAt(smooth.current);
    const finale = stage === STATIONS ? ride : 0;
    const roll = Math.min(1, finale * 1.6);
    const t = THREE.MathUtils.lerp(stops[stage], stops[stage + 1], stage === STATIONS ? roll : ride);
    const k = tools.current;

    road.getPoint(t, k.at);
    const jump = THREE.MathUtils.smoothstep(finale, 0.6, 1);
    if (ball.current) {
      ball.current.position.copy(k.at).setY(k.at.y + BALL + 0.1);
      ball.current.position.lerp(dotPosition, jump);
      ball.current.position.y += Math.sin(jump * Math.PI) * 1.1;
      ball.current.scale.setScalar(THREE.MathUtils.lerp(1, (DOT_RADIUS * MARK) / BALL, jump));
    }

    // The logo rises only for the finale, so it never stands behind the certificate.
    if (mark.current) {
      const grown = still ? 0 : THREE.MathUtils.smoothstep(finale, 0.1, 0.6);
      mark.current.visible = grown > 0.01;
      mark.current.scale.setScalar(MARK * Math.max(0.01, grown));
    }

    // Travelling, the camera looks down the road; at a station it turns a little towards the object.
    const station = Math.min(STATIONS - 1, stage);
    const side = sideOf(station) * (stage === STATIONS ? 0 : ride);
    const wide = size.width / size.height > 1;
    const back = wide ? 6.4 : 11;
    k.eye.set(k.at.x * 0.7 + side * 0.5 + look.x * 0.5, k.at.y + 2.3 - look.y * 0.3, k.at.z + back);
    k.aim.set(k.at.x + side * (wide ? 1.1 : 1.7), k.at.y + 0.55, k.at.z - 0.8);
    k.eye.lerp(new THREE.Vector3(markPosition.x + look.x * 0.6, markPosition.y + 0.3, markPosition.z + (wide ? 8.2 : 14)), jump);
    k.aim.lerp(markPosition, jump);
    const follow = still || !k.ready ? 1 : 1 - Math.exp(-5 * d);
    k.ready = true;
    eye.current.lerp(k.eye, follow);
    aim.current.lerp(k.aim, follow);
    camera.position.copy(eye.current);
    camera.lookAt(aim.current);
    // Keep the action clear of the text: right of it on wide screens, above it on phones.
    const c = camera as THREE.PerspectiveCamera;
    c.setViewOffset(size.width, size.height, wide ? -size.width * 0.13 : 0, wide ? 0 : size.height * 0.03, size.width, size.height);

    for (let i = 0; i < SLEEPERS; i++) {
      const s = i / (SLEEPERS - 1);
      sleepers.current?.setColorAt(i, s * END <= t + 0.004 ? k.color.copy(brandColor(s)) : UNLIT);
    }
    if (sleepers.current?.instanceColor) sleepers.current.instanceColor.needsUpdate = true;
    stations.current?.children.forEach((g, i) => {
      const item = g.children[1];
      // A station that has been passed sinks away before the camera reaches it.
      const passed = still ? 0 : THREE.MathUtils.smoothstep(g.position.z - k.at.z, 1.2, 4);
      g.children[0].position.y = -passed * 7;
      g.visible = passed < 0.98;
      const near = still || t > stationT(i) - 0.55 / SEGMENTS;
      const v = item.userData as { size?: number; speed?: number };
      v.speed = (v.speed ?? 0) + ((near ? 1 : 0.35) - (v.size ?? 0.35)) * 110 * d - (v.speed ?? 0) * 11 * d;
      v.size = (v.size ?? 0.35) + v.speed * d;
      item.scale.setScalar((i === STATIONS - 1 ? 1.1 : 1.45) * v.size);
      item.rotation.y = -sideOf(i) * 0.25 + (1 - v.size) * 2.5 + (still ? 0 : Math.sin(clock.elapsedTime * 0.8 + i) * 0.16);
      item.position.y = 0.2 - passed * 7 + (still ? 0 : Math.sin(clock.elapsedTime * 1.2 + i * 2) * 0.05 + 0.05);
    });
  });

  return (
    <>
      <instancedMesh ref={sleepers} args={[undefined, undefined, SLEEPERS]} frustumCulled={false}><capsuleGeometry args={[0.1, 1.15, 6, 14]} /><Glossy /></instancedMesh>
      {rails.map((g, i) => <mesh key={i} geometry={g}><Glossy color="#8b9cff" /></mesh>)}
      <group ref={stations}>
        {objects.map((Item, i) => (
          <group key={i} position={stationPosition(i)}>
            <group>
              <mesh position={[0, 0, 0]}><cylinderGeometry args={[1.05, 1.15, 0.24, 56]} /><Glossy color={brandColor(i / (STATIONS - 1))} /></mesh>
              <mesh position={[0, 0.13, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.86, 0.94, 56]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.75} /></mesh>
            </group>
            <group scale={0.5}>
              <Item />
              {i === STATIONS - 1 && <group position={[0, 0.79, 0.06]} scale={0.42}><BrandMark3D /></group>}
            </group>
          </group>
        ))}
      </group>
      <group ref={mark} position={markPosition} visible={false}><BrandMark3D dot={false} /></group>
      <group ref={ball}>
        <mesh><sphereGeometry args={[BALL, 40, 28]} /><Glossy color="#7a5cff" /></mesh>
        <pointLight position={[0, 1.2, 0.6]} intensity={7} distance={6} color="#a5b4ff" />
      </group>
    </>
  );
}

export default function RoadScene({ still, inView, progress }: SceneProps & { progress: RefObject<number> }) {
  return (
    <SceneCanvas still={still} inView={inView} camera={{ position: [0, 3, 6], fov: 42, near: 0.1, far: 80 }}>
      <fog attach="fog" args={["#17164a", 11, 30]} />
      <Studio />
      <directionalLight position={[4, 8, 6]} intensity={1.1} />
      <World progress={progress} still={still} />
    </SceneCanvas>
  );
}
