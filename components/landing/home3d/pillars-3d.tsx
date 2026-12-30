"use client";

import { useState, type ReactNode } from "react";
import { Pop } from "./blocks-3d";
import { Scene } from "./scene";

/** The pillars stand above their cards; pointing at a card brings its pillar forward. */
export function Pillars3D({ cards }: { cards: ReactNode[] }) {
  const [active, setActive] = useState(-1);
  return (
    <div onPointerLeave={() => setActive(-1)}>
      <Scene name="pillars" active={active} className="pointer-events-none -mt-6 h-56 sm:h-72 lg:h-80" />
      <div className="relative mt-2 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card, i) => <div key={i} onPointerEnter={() => setActive(i)}><Pop i={i}>{card}</Pop></div>)}
      </div>
    </div>
  );
}
