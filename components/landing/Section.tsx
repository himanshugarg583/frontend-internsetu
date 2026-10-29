import type { ReactNode } from "react";
import { SectionHeading } from "./SectionHeading";

export function Section({ id, eyebrow, title, intro, children, muted = false, center = true }: { id?: string; eyebrow?: string; title?: string; intro?: ReactNode; children: ReactNode; muted?: boolean; center?: boolean }) {
  return (
    <section id={id} className={`scroll-mt-20 py-20 sm:py-24 ${muted ? "bg-slate-50" : ""}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {eyebrow && title && <SectionHeading eyebrow={eyebrow} title={title} center={center}>{intro}</SectionHeading>}
        <div className={eyebrow ? "mt-14" : ""}>{children}</div>
      </div>
    </section>
  );
}
