import { Award, CheckCircle2, Clock, FileCheck2, ListChecks, XCircle } from "lucide-react";
import { DemoBadge } from "./SectionHeading";

const demo = { domain: "Full Stack Development", internId: "IS-DEMO-0000", total: 8, approved: 5, pending: 2, rejected: 1 };

/** `progress` (0 to 1) replays how the numbers got there; 1 is the normal, finished preview. */
export function MockDashboard({ compact = false, progress = 1 }: { compact?: boolean; progress?: number }) {
  const pct = Math.round((demo.approved / demo.total) * 100);
  const pending = { s: "Pending Review", c: "bg-amber-50 text-amber-700", i: Clock };
  const joined = progress >= 0.45;
  const reviewed = progress >= 0.8;
  const shownPct = Math.round(pct * progress);
  const approved = Math.floor(demo.approved * progress);
  const pendingCount = demo.pending + (joined ? 0 : 1) + (reviewed ? 0 : 1);
  const tasks = [
    { t: "Joining task", ...(joined ? { s: "Approved", c: "bg-emerald-50 text-emerald-700", i: CheckCircle2 } : pending) },
    { t: "REST API integration", ...pending },
    { t: "Auth flow", ...(reviewed ? { s: "Rejected", c: "bg-rose-50 text-rose-700", i: XCircle } : pending) },
  ];
  return (
    <div className="relative">
      <div aria-hidden className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-indigo-100 via-blue-50 to-cyan-100" />
      <div className="relative rounded-3xl border border-slate-200 bg-white p-5 shadow-xl sm:p-6" role="group" aria-label="Product preview with demo data">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500">Internship domain</p>
            <p className="text-lg font-bold text-slate-900">{demo.domain}</p>
            <p className="font-mono text-xs text-slate-500">Intern ID: {demo.internId}</p>
          </div>
          <DemoBadge>Product preview</DemoBadge>
        </div>
        <div className="mt-5 flex items-center gap-5">
          <div className="relative h-20 w-20 shrink-0 sm:h-24 sm:w-24" role="img" aria-label={`${pct}% internship progress`}>
            <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="#e2e8f0" strokeWidth="3.2" />
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="#4f46e5" strokeWidth="3.2" strokeLinecap="round" strokeDasharray={`${pct * progress} 100`} />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-lg font-extrabold text-slate-900">{shownPct}%</span>
          </div>
          <dl className="grid flex-1 grid-cols-3 gap-2 text-center">
            {([["Assigned", demo.total, "text-slate-900"], ["Approved", approved, "text-emerald-600"], ["Pending", pendingCount, "text-amber-600"]] as const).map(([l, v, c]) => (
              <div key={l} className="rounded-xl bg-slate-50 p-2.5"><dt className="text-[11px] font-medium text-slate-500">{l}</dt><dd className={`text-xl font-extrabold ${c}`}>{v}</dd></div>
            ))}
          </dl>
        </div>
        {!compact && (
          <ul className="mt-5 space-y-2">
            {tasks.map(({ t, s, c, i: I }) => (
              <li key={t} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/60 px-3.5 py-2.5 text-sm">
                <span className="flex items-center gap-2 font-medium text-slate-700"><ListChecks className="h-4 w-4 text-blue-600" aria-hidden />{t}</span>
                <span key={s} className={`status-chip inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${c}`}><I className="h-3 w-3" aria-hidden />{s}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-xl border border-slate-100 p-3"><FileCheck2 className="h-5 w-5 text-indigo-600" aria-hidden /><div><p className="text-xs text-slate-500">Offer letter</p><p className="text-sm font-semibold text-emerald-600">Available</p></div></div>
          <div className="flex items-center gap-3 rounded-xl border border-slate-100 p-3"><Award className="h-5 w-5 text-blue-600" aria-hidden /><div><p className="text-xs text-slate-500">Certificate</p><p className="text-sm font-semibold text-amber-600">Not yet eligible</p></div></div>
        </div>
      </div>
    </div>
  );
}
