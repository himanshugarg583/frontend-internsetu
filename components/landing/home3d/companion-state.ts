/** Where a ball inside a 3D scene is, as fractions of its canvas (r is a fraction of the canvas height). */
export interface Dock { el: HTMLElement; x: number; y: number; r: number }

/**
 * Shared between the ball that travels down the page (companion.tsx) and the scenes it docks into.
 * While docked, the scene draws the ball; in between, the page does. Only one is visible at a time.
 */
export const companion = {
  /** False with reduced motion: the scenes then always draw their own ball. */
  active: false,
  hero: null as Dock | null,
  stairs: null as Dock | null,
  heroDocked: true,
  stairsDocked: true,
  /** Scroll positions between which the ball climbs the stairs. */
  climb: null as { start: number; end: number } | null,
};
