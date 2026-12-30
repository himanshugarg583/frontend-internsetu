"use client";

import { useMemo, type Ref } from "react";
import * as THREE from "three";

/** A blurred shadow on an imaginary floor; much cheaper than real shadow maps. */
export function SoftShadow({ y, width, depth = width * 0.4, opacity = 0.3, ref }: { y: number; width: number; depth?: number; opacity?: number; ref?: Ref<THREE.Mesh> }) {
  const texture = useMemo(() => {
    const canvas = Object.assign(document.createElement("canvas"), { width: 128, height: 128 });
    const g = canvas.getContext("2d");
    if (g) {
      const fade = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      fade.addColorStop(0, "rgba(30,27,75,1)");
      fade.addColorStop(0.45, "rgba(30,27,75,0.45)");
      fade.addColorStop(1, "rgba(30,27,75,0)");
      g.fillStyle = fade;
      g.fillRect(0, 0, 128, 128);
    }
    return new THREE.CanvasTexture(canvas);
  }, []);
  return (
    <mesh ref={ref} position={[0, y, 0]} rotation={[-Math.PI / 2 + 0.35, 0, 0]} renderOrder={-1}>
      <planeGeometry args={[width, depth]} />
      <meshBasicMaterial map={texture} transparent opacity={opacity} depthWrite={false} />
    </mesh>
  );
}
