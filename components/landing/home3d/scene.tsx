"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { useReducedMotion } from "motion/react";
import { useSpin } from "./spin";

// three.js is only downloaded in the browser, after the page itself is readable.
const HeroScene = dynamic(() => import("./hero-scene"), { ssr: false });
const StairsScene = dynamic(() => import("./stairs-scene"), { ssr: false });
const DomainScene = dynamic(() => import("./domain-scene"), { ssr: false });
const CertificateScene = dynamic(() => import("./certificate-scene"), { ssr: false });
const OrbitScene = dynamic(() => import("./orbit-scene"), { ssr: false });
const RoadScene = dynamic(() => import("./road-scene"), { ssr: false });
const PillarsScene = dynamic(() => import("./pillars-scene"), { ssr: false });
const SignScene = dynamic(() => import("./sign-scene"), { ssr: false });
const LetterScene = dynamic(() => import("./letter-scene"), { ssr: false });
const CtaScene = dynamic(() => import("./cta-scene"), { ssr: false });

/** If WebGL fails, the page simply stays without the scene, or shows its fallback. */
class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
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

type Props = { className?: string; fallback?: ReactNode } & (
  | { name: "hero" | "cta" | "orbit" | "sign" | "letter" }
  | { name: "stairs" | "road"; progress: RefObject<number> }
  | { name: "pillars"; active: number }
  | { name: "domain"; slug: string; plane?: boolean }
  | { name: "certificate"; person: string }
);

function render(props: Props, state: { still: boolean; inView: boolean }, spin: ReturnType<typeof useSpin>["spin"]) {
  switch (props.name) {
    case "hero": return <HeroScene {...state} spin={spin} />;
    case "stairs": return <StairsScene {...state} progress={props.progress} />;
    case "domain": return <DomainScene {...state} spin={spin} slug={props.slug} plane={props.plane} />;
    case "certificate": return <CertificateScene {...state} spin={spin} name={props.person} />;
    case "orbit": return <OrbitScene {...state} spin={spin} />;
    case "road": return <RoadScene {...state} progress={props.progress} />;
    case "pillars": return <PillarsScene {...state} active={props.active} />;
    case "sign": return <SignScene {...state} spin={spin} />;
    case "letter": return <LetterScene {...state} spin={spin} />;
    case "cta": return <CtaScene {...state} />;
  }
}

export function Scene(props: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [webgl, setWebgl] = useState<boolean>();
  const { spin, handlers } = useSpin();
  const still = useReducedMotion() ?? false;

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      setInView(e.isIntersecting);
      if (e.isIntersecting) setWebgl((r) => r ?? hasWebGL());
    }, { rootMargin: "250px" });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  const fallback = props.fallback ?? null;
  // These can be spun by dragging; vertical swipes still scroll the page.
  const draggable = !still && webgl && !["cta", "stairs", "road", "pillars"].includes(props.name);
  return (
    <div ref={ref} aria-hidden className={`${props.className ?? ""} ${draggable ? "cursor-grab touch-pan-y select-none active:cursor-grabbing" : ""}`} {...(draggable ? handlers : {})}>
      {webgl === false && fallback}
      {webgl && (
        <SceneBoundary fallback={fallback}>
          {render(props, { still, inView }, spin)}
        </SceneBoundary>
      )}
    </div>
  );
}
