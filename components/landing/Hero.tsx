import Link from "next/link";
import { ArrowRight, Award, CalendarClock, CheckCircle2, ClipboardList, FileCheck2, LineChart, Sparkles } from "lucide-react";
import { siteConfig } from "@/data/site";
import { Scene } from "./home3d/scene";
import { HeroCard3D } from "./home3d/hero-card-3d";

const trust = [
  { icon: CalendarClock, label: "Flexible Learning" },
  { icon: ClipboardList, label: "Practical Assignments" },
  { icon: LineChart, label: "Progress Tracking" },
  { icon: Award, label: "Digital Certificates" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50/70 via-white to-white">
      <div aria-hidden className="pointer-events-none absolute -top-40 right-[-10%] h-[520px] w-[520px] rounded-full bg-gradient-to-br from-blue-400/25 to-cyan-300/20 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -left-32 top-48 h-80 w-80 rounded-full bg-indigo-400/15 blur-3xl" />
      <div aria-hidden className="landing-grid pointer-events-none absolute inset-0" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:px-8 lg:pb-24 lg:pt-6">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/80 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-blue-700 shadow-sm">
            <Sparkles className="h-3.5 w-3.5" aria-hidden /> Learn. Build. Grow.
          </p>
          <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Turn Your Skills Into{" "}
            <span className="bg-gradient-to-r from-indigo-700 via-blue-600 to-cyan-500 bg-clip-text text-transparent">Real-World Experience</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">
            Discover internship domains, work on practical assignments, track your progress, and manage your internship journey in one place.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/explore-internships" className="btn-primary btn-lg">Explore Internships <ArrowRight className="h-4 w-4" aria-hidden /></Link>
            <Link href={siteConfig.routes.signup} className="btn-secondary btn-lg">Get Started</Link>
          </div>
          <ul className="mt-10 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:gap-x-6">
            {trust.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-50 text-cyan-700"><Icon className="h-4 w-4" aria-hidden /></span>
                {label}
              </li>
            ))}
          </ul>
        </div>

        <HeroVisual />
      </div>
    </section>
  );
}

function HeroVisual() {
  const tasks = [
    { t: "Landing page layout", s: "Approved", c: "bg-emerald-50 text-emerald-700" },
    { t: "REST API integration", s: "In review", c: "bg-amber-50 text-amber-700" },
    { t: "Responsive dashboard", s: "Pending", c: "bg-slate-100 text-slate-600" },
  ];
  return (
    <div className="relative mx-auto w-full max-w-lg" aria-label="Illustrative dashboard preview" role="img">
      <div data-ball-start><Scene name="hero" className="relative -mx-4 h-80 sm:-mx-12 sm:h-[27rem]" /></div>
      <HeroCard3D>
      <div className="slab3d relative rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Current internship</p>
            <p className="mt-0.5 font-bold text-slate-900">Full Stack Development</p>
          </div>
          <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">Week 4 of 8</span>
        </div>
        <div className="mt-5">
          <div className="flex justify-between text-xs font-medium text-slate-500"><span>Overall progress</span><span className="text-slate-900">62%</span></div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full w-[62%] rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500" /></div>
        </div>
        <ul className="layer3d mt-5 space-y-2.5">
          {tasks.map((x) => (
            <li key={x.t} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-3">
              <span className="flex items-center gap-2.5 text-sm font-medium text-slate-700"><ClipboardList className="h-4 w-4 text-blue-600" aria-hidden />{x.t}</span>
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${x.c}`}>{x.s}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="chip3d absolute -left-10 -top-10 hidden rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xl sm:block">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><CheckCircle2 className="h-5 w-5" aria-hidden /></span>
          <div><p className="text-xs text-slate-500">Task approved</p><p className="text-sm font-bold text-slate-900">+1 milestone</p></div>
        </div>
      </div>
      <div className="chip3d absolute -bottom-8 -right-6 hidden rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xl sm:block">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><FileCheck2 className="h-5 w-5" aria-hidden /></span>
          <div><p className="text-xs text-slate-500">Offer letter.pdf</p><p className="text-sm font-bold text-slate-900">Ready to download</p></div>
        </div>
      </div>
      </HeroCard3D>
      <p className="mt-12 text-center text-xs text-slate-400">Illustrative preview</p>
    </div>
  );
}
