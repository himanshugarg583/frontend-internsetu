"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";

/**
 * Wraps a StepTimeline: a ball runs along its line and the coloured part of the line grows with it.
 * With a mouse over it, the ball follows the cursor; a tap sends it to that step; otherwise it follows the scroll.
 * Next to a vertical line the ball rolls behind the numbers; along a horizontal one it hops over them.
 */
export function RollingLine({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const ball = useRef<HTMLSpanElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = root.current;
    const dot = ball.current;
    const line = fill.current;
    if (!el || !dot || !line || reduced) return;
    const steps = [...el.querySelectorAll<HTMLElement>("ol > li")];
    const numbers = steps.map((li) => li.querySelector<HTMLElement>("span.rounded-full")!);
    let raf = 0;
    let shown = -1;
    /** Furthest point reached: cards that have swung in stay readable when the ball goes back. */
    let seen = -1;
    let hand: { x: number; y: number; mouse: boolean } | null = null;
    el.dataset.live = "";

    const frame = () => {
      const box = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const at = numbers.map((n) => {
        const r = n.getBoundingClientRect();
        return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top, r: r.width / 2 };
      });
      const last = at.length - 1;
      const across = Math.abs(at[last].x - at[0].x) > 40;
      /** Position along the line as a step number, 2.5 being halfway from the third step to the fourth. */
      const along = (v: number, axis: "x" | "y") => {
        let i = 0;
        while (i < last - 1 && v > at[i + 1][axis]) i++;
        return i + (v - at[i][axis]) / (at[i + 1][axis] - at[i][axis]);
      };
      const scrolled = Math.max(-1, Math.min(last, across ? ((vh * 0.82 - box.top) / (vh * 0.45)) * last : along(vh * 0.6 - box.top, "y")));
      const goal = hand ? Math.max(0, Math.min(last, across ? along(hand.x - box.left, "x") : along(hand.y - box.top, "y"))) : scrolled;
      if (shown < -0.99) shown = goal;
      shown += (goal - shown) * (hand ? 0.22 : 0.16);
      if (Math.abs(goal - shown) < 0.002) shown = goal;
      seen = Math.max(seen, shown, scrolled);

      const p = Math.max(0, shown);
      const i = Math.min(last - 1, Math.floor(p));
      const t = p - i;
      const x = at[i].x + (at[i + 1].x - at[i].x) * t;
      const y = at[i].y + (at[i + 1].y - at[i].y) * t;
      const up = across ? at[0].r + 13 + Math.abs(Math.sin(t * Math.PI)) * 34 : 0;
      dot.style.transform = `translate3d(${x - 20}px, ${y - up - 20}px, 0) scale(${across ? 0.55 : 0.66})`;
      dot.style.opacity = "1";
      line.style.left = `${at[0].x - (across ? 0 : 2.5)}px`;
      line.style.top = `${at[0].y - (across ? 2.5 : 0)}px`;
      line.style.width = across ? `${x - at[0].x}px` : "5px";
      line.style.height = across ? "5px" : `${y - at[0].y}px`;
      steps.forEach((li, n) => {
        li.style.setProperty("--in", Math.max(0, Math.min(1, seen - n + 1.5)).toFixed(3));
        li.toggleAttribute("data-reached", shown >= n - 0.12);
        li.toggleAttribute("data-near", !!hand && Math.round(p) === n);
      });
      raf = shown === goal ? 0 : requestAnimationFrame(frame);
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const onScroll = () => {
      if (hand && !hand.mouse) hand = null;
      wake();
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      hand = { x: e.clientX, y: e.clientY, mouse: true };
      wake();
    };
    const onTap = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      hand = { x: e.clientX, y: e.clientY, mouse: false };
      wake();
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      hand = null;
      wake();
    };
    wake();
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onTap);
    el.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", wake);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onTap);
      el.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", wake);
      delete el.dataset.live;
      dot.style.opacity = "0";
      steps.forEach((li) => { li.style.removeProperty("--in"); li.removeAttribute("data-reached"); li.removeAttribute("data-near"); });
    };
  }, [reduced]);

  return (
    <div ref={root} className="rolling3d relative">
      <span ref={fill} aria-hidden className="line3d" />
      <span ref={ball} aria-hidden className="ball3d" style={{ opacity: 0 }} />
      {children}
    </div>
  );
}
