"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { companion, type Dock } from "./companion-state";
import { look } from "./look";

interface Stop { s: number; x: number; y: number; r: number; /** Bounces along the seam until the next stop. */ hop?: boolean }
const TRAIL = 3;
const smooth = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function dockPoint(d: Dock) {
  const b = d.el.getBoundingClientRect();
  return { x: b.left + d.x * b.width, y: b.top + d.y * b.height, r: d.r * b.height };
}

/**
 * One ball that ties the page together: it is the dot of the hero logo, leaves it, climbs the stairs,
 * rolls along the gaps between sections and lands on the last button.
 * It travels behind the cards and in the side margins, so it never covers text.
 */
export function Companion() {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const layer = root.current;
    const page = layer?.parentElement;
    if (!layer || !page || reduced) return;
    const dots = [...layer.children] as HTMLElement[];
    const seams = [...page.querySelectorAll<HTMLElement>("[data-seam]")];
    const hero = page.querySelector<HTMLElement>("[data-ball-start]");
    const goal = page.querySelector<HTMLElement>("[data-ball-end] a");
    if (!hero || !goal) return;
    companion.active = true;
    companion.stairsDocked = false;

    const pos = { x: 0, y: 0, r: 0 };
    const trail = Array.from({ length: TRAIL }, () => ({ x: 0, y: 0 }));
    let placed = false;
    let raf = 0;
    let last = 0;
    let until = 0;
    let homing = 0;

    /** The whole route as scroll position -> place on screen, measured from the live layout. */
    const plan = (scroll: number) => {
      const w = document.documentElement.clientWidth;
      const h = window.innerHeight;
      const wide = w >= 1024;
      const r = wide ? 17 : 11;
      // On phones it peeks in from the edge, clear of the text.
      const gutter = Math.max(wide ? 20 : w >= 640 ? 9 : 2, (w - 1280) / 2 - 4);
      const side = [gutter, w - gutter];
      const box = hero.getBoundingClientRect();
      const start = companion.hero?.el.isConnected ? dockPoint(companion.hero) : { x: box.left + box.width * 0.3, y: box.top + box.height * 0.16, r: 25 };
      const leave = Math.max(0, start.y + scroll - h * 0.45);
      const stops: Stop[] = [{ s: leave, ...start }];
      const push = (stop: Stop) => stops.push({ ...stop, s: Math.max(stop.s, stops[stops.length - 1].s + 1) });
      const climb = companion.climb;

      let at = 1;
      seams.forEach((el, i) => {
        const y = el.getBoundingClientRect().top;
        const s = y + scroll;
        if (i === 0) push({ s: mix(leave, s - h * 0.7, 0.5), x: side[1], y: h * 0.5, r });
        if (el.dataset.seam === "stairs") {
          if (!climb || !companion.stairs?.el.isConnected) return;
          const ball = dockPoint(companion.stairs);
          push({ s: climb.start, ...ball });
          push({ s: climb.end, ...ball });
          push({ s: climb.end + h * 0.6, x: side[1], y: h * 0.4, r });
          at = 1;
          return;
        }
        push({ s: s - h * 0.7, x: side[at], y: h * 0.7, r, hop: true });
        at = 1 - at;
        push({ s: s - h * 0.35, x: side[at], y: h * 0.35, r });
      });

      const b = goal.getBoundingClientRect();
      const rest = { x: b.left + Math.min(40, b.width * 0.2), y: b.top - r + 1, r };
      const end = Math.min(document.documentElement.scrollHeight - h, b.top + scroll - h * 0.6);
      push({ s: end - h * 0.35, x: side[at], y: h * 0.6, r });
      push({ s: end, ...rest });
      return { stops, climb, leave, front: scroll > end - h * 0.35, dark: Math.max(0, Math.min(1, (scroll - end + h * 1.1) / (h * 0.4))) };
    };

    const frame = (now: number) => {
      const d = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      const scroll = window.scrollY;
      const { stops, climb, leave, front, dark } = plan(scroll);
      const h = window.innerHeight;

      let i = stops.length - 1;
      while (i > 0 && scroll < stops[i].s) i--;
      const a = stops[i];
      const b = stops[Math.min(i + 1, stops.length - 1)];
      const t = b === a ? 0 : Math.max(0, Math.min(1, (scroll - a.s) / (b.s - a.s)));
      const k = smooth(t);
      const target = { x: mix(a.x, b.x, k), y: mix(a.y, b.y, a.hop ? t : k), r: mix(a.r, b.r, k) };
      if (a.hop) target.y -= Math.abs(Math.sin(t * Math.PI * 4)) * 26 * (1 - t * 0.5);
      if (i === stops.length - 2) target.y -= Math.sin(t * Math.PI) * h * 0.08;
      if (i > 0 && i < stops.length - 2) target.x += look.x * 5;

      const toHero = scroll <= leave;
      const toStairs = !!climb && !!companion.stairs?.el.isConnected && scroll >= climb.start && scroll <= climb.end;
      const docking = toHero || toStairs;
      homing = docking ? homing + d : 0;
      const ease = placed ? 1 - Math.exp(-(docking ? 22 : 11) * d) : 1;
      placed = true;
      pos.x += (target.x - pos.x) * ease;
      pos.y += (target.y - pos.y) * ease;
      pos.r += (target.r - pos.r) * ease;
      const far = Math.hypot(target.x - pos.x, target.y - pos.y);
      const docked = docking && (far < 4 || homing > 0.45 || (toHero ? companion.heroDocked : companion.stairsDocked));
      companion.heroDocked = toHero && docked;
      // After the climb the ball stays behind as the dot of the small logo as well.
      companion.stairsDocked = (toStairs && docked) || (!!climb && scroll > climb.end);
      if (docked) Object.assign(pos, target);

      trail.forEach((p, j) => {
        const lead = j ? trail[j - 1] : pos;
        const e = docked ? 1 : 1 - Math.exp(-18 * d);
        p.x += (lead.x - p.x) * e;
        p.y += (lead.y - p.y) * e;
      });
      dots.forEach((el, j) => {
        const p = j ? trail[j - 1] : pos;
        const size = (pos.r * (1 - j * 0.2)) / 20;
        el.style.transform = `translate3d(${p.x - 20}px, ${p.y - 20}px, 0) scale(${size})`;
      });
      layer.style.visibility = docked ? "hidden" : "visible";
      layer.style.zIndex = front ? "20" : "-1";
      layer.style.setProperty("--glow", dark.toFixed(2));
      raf = now < until || far > 0.3 ? requestAnimationFrame(frame) : 0;
    };
    /** Runs while scrolling and a little longer, so sections can finish unfolding under the ball. */
    const wake = () => {
      until = performance.now() + 1200;
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };
    wake();
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    const ro = new ResizeObserver(wake);
    ro.observe(page);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
      layer.style.visibility = "hidden";
      Object.assign(companion, { active: false, heroDocked: true, stairsDocked: true });
    };
  }, [reduced]);

  return (
    <div ref={root} aria-hidden className="companion3d" style={{ visibility: "hidden" }}>
      {Array.from({ length: TRAIL + 1 }, (_, i) => <span key={i} />)}
    </div>
  );
}
