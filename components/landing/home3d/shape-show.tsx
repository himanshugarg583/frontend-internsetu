"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { Scene } from "./scene";

/** One 3D object that keeps turning into the next shape. Drag to spin it, click to skip ahead. */
export function ShapeShow({ shapes, plane, className = "" }: { shapes: string[]; plane?: boolean; className?: string }) {
  const [step, setStep] = useState(0);
  const down = useRef({ x: 0, y: 0 });
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced || shapes.length < 2) return;
    const t = setTimeout(() => setStep((s) => s + 1), 3400);
    return () => clearTimeout(t);
  }, [step, reduced, shapes.length]);
  return (
    <div
      aria-hidden
      className={`relative ${className}`}
      onPointerDown={(e) => { down.current = { x: e.clientX, y: e.clientY }; }}
      onClick={(e) => { if (!reduced && Math.hypot(e.clientX - down.current.x, e.clientY - down.current.y) < 6) setStep((s) => s + 1); }}
    >
      <Scene name="domain" slug={shapes[step % shapes.length]} plane={plane} className="absolute inset-0" />
    </div>
  );
}
