"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { useReducedMotion } from "motion/react";

// three.js is only downloaded in the browser, after the page itself is readable.
const HeroScene = dynamic(() => import("./hero-scene"), { ssr: false });
const StairsScene = dynamic(() => import("./stairs-scene"), { ssr: false });
const CtaScene = dynamic(() => import("./cta-scene"), { ssr: false });

/** The scenes are decoration: if WebGL fails, the page simply stays without them. */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function hasWebGL() {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

type Props = { className?: string } & ({ name: "hero" | "cta" } | { name: "stairs"; progress: RefObject<number> });

export function Scene(props: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [ready, setReady] = useState(false);
  const still = useReducedMotion() ?? false;

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      setInView(e.isIntersecting);
      if (e.isIntersecting) setReady((r) => r || hasWebGL());
    }, { rootMargin: "250px" });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  const state = { still, inView };
  return (
    <div ref={ref} aria-hidden className={props.className}>
      {ready && (
        <SceneBoundary>
          {props.name === "stairs" ? <StairsScene {...state} progress={props.progress} /> : props.name === "hero" ? <HeroScene {...state} /> : <CtaScene {...state} />}
        </SceneBoundary>
      )}
    </div>
  );
}
