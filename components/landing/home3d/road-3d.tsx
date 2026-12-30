"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Scene } from "./scene";
import { progressOf, stationAt } from "./road-timing";

interface RoadStep { title: string; text: string; icon: ReactNode }

/** The workflow as a ride: scrolling rolls the ball along a road past one station per step. */
export function Road3D({ eyebrow, title, steps }: { eyebrow: string; title: string; steps: RoadStep[] }) {
  const root = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const update = () => {
      const el = root.current;
      if (!el) return;
      const { top, height } = el.getBoundingClientRect();
      progress.current = Math.min(1, Math.max(0, -top / Math.max(1, height - window.innerHeight)));
      setActive(stationAt(progress.current));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const goTo = (i: number) => {
    const el = root.current;
    if (!el) return;
    const start = window.scrollY + el.getBoundingClientRect().top;
    window.scrollTo({ top: start + progressOf(i) * (el.offsetHeight - window.innerHeight), behavior: "smooth" });
  };

  return (
    <section ref={root} className="road3d" aria-labelledby="road-heading">
      <div className="road3d-stage">
        <Scene name="road" progress={progress} className="road3d-canvas pointer-events-none" />
        <div className="road3d-text mx-auto flex w-full max-w-7xl flex-col px-4 sm:px-6 lg:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-300">{eyebrow}</p>
            <h2 id="road-heading" className="mt-3 max-w-md text-3xl font-extrabold tracking-tight text-white sm:text-4xl">{title}</h2>
          </div>
          <div className="road3d-panel">
            <ol>
              {steps.map((s, i) => (
                <li key={s.title} data-active={i === active}>
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-cyan-400 text-base font-bold text-white">{i + 1}</span>
                  <div>
                    <h3 className="flex items-center gap-2 text-lg font-bold text-white sm:text-xl">{s.icon}{s.title}</h3>
                    <p className="mt-1 text-slate-300">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="road3d-dots" role="group" aria-label={title}>
              {steps.map((s, i) => <button key={s.title} type="button" aria-label={s.title} aria-current={i === active ? "step" : undefined} data-done={i <= active} onClick={() => goTo(i)} />)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
