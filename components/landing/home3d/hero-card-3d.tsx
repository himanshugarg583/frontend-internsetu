"use client";

import { useEffect, type ReactNode } from "react";
import { motion, useReducedMotion, useSpring } from "motion/react";
import { look } from "./look";

/** The dashboard preview as a floating slab that turns with the pointer, or with the phone. */
export function HeroCard3D({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const rotateY = useSpring(-15, { stiffness: 60, damping: 16 });
  const rotateX = useSpring(9, { stiffness: 60, damping: 16 });
  useEffect(() => {
    if (reduced) return;
    const follow = () => {
      rotateY.set(-15 + look.x * 11);
      rotateX.set(9 - look.y * 8);
    };
    const onMove = (e: PointerEvent) => { if (e.pointerType === "mouse") follow(); };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("deviceorientation", follow, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("deviceorientation", follow);
    };
  }, [reduced, rotateX, rotateY]);
  return (
    <div className="relative -mt-24 perspective-[1200px] sm:-mt-28 sm:px-8">
      <motion.div className="relative transform-3d" style={{ rotateX, rotateY }}>{children}</motion.div>
    </div>
  );
}
