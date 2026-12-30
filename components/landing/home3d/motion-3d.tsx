"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionStyle } from "motion/react";

/** Swings its content from a 3D pose to flat as it scrolls into view. With reduced motion, CSS keeps it flat. */
export function Unfold({ children, rotateX = 0, rotateY = 0, y = 0, z = 0, origin = "50% 100%", className = "" }: {
  children: ReactNode; rotateX?: number; rotateY?: number; y?: number; z?: number; origin?: string; className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.55"] });
  const p = useSpring(scrollYProgress, { stiffness: 110, damping: 24 });
  const away = useTransform(p, (v) => 1 - v);
  // A tall block (a long list on a phone) may only tip a little, or its far end would swing past the viewer.
  const limit = useMotionValue(90);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => limit.set((Math.asin(Math.min(1, 560 / Math.max(1, el.offsetHeight))) * 180) / Math.PI));
    ro.observe(el);
    return () => ro.disconnect();
  }, [limit]);
  const rx = useTransform(() => away.get() * Math.max(-limit.get(), Math.min(limit.get(), rotateX)));
  const ry = useTransform(away, (v) => v * rotateY);
  const ty = useTransform(away, (v) => v * y);
  const tz = useTransform(away, (v) => v * z);
  // --away lets CSS move inner layers with the same progress (see .layers3d).
  const style = { rotateX: rx, rotateY: ry, y: ty, z: tz, transformOrigin: origin, "--away": away } as MotionStyle;
  return (
    <div ref={ref} className={`perspective-[1300px] ${className}`}>
      <motion.div className="unfold3d h-full transform-3d" style={style}>
        {children}
      </motion.div>
    </div>
  );
}

/** Card that leans towards the mouse, with its inner parts lifted off the surface. */
export function Tilt({ children, max = 11 }: { children: ReactNode; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const onMove = (e: PointerEvent) => {
    const el = ref.current;
    if (!el || reduced || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--ry", `${(x - 0.5) * 2 * max}deg`);
    el.style.setProperty("--rx", `${(0.5 - y) * 2 * max}deg`);
    // Raise the card by its own lean, so no part of it sinks behind the outer box and becomes unclickable.
    el.style.setProperty("--lift", `${Math.ceil(((r.width + r.height) / 2) * Math.sin((max * Math.PI) / 180))}px`);
    el.style.setProperty("--gx", `${x * 100}%`);
    el.style.setProperty("--gy", `${y * 100}%`);
  };
  const onLeave = () => ["--rx", "--ry", "--lift"].forEach((v) => ref.current?.style.removeProperty(v));
  // The listener sits on the still outer box, so the lean cannot move the card away from the pointer.
  return (
    <div className="h-full" onPointerMove={onMove} onPointerLeave={onLeave}>
      <div ref={ref} className="tilt3d">{children}</div>
    </div>
  );
}
