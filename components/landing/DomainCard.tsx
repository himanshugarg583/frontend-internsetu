"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CheckCircle2, ChevronDown, Clock } from "lucide-react";
import { formatDurations, type LandingDomain } from "@/data/domains";
import { siteConfig } from "@/data/site";
import { domainIconMap } from "./domainIcons";

export function DomainCard({ domain: d, detailed = false }: { domain: LandingDomain; detailed?: boolean }) {
  const [open, setOpen] = useState(false);
  const Icon = domainIconMap[d.icon];
  return (
    <article className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-900/5 motion-reduce:transform-none">
      <div className="flex items-start justify-between gap-2">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-50 to-cyan-50 text-blue-700 ring-1 ring-blue-100"><Icon className="h-5 w-5" aria-hidden /></span>
        {detailed ? (
          <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${d.available ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{d.available ? "Available" : "Currently unavailable"}</span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"><Clock className="h-3 w-3" aria-hidden />{formatDurations(d.durations)}</span>
        )}
      </div>
      <h3 className="mt-4 font-bold text-slate-900">{d.name}</h3>
      {detailed && <p className="text-xs font-medium text-blue-600">{d.category}</p>}
      <p className="mt-1.5 flex-1 text-sm leading-relaxed text-slate-600">{d.description}</p>
      <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Skills">
        {d.skills.map((s) => <li key={s} className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">{s}</li>)}
      </ul>

      {detailed ? (
        <>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500"><Clock className="h-3.5 w-3.5" aria-hidden />{formatDurations(d.durations)}</p>
          {open && (
            <div className="mt-4 rounded-xl bg-slate-50 p-3.5">
              <p className="text-xs font-semibold text-slate-700">What you&apos;ll practise</p>
              <ul className="mt-2 space-y-1.5">{d.outcomes.map((o) => <li key={o} className="flex gap-2 text-xs text-slate-600"><CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-teal-600" aria-hidden />{o}</li>)}</ul>
            </div>
          )}
          <div className="mt-5 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="btn-secondary !px-3 text-xs">
              {open ? "Hide Details" : "Explore Details"}<ChevronDown className={`h-3.5 w-3.5 transition ${open ? "rotate-180" : ""}`} aria-hidden />
            </button>
            {d.available ? (
              <Link href={siteConfig.routes.signup} className="btn-primary !px-3 text-xs" aria-label={`Apply now for ${d.name}`}>Apply Now</Link>
            ) : (
              <span className="inline-flex cursor-not-allowed items-center justify-center rounded-xl bg-slate-100 px-3 text-xs font-semibold text-slate-400" aria-disabled="true">Unavailable</span>
            )}
          </div>
        </>
      ) : (
        <Link href={`/explore-internships?q=${encodeURIComponent(d.name)}`} className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-700 hover:text-blue-600" aria-label={`Explore ${d.name}`}>
          Explore <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
        </Link>
      )}
    </article>
  );
}
