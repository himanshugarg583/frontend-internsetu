/** Where the visitor is "looking", -1..1 on both axes: from the mouse, or from tilting the phone. */
export const look = { x: 0, y: 0 };

const clamp = (v: number) => Math.max(-1, Math.min(1, v));
const FULL_TILT = 22;

if (typeof window !== "undefined") {
  let tilting = false;
  window.addEventListener("pointermove", (e) => {
    if (tilting && e.pointerType !== "mouse") return;
    look.x = (e.clientX / window.innerWidth) * 2 - 1;
    look.y = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  // iPhones send nothing without a permission pop-up, which we do not show; there the 3D is turned by finger.
  if (window.matchMedia("(pointer: coarse) and (prefers-reduced-motion: no-preference)").matches) {
    let rest: { side: number; front: number } | null = null;
    window.addEventListener("deviceorientation", ({ beta, gamma }) => {
      if (beta === null || gamma === null) return;
      const angle = screen.orientation?.angle ?? 0;
      const [side, front] = angle === 90 ? [beta, -gamma] : angle === 270 ? [-beta, gamma] : [gamma, beta];
      // The way the phone is being held counts as straight ahead. Readings jump when it passes upright; start over then.
      if (!rest || Math.abs(side - rest.side) > 60 || Math.abs(front - rest.front) > 60) rest = { side, front };
      rest.side += (side - rest.side) * 0.006;
      rest.front += (front - rest.front) * 0.006;
      look.x += (clamp((side - rest.side) / FULL_TILT) - look.x) * 0.2;
      look.y += (clamp((front - rest.front) / FULL_TILT) - look.y) * 0.2;
      tilting = true;
    }, { passive: true });
  }
}
