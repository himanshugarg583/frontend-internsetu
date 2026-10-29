"use client";

import { useEffect, useRef, useState } from "react";
import { Award, ClipboardList, Layers, LineChart, type LucideIcon } from "lucide-react";
import { siteStats } from "@/data/siteStats";
import { DemoBadge } from "./SectionHeading";

const icons: LucideIcon[] = [Layers, ClipboardList, LineChart, Award];

function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [val, setVal] = useState(to);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - start) / 1100);
        setVal(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      setVal(0);
      raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [to]);
  return <span ref={ref}>{val}</span>;
}

export function StatsSection() {
  return (
    <section aria-labelledby="stats-heading" className="relative -mt-8 pb-8">
      <h2 id="stats-heading" className="sr-only">Platform overview</h2>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-lg shadow-slate-900/5 sm:grid-cols-2 sm:p-6 lg:grid-cols-4">
          {siteStats.map((s, i) => {
            const Icon = icons[i % icons.length];
            return (
              <div key={s.label} className="flex items-start gap-4 rounded-2xl p-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-500 text-white"><Icon className="h-5 w-5" aria-hidden /></span>
                <div>
                  <p className="text-2xl font-extrabold text-slate-900"><CountUp to={s.value} />{s.suffix}</p>
                  <p className="text-sm font-semibold text-slate-800">{s.label}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{s.description}</p>
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-3 flex justify-center"><DemoBadge>Illustrative demo metrics</DemoBadge></div>
      </div>
    </section>
  );
}
