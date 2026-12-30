"use client";

import type { ReactNode } from "react";
import { Canvas, type CameraProps } from "@react-three/fiber";

export interface SceneProps {
  /** Reduced motion: draw the finished scene once. */
  still: boolean;
  /** Rendering pauses while the scene is off screen. */
  inView: boolean;
}

export function SceneCanvas({ children, camera, still, inView, shadows = false }: SceneProps & { children: ReactNode; camera: CameraProps; shadows?: boolean }) {
  // offsetSize: measure the layout box, because the on-screen box is distorted while a parent is tilted.
  return (
    <Canvas flat resize={{ offsetSize: true, scroll: false }} aria-hidden camera={camera} shadows={shadows ? "percentage" : false} dpr={[1, 1.75]} frameloop={still ? "demand" : inView ? "always" : "never"} gl={{ antialias: true, alpha: true }} style={{ pointerEvents: "none" }}>
      {children}
    </Canvas>
  );
}
