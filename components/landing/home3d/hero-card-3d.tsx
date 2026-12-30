"use client";

import { useEffect, type ReactNode } from "react";
import { motion, useReducedMotion, useSpring } from "motion/react";

/** The dashboard preview as a floating slab that turns with the pointer. */
export function HeroCard3D({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const rotateY = useSpring(-15, { stiffness: 60, damping: 16 });
  const rotateX = useSpring(9, { stiffness: 60, damping: 16 });
  useEffect(() => {
    if (reduced) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      rotateY.set(-15 + (e.clientX / window.innerWidth - 0.5) * 22);
      rotateX.set(9 - (e.clientY / window.innerHeight - 0.5) * 16);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduced, rotateX, rotateY]);
  return (
    <div className="relative -mt-24 perspective-[1200px] sm:-mt-28 sm:px-8">
      <motion.div className="relative transform-3d" style={{ rotateX, rotateY }}>{children}</motion.div>
    </div>
  );
}
