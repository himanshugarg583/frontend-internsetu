"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { BrandMark3D, Glossy, Studio } from "./brand-mark-3d";
import { CERTIFICATE_SIZE, drawCertificate } from "./certificate-art";
import { look } from "./look";
import { SoftShadow } from "./soft-shadow";
import { SceneCanvas, type SceneProps } from "./scene-canvas";
import { stepSpin, type Spin } from "./spin";

const WIDTH = 4.4;
const HEIGHT = (WIDTH * CERTIFICATE_SIZE.height) / CERTIFICATE_SIZE.width;

function createTexture() {
  const canvas = Object.assign(document.createElement("canvas"), CERTIFICATE_SIZE);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}
/** A band of foil light that slides over the paper as the certificate turns. */
function createSheen() {
  const canvas = Object.assign(document.createElement("canvas"), { width: 512, height: 362 });
  const g = canvas.getContext("2d");
  if (g) {
    const band = g.createLinearGradient(110, 60, 400, 300);
    band.addColorStop(0.15, "rgba(190,170,255,0)");
    band.addColorStop(0.38, "rgba(190,170,255,0.4)");
    band.addColorStop(0.5, "rgba(255,255,255,0.75)");
    band.addColorStop(0.62, "rgba(140,225,255,0.4)");
    band.addColorStop(0.85, "rgba(140,225,255,0)");
    g.fillStyle = band;
    g.fillRect(0, 0, 512, 362);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
const redraw = (texture: THREE.CanvasTexture, name: string) =>
  drawCertificate(texture.image as HTMLCanvasElement, name).then(() => { texture.needsUpdate = true; });

function Certificate({ name, spin, still }: { name: string; spin: RefObject<Spin>; still: boolean }) {
  const root = useRef<THREE.Group>(null);
  const shadow = useRef<THREE.Mesh>(null);
  const sheen = useRef<THREE.MeshBasicMaterial>(null);
  const time = useRef(0);
  const { invalidate, viewport } = useThree();
  const texture = useMemo(() => createTexture(), []);
  const foil = useMemo(() => createSheen(), []);
  const plate = useMemo(() => new RoundedBoxGeometry(WIDTH + 0.12, HEIGHT + 0.12, 0.12, 4, 0.05), []);

  useEffect(() => {
    void redraw(texture, name).then(() => invalidate());
  }, [texture, name, invalidate]);

  // Once the visitor stops typing, the certificate takes a bow.
  useEffect(() => {
    if (!name || still) return;
    const s = spin.current;
    const t = setTimeout(() => { s.speed = 11.5; }, 1100);
    return () => clearTimeout(t);
  }, [name, still, spin]);

  useFrame((_, delta) => {
    const g = root.current;
    if (!g || still) return;
    const d = Math.min(delta, 0.05);
    time.current += d;
    const s = spin.current;
    stepSpin(s, d);
    g.rotation.y = Math.sin(time.current * 0.6) * 0.2 + look.x * 0.16 + s.yaw;
    g.rotation.x = -0.04 + look.y * 0.1 + s.pitch;
    g.position.y = Math.sin(time.current * 0.9) * 0.05;
    // Step back while side-on, so the near edge is not cut off by the canvas.
    shadow.current?.scale.setX(0.25 + 0.75 * Math.abs(Math.cos(g.rotation.y)));
    g.position.z = -2 * Math.sin(g.rotation.y) ** 2;
    // Off the paper when seen from the side, across it when seen from the front.
    sheen.current?.map?.offset.set(-Math.sin(g.rotation.y) * 2.2 - 0.45, 0);
  });

  return (
    <group scale={Math.min(1.3, viewport.width / (WIDTH + 0.55))}>
      <group ref={root} rotation={[-0.04, still ? -0.2 : 0, 0]}>
        <mesh geometry={plate}><Glossy color="#3b2bb0" /></mesh>
        <mesh position={[0, 0, 0.062]}>
          <planeGeometry args={[WIDTH, HEIGHT]} />
          {/* Unlit, so the text stays readable from every angle. */}
          <meshBasicMaterial map={texture} />
        </mesh>
        {!still && (
          <mesh position={[0, 0, 0.066]}>
            <planeGeometry args={[WIDTH, HEIGHT]} />
            <meshBasicMaterial ref={sheen} map={foil} transparent depthWrite={false} />
          </mesh>
        )}
        <group position={[WIDTH / 2 - 0.55, -HEIGHT / 2 + 0.5, 0.12]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.42, 0.45, 0.14, 48]} /><Glossy color="#ffffff" /></mesh>
          <mesh position={[0, 0, 0.07]}><torusGeometry args={[0.41, 0.045, 16, 56]} /><Glossy color="#2f6df2" /></mesh>
          <group position={[0.01, 0, 0.09]} scale={0.155}><BrandMark3D /></group>
        </group>
        <group position={[0, 0, -0.07]} rotation={[0, Math.PI, 0]} scale={[0.62, 0.62, 0.2]}><BrandMark3D /></group>
      </group>
      <SoftShadow ref={shadow} y={-HEIGHT / 2 - 0.22} width={WIDTH + 0.4} depth={0.8} opacity={0.32} />
    </group>
  );
}

export default function CertificateScene({ still, inView, name, spin }: SceneProps & { name: string; spin: RefObject<Spin> }) {
  return (
    <SceneCanvas still={still} inView={inView} camera={{ position: [0, 0, 9], fov: 30 }}>
      <Studio />
      <directionalLight position={[3, 5, 7]} intensity={1.1} />
      <Certificate name={name} spin={spin} still={still} />
    </SceneCanvas>
  );
}
