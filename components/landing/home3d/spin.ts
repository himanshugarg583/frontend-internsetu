import { useMemo, useRef, type PointerEvent } from "react";

/** Drag-to-spin state shared between the DOM (which writes it) and a 3D scene (which reads it every frame). */
export interface Spin {
  yaw: number;
  pitch: number;
  speed: number;
  held: boolean;
  /** Counts clicks that were not drags. */
  taps: number;
}

const TURN = Math.PI * 2;

/** Advances the spin by one frame: it coasts after release, then settles facing forward. */
export function stepSpin(s: Spin, d: number) {
  if (s.held) return;
  s.yaw += s.speed * d;
  s.speed *= Math.exp(-1.6 * d);
  s.pitch *= Math.exp(-3 * d);
  if (Math.abs(s.speed) < 1.2) s.yaw += (Math.round(s.yaw / TURN) * TURN - s.yaw) * (1 - Math.exp(-2.2 * d));
}

export function useSpin() {
  const spin = useRef<Spin>({ yaw: 0, pitch: 0, speed: 0, held: false, taps: 0 });
  const drag = useRef({ x: 0, y: 0, t: 0, travelled: 0 });
  const handlers = useMemo(() => {
    const release = (e: PointerEvent, tap: boolean) => {
      const s = spin.current;
      if (!s.held) return;
      s.held = false;
      if (e.timeStamp - drag.current.t > 90) s.speed = 0;
      if (tap && drag.current.travelled < 6) s.taps++;
    };
    return {
      onPointerDown: (e: PointerEvent) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, travelled: 0 };
        spin.current.held = true;
        spin.current.speed = 0;
      },
      onPointerMove: (e: PointerEvent) => {
        const s = spin.current;
        if (!s.held) return;
        const last = drag.current;
        const dx = e.clientX - last.x;
        const dy = e.clientY - last.y;
        s.yaw += dx * 0.011;
        s.pitch = Math.max(-0.7, Math.min(0.7, s.pitch + dy * 0.006));
        const dt = Math.max(8, e.timeStamp - last.t) / 1000;
        s.speed = Math.max(-14, Math.min(14, s.speed * 0.5 + ((dx * 0.011) / dt) * 0.5));
        drag.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, travelled: last.travelled + Math.abs(dx) + Math.abs(dy) };
      },
      onPointerUp: (e: PointerEvent) => release(e, true),
      onPointerCancel: (e: PointerEvent) => release(e, false),
    };
  }, []);
  return { spin, handlers };
}
