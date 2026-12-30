import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { CTASection } from "../CTASection";
import { FAQAccordion } from "../FAQAccordion";
import { Tilt, Unfold } from "./motion-3d";
import { Scene } from "./scene";

/** Wrapper for the inner pages. `sky` is the time of day behind the hero. */
export function Page3D({ sky, children }: { sky: "dawn" | "noon" | "gold" | "dusk" | "evening"; children: ReactNode }) {
  return <div className={`page3d page3d-${sky} overflow-x-clip`}>{children}</div>;
}

/** One stretch of sky behind a page. On the home page the stretches run from sunrise at the hero to night at the last banner. */
export function Sky({ from, to, seam = true, className = "", children }: { from: string; to: string; /** The travelling ball of the home page crosses at its top edge. */ seam?: boolean; className?: string; children: ReactNode }) {
  return <div data-seam={seam ? "" : undefined} className={`sky3d ${className}`} style={{ "--from": from, "--to": to } as CSSProperties}>{children}</div>;
}

/** A card that swings up into place and then leans towards the pointer. `i` staggers cards in a row. */
export function Pop({ i = 0, children }: { i?: number; children: ReactNode }) {
  return <Unfold className="h-full" rotateX={-48 - (i % 4) * 10} y={25 + (i % 4) * 22}><Tilt>{children}</Tilt></Unfold>;
}

export function Faq3D({ items }: ComponentProps<typeof FAQAccordion>) {
  return <Unfold rotateX={-28} y={50} origin="50% 0%"><div className="slab3d rounded-2xl"><FAQAccordion items={items} /></div></Unfold>;
}

export function Cta3D(props: ComponentProps<typeof CTASection>) {
  return (
    <Unfold rotateX={-30} y={60} className="relative">
      <CTASection {...props} />
      <Scene name="cta" className="pointer-events-none absolute inset-0 hidden lg:block" />
    </Unfold>
  );
}
