"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { MockDashboard } from "../MockDashboard";

/** The dashboard preview filling up as it scrolls into view. It always ends in its normal state. */
export function LiveDashboard() {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(1);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    let shown = -1;
    const step = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const vh = window.innerHeight;
      const { top } = el.getBoundingClientRect();
      const goal = Math.max(0, Math.min(1, (vh * 0.78 - top) / (vh * 0.48)));
      if (shown < 0) shown = goal;
      shown += (goal - shown) * 0.12;
      if (Math.abs(goal - shown) < 0.004) shown = goal;
      // Hundredths are enough for the eye and save re-renders.
      setProgress(Math.round(shown * 100) / 100);
      if (shown !== goal) raf = requestAnimationFrame(step);
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(step); };
    wake();
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
    };
  }, [reduced]);

  return <div ref={ref}><MockDashboard progress={reduced ? 1 : progress} /></div>;
}
