"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { companion } from "./companion-state";
import { Scene } from "./scene";

interface JourneyStep { title: string; text: string; icon: ReactNode }

/** Same timing as the ball in stairs-scene.tsx: it waits on a step, then hops to the next. */
function stepAt(progress: number, count: number) {
  const u = progress * count;
  const hop = Math.min(count - 1, Math.floor(u));
  return Math.min(count - 1, hop + (u - hop > 0.68 ? 1 : 0));
}

/** The journey as a staircase: scrolling moves the ball up, step by step, until it completes the logo. */
export function Journey3D({ heading, steps, action }: { heading: ReactNode; steps: JourneyStep[]; action: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const update = () => {
      const el = ref.current;
      if (!el) return;
      const { top, height } = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // Tall section = pinned layout: progress runs while it is stuck. Otherwise it runs as the section passes by.
      const pinned = height > vh * 2 && getComputedStyle(el.firstElementChild!).position === "sticky";
      const start = window.scrollY + top - (pinned ? 0 : vh * 0.5);
      const length = pinned ? (height - vh) * 0.94 : height * 0.8;
      companion.climb = { start, end: start + length };
      const raw = (window.scrollY - start) / length;
      progress.current = Math.min(1, Math.max(0, raw));
      setActive(stepAt(progress.current, steps.length));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [steps.length]);

  return (
    <section ref={ref} data-seam="stairs" className="journey3d bg-gradient-to-b from-slate-50 via-indigo-50/60 to-slate-50">
      <div className="journey3d-stage mx-auto flex max-w-7xl flex-col px-4 py-20 sm:px-6 lg:px-8">
        {heading}
        <Scene name="stairs" progress={progress} className="journey3d-canvas -mx-4 h-72 sm:mx-0 sm:h-96" />
        <ol className="grid gap-5 lg:grid-cols-6 lg:gap-3">
          {steps.map((s, i) => (
            <li key={s.title} data-active={i === active} className="journey3d-step flex gap-4 rounded-2xl p-3 lg:flex-col lg:items-center lg:gap-2 lg:text-center">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-blue-500 text-sm font-bold text-white shadow-md">{i + 1}</span>
              <div>
                <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 lg:justify-center">{s.icon}{s.title}</h3>
                <p className="mt-1 text-sm leading-snug text-slate-600">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-8 flex justify-center">{action}</div>
      </div>
    </section>
  );
}
