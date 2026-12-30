"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import type { LandingDomain } from "@/data/domains";
import { DomainCard } from "../DomainCard";
import { Tilt, Unfold } from "./motion-3d";
import { Scene } from "./scene";

/**
 * Domain cards next to one 3D object that reshapes itself into the chosen domain.
 * With a mouse, pointing at a card chooses it; on small or touch screens, scrolling does.
 */
export function DomainShowcase3D({ domains }: { domains: LandingDomain[] }) {
  const [active, setActive] = useState(0);
  const touched = useRef(false);
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const choose = (i: number) => {
    touched.current = true;
    setActive(i);
  };

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(hover: none), (max-width: 1023px)").matches) {
      const cards = [...el.querySelectorAll("[data-card]")];
      const io = new IntersectionObserver((entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit) setActive(cards.indexOf(hit.target));
      }, { rootMargin: "-62% 0px -37% 0px" });
      cards.forEach((c) => io.observe(c));
      return () => io.disconnect();
    }
    if (reduced) return;
    // Show the shapes off once, until the visitor takes over.
    let shown = 0;
    let timer: ReturnType<typeof setInterval> | undefined;
    const io = new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (e.isIntersecting) timer = setInterval(() => {
        if (touched.current || ++shown > domains.length) return clearInterval(timer);
        setActive(shown % domains.length);
      }, 2600);
    }, { threshold: 0.2 });
    io.observe(el);
    return () => { io.disconnect(); clearInterval(timer); };
  }, [domains.length, reduced]);

  return (
    <div ref={root} className="mt-10 grid gap-6 lg:mt-12 lg:grid-cols-[5fr_7fr] lg:gap-10">
      <div className="domain-stage sticky top-16 z-10 h-60 self-start overflow-hidden rounded-3xl lg:top-24 lg:h-[min(34rem,calc(100vh-8rem))]">
        <Scene name="domain" slug={domains[active].slug} className="absolute inset-0 bottom-7 lg:bottom-10" />
        <p aria-hidden className="pointer-events-none absolute inset-x-0 bottom-3 text-center text-sm font-bold text-indigo-900 lg:bottom-6 lg:text-lg">{domains[active].name}</p>
      </div>
      <Unfold rotateX={40} z={-200} origin="50% 0%">
        <ul className="grid gap-5 transform-3d sm:grid-cols-2">
          {domains.map((d, i) => (
            <li key={d.slug} data-card data-active={i === active} className="domain-pick max-lg:[&_a]:scroll-mt-80" onPointerEnter={(e) => { if (e.pointerType === "mouse") choose(i); }} onFocus={() => choose(i)} onClick={() => choose(i)}>
              <Tilt><DomainCard domain={d} /></Tilt>
            </li>
          ))}
        </ul>
      </Unfold>
    </div>
  );
}
