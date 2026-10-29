import type { ReactNode } from "react";

export function PageHero({ eyebrow, title, description, children, aside }: { eyebrow: string; title: ReactNode; description: string; children?: ReactNode; aside?: ReactNode }) {
  return (
    <section className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-b from-indigo-50/80 via-blue-50/30 to-white">
      <div aria-hidden className="landing-grid pointer-events-none absolute inset-0" />
      <div aria-hidden className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-cyan-300/20 blur-3xl" />
      <div className={`relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 ${aside ? "grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]" : ""}`}>
        <div className={aside ? "" : "mx-auto max-w-3xl text-center"}>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">{eyebrow}</p>
          <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl">{title}</h1>
          <p className={`mt-5 text-lg leading-relaxed text-slate-600 ${aside ? "max-w-xl" : ""}`}>{description}</p>
          {children && <div className="mt-8">{children}</div>}
        </div>
        {aside}
      </div>
    </section>
  );
}
