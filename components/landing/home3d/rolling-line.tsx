"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";

/**
 * Wraps a StepTimeline: a ball follows its line as the page scrolls and each step swings in as it is reached.
 * Next to a vertical line the ball rolls behind the numbers; along a horizontal one it hops over them.
 */
export function RollingLine({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const ball = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = root.current;
    const dot = ball.current;
    if (!el || !dot || reduced) return;
    const steps = [...el.querySelectorAll<HTMLElement>("ol > li")];
    const numbers = steps.map((li) => li.querySelector<HTMLElement>("span.rounded-full")!);
    let raf = 0;
    let shown = -1;
    const frame = () => {
      const box = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const at = numbers.map((n) => {
        const r = n.getBoundingClientRect();
        return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top, r: r.width / 2 };
      });
      const last = at.length - 1;
      const across = Math.abs(at[last].x - at[0].x) > 40;
      let goal: number;
      if (across) goal = ((vh * 0.82 - box.top) / (vh * 0.45)) * last;
      else {
        const line = vh * 0.6 - box.top;
        let i = 0;
        while (i < last - 1 && line > at[i + 1].y) i++;
        goal = i + (line - at[i].y) / (at[i + 1].y - at[i].y);
      }
      // Below 0 the ball has not arrived yet; the cards still need to know how far away it is.
      goal = Math.max(-1, Math.min(last, goal));
      if (shown < -0.99) shown = goal;
      shown += (goal - shown) * 0.16;
      if (Math.abs(goal - shown) < 0.002) shown = goal;
      const p = Math.max(0, shown);
      const i = Math.min(last - 1, Math.floor(p));
      const t = p - i;
      const x = at[i].x + (at[i + 1].x - at[i].x) * t;
      let y = at[i].y + (at[i + 1].y - at[i].y) * t;
      if (across) y -= at[0].r + 13 + Math.abs(Math.sin(t * Math.PI)) * 34;
      dot.style.transform = `translate3d(${x - 20}px, ${y - 20}px, 0) scale(${across ? 0.5 : 0.62})`;
      dot.style.opacity = "1";
      steps.forEach((li, n) => {
        li.style.setProperty("--in", Math.max(0, Math.min(1, shown - n + 1.5)).toFixed(3));
        li.toggleAttribute("data-reached", shown >= n - 0.15);
      });
      raf = shown === goal ? 0 : requestAnimationFrame(frame);
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
    wake();
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
      dot.style.opacity = "0";
      steps.forEach((li) => { li.style.removeProperty("--in"); li.removeAttribute("data-reached"); });
    };
  }, [reduced]);

  return (
    <div ref={root} className="rolling3d relative">
      <span ref={ball} aria-hidden className="ball3d" style={{ opacity: 0 }} />
      {children}
    </div>
  );
}
