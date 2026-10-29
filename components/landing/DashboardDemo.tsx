"use client";

import { useState, type ReactNode } from "react";
import { Award, BarChart3, Bell, Briefcase, CalendarDays, CheckCircle2, Clock, CreditCard, Download, FileText, Inbox, LayoutDashboard, Layers, ListChecks, Lock, Mail, Search, Settings, User, Users, XCircle, type LucideIcon } from "lucide-react";
import { Badge, Card, CardTitle, InfoRow, ProgressBar } from "@/components/ui";
import { StatCard } from "@/components/dashboard/stat-card";
import { CertificateStatusBadge, InternshipStatusBadge, PaymentStatusBadge, TaskStatusBadge } from "@/components/dashboard/status-badges";
import type { TaskStatus } from "@/types";

/* Demo data only — no real student records. */
const tasks: { id: string; title: string; week: string; status: TaskStatus }[] = [
  { id: "T1", title: "Joining task — share your GitHub profile", week: "Week 1", status: "approved" },
  { id: "T2", title: "Build a responsive landing page", week: "Week 1", status: "approved" },
  { id: "T3", title: "REST API with Express", week: "Week 2", status: "pending_review" },
  { id: "T4", title: "Authentication flow", week: "Week 2", status: "rejected" },
  { id: "T5", title: "Connect frontend to API", week: "Week 3", status: "unlocked" },
  { id: "T6", title: "Deploy the full-stack app", week: "Week 4", status: "locked" },
];
const approved = tasks.filter((t) => t.status === "approved").length;
const pct = Math.round((approved / tasks.length) * 100);

type View = { key: string; label: string; icon: LucideIcon; render: () => ReactNode };

const studentViews: View[] = [
  {
    key: "overview", label: "Overview", icon: LayoutDashboard, render: () => (
      <div className="space-y-4">
        <div><h3 className="text-lg font-bold text-slate-900">Welcome back, Demo Student 👋</h3><p className="text-sm text-slate-500">Here&apos;s your internship at a glance.</p></div>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <StatCard label="Progress" value={`${pct}%`} icon={<BarChart3 className="h-4 w-4" />} />
          <StatCard label="Approved" value={approved} tone="green" icon={<CheckCircle2 className="h-4 w-4" />} />
          <StatCard label="Pending" value={1} tone="amber" icon={<Clock className="h-4 w-4" />} />
          <StatCard label="Rejected" value={1} tone="red" icon={<XCircle className="h-4 w-4" />} />
        </div>
        <Card className="p-4"><CardTitle>Internship progress</CardTitle><div className="mt-3"><ProgressBar value={pct} /></div><p className="mt-2 text-xs text-slate-500">{approved} of {tasks.length} tasks approved</p></Card>
        <Card className="p-4"><CardTitle>Upcoming tasks</CardTitle><ul className="mt-3 space-y-2">{tasks.slice(2, 5).map((t) => <li key={t.id} className="flex items-center justify-between gap-2 text-sm"><span className="truncate text-slate-700">{t.title}</span><TaskStatusBadge status={t.status} /></li>)}</ul></Card>
      </div>
    ),
  },
  {
    key: "internship", label: "My Internship", icon: Briefcase, render: () => (
      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-xs text-slate-500">Domain</p><h3 className="text-lg font-bold text-slate-900">Full Stack Development</h3></div><InternshipStatusBadge status="active" /></div>
        <dl className="mt-4 divide-y divide-slate-100">
          <InfoRow label="Intern ID" value={<span className="font-mono">IS-DEMO-0000</span>} />
          <InfoRow label="Duration" value="8 weeks" />
          <InfoRow label="Start date" value="01 Nov 2026" />
          <InfoRow label="End date" value="27 Dec 2026" />
          <InfoRow label="Enrollment" value={<Badge tone="green">Confirmed</Badge>} />
        </dl>
        <div className="mt-4"><ProgressBar value={pct} /><p className="mt-1.5 text-xs text-slate-500">{pct}% complete</p></div>
      </Card>
    ),
  },
  {
    key: "tasks", label: "Tasks", icon: ListChecks, render: () => <TasksDemo />,
  },
  {
    key: "documents", label: "Documents", icon: FileText, render: () => (
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-5"><span className="inline-flex rounded-xl bg-red-50 p-3 text-red-500"><FileText className="h-6 w-6" /></span><h3 className="mt-3 font-bold text-slate-900">Offer Letter</h3><p className="text-sm text-slate-500">Generated after enrollment.</p><div className="mt-3 flex items-center justify-between"><Badge tone="green">Available</Badge><DemoButton icon={Download}>Download</DemoButton></div></Card>
        <Card className="p-5"><span className="inline-flex rounded-xl bg-purple-50 p-3 text-purple-600"><Award className="h-6 w-6" /></span><h3 className="mt-3 font-bold text-slate-900">Certificate</h3><p className="text-sm text-slate-500">Unlocks after completion requirements are met.</p><div className="mt-3 flex items-center justify-between"><CertificateStatusBadge status="locked" /><span className="inline-flex items-center gap-1 text-xs text-slate-400"><Lock className="h-3.5 w-3.5" />{pct}% / 50% tasks</span></div></Card>
      </div>
    ),
  },
  {
    key: "payments", label: "Payments", icon: CreditCard, render: () => (
      <Card className="overflow-hidden">
        <div className="p-4"><CardTitle>Payment history</CardTitle></div>
        <div className="overflow-x-auto"><table className="w-full text-sm"><thead className="bg-slate-50 text-left text-xs text-slate-500"><tr><th className="px-4 py-2">Description</th><th className="px-4 py-2">Date</th><th className="px-4 py-2">Amount</th><th className="px-4 py-2">Status</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            <tr><td className="px-4 py-3">Enrollment fee</td><td className="px-4 py-3">01 Nov 2026</td><td className="px-4 py-3">₹ —</td><td className="px-4 py-3"><PaymentStatusBadge status="success" /></td></tr>
            <tr><td className="px-4 py-3">Certificate fee</td><td className="px-4 py-3">—</td><td className="px-4 py-3">₹ —</td><td className="px-4 py-3"><PaymentStatusBadge status="pending" /></td></tr>
          </tbody></table></div>
      </Card>
    ),
  },
  {
    key: "profile", label: "My Profile", icon: User, render: () => (
      <Card className="p-5">
        <div className="flex items-center gap-4"><span className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-lg font-bold text-white">DS</span><div><h3 className="font-bold text-slate-900">Demo Student</h3><p className="flex items-center gap-1 text-sm text-slate-500"><Mail className="h-3.5 w-3.5" />student@example.com</p></div></div>
        <dl className="mt-4 divide-y divide-slate-100"><InfoRow label="College" value="Sample Institute" /><InfoRow label="Course" value="B.Tech, CSE" /><InfoRow label="Phone" value="+91 XXXXX XXXXX" /><InfoRow label="Email verified" value={<Badge tone="green">Verified</Badge>} /></dl>
      </Card>
    ),
  },
];

const adminViews: View[] = [
  {
    key: "dashboard", label: "Dashboard", icon: LayoutDashboard, render: () => (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <StatCard label="Students" value={248} icon={<Users className="h-4 w-4" />} />
          <StatCard label="Active internships" value={176} tone="green" icon={<Briefcase className="h-4 w-4" />} />
          <StatCard label="Pending reviews" value={32} tone="amber" icon={<Inbox className="h-4 w-4" />} />
          <StatCard label="Certificates" value={41} tone="blue" icon={<Award className="h-4 w-4" />} />
        </div>
        <Card className="p-4"><CardTitle>Enrollments by domain</CardTitle>
          <ul className="mt-3 space-y-2.5">{[["Full Stack", 72], ["Data Science", 54], ["Python", 46], ["Cloud & DevOps", 30]].map(([d, v]) => <li key={d} className="text-sm"><div className="mb-1 flex justify-between text-slate-600"><span>{d}</span><span>{v}</span></div><ProgressBar value={Number(v)} /></li>)}</ul>
        </Card>
      </div>
    ),
  },
  {
    key: "students", label: "Students", icon: Users, render: () => (
      <Card className="overflow-hidden"><div className="flex items-center justify-between gap-2 p-4"><CardTitle>Students</CardTitle><span className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-400"><Search className="h-3.5 w-3.5" />Search…</span></div>
        <ul className="divide-y divide-slate-100">{[["Student A.", "Web Development", "active"], ["Student R.", "Data Science", "active"], ["Student K.", "Python", "completed"], ["Student M.", "Cloud & DevOps", "upcoming"]].map(([n, d, s]) => <li key={n} className="flex items-center justify-between px-4 py-3 text-sm"><div><p className="font-medium text-slate-800">{n}</p><p className="text-xs text-slate-500">{d}</p></div><InternshipStatusBadge status={s as "active"} /></li>)}</ul>
      </Card>
    ),
  },
  { key: "domains", label: "Domains", icon: Layers, render: () => <Card className="p-4"><CardTitle>Domains</CardTitle><ul className="mt-3 grid gap-2 sm:grid-cols-2">{["Web Development", "Full Stack", "Data Science", "Generative AI", "Cybersecurity", "UI/UX Design"].map((d, i) => <li key={d} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-sm">{d}<Badge tone={i === 5 ? "slate" : "green"}>{i === 5 ? "Inactive" : "Active"}</Badge></li>)}</ul></Card> },
  {
    key: "submissions", label: "Task Submissions", icon: Inbox, render: () => (
      <Card className="overflow-hidden"><div className="p-4"><CardTitle>Review queue</CardTitle></div>
        <ul className="divide-y divide-slate-100">{tasks.slice(1, 5).map((t, i) => <li key={t.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"><div><p className="font-medium text-slate-800">{t.title}</p><p className="text-xs text-slate-500">Student {String.fromCharCode(65 + i)}. · {t.week}</p></div><TaskStatusBadge status={t.status === "unlocked" ? "pending_review" : t.status} /></li>)}</ul>
      </Card>
    ),
  },
  { key: "payments", label: "Payments", icon: CreditCard, render: () => <Card className="p-4"><CardTitle>Recent payments</CardTitle><ul className="mt-3 divide-y divide-slate-100">{(["success", "success", "pending", "failed"] as const).map((s, i) => <li key={i} className="flex items-center justify-between py-2.5 text-sm"><span className="text-slate-700">Student {String.fromCharCode(65 + i)}. · Enrollment</span><PaymentStatusBadge status={s} /></li>)}</ul></Card> },
  { key: "certificates", label: "Certificates", icon: Award, render: () => <Card className="p-4"><CardTitle>Certificates</CardTitle><ul className="mt-3 divide-y divide-slate-100">{(["issued", "processing", "awaiting_payment", "locked"] as const).map((s, i) => <li key={s} className="flex items-center justify-between py-2.5 text-sm"><span className="text-slate-700">Student {String.fromCharCode(65 + i)}.</span><CertificateStatusBadge status={s} /></li>)}</ul></Card> },
  { key: "settings", label: "Settings", icon: Settings, render: () => <Card className="p-5"><CardTitle>Platform settings</CardTitle><dl className="mt-3 divide-y divide-slate-100"><InfoRow label="Certificate threshold" value="50% tasks approved" /><InfoRow label="Require end date" value="Yes" /><InfoRow label="Payment required" value="Yes" /></dl></Card> },
];

function DemoButton({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  const [clicked, setClicked] = useState(false);
  return (
    <button type="button" onClick={() => setClicked(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700">
      <Icon className="h-3.5 w-3.5" />{clicked ? "Demo only" : children}
    </button>
  );
}

function TasksDemo() {
  const [filter, setFilter] = useState<"all" | TaskStatus>("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const filters: { v: "all" | TaskStatus; l: string }[] = [{ v: "all", l: "All" }, { v: "approved", l: "Approved" }, { v: "pending_review", l: "Pending" }, { v: "rejected", l: "Rejected" }];
  const list = filter === "all" ? tasks : tasks.filter((t) => t.status === filter);
  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 p-4">
        <CardTitle>My tasks</CardTitle>
        <div className="flex flex-wrap gap-1" role="group" aria-label="Filter tasks">
          {filters.map((f) => <button key={f.v} type="button" aria-pressed={filter === f.v} onClick={() => setFilter(f.v)} className={`rounded-lg px-2.5 py-1 text-xs font-medium ${filter === f.v ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{f.l}</button>)}
        </div>
      </div>
      <ul className="divide-y divide-slate-100">
        {list.map((t) => (
          <li key={t.id}>
            <button type="button" onClick={() => setOpenId(openId === t.id ? null : t.id)} aria-expanded={openId === t.id} className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm hover:bg-slate-50">
              <span><span className="block font-medium text-slate-800">{t.title}</span><span className="flex items-center gap-1 text-xs text-slate-500"><CalendarDays className="h-3 w-3" />{t.week}</span></span>
              <TaskStatusBadge status={t.status} />
            </button>
            {openId === t.id && (
              <div className="bg-slate-50 px-4 pb-4 pt-1 text-xs text-slate-600">
                {t.status === "rejected" && <p className="rounded-lg bg-red-50 p-2 text-red-700">Reviewer remark: Please handle invalid passwords and resubmit.</p>}
                {t.status === "approved" && <p className="rounded-lg bg-emerald-50 p-2 text-emerald-700">Reviewer remark: Great work — approved.</p>}
                {t.status === "pending_review" && <p>Submitted GitHub URL is waiting for review.</p>}
                {t.status === "unlocked" && <div className="flex items-center justify-between"><span>Ready to submit your GitHub/LinkedIn URL.</span><DemoButton icon={ListChecks}>Submit</DemoButton></div>}
                {t.status === "locked" && <p>Unlocks after earlier tasks are completed.</p>}
              </div>
            )}
          </li>
        ))}
        {!list.length && <li className="px-4 py-8 text-center text-sm text-slate-500">No tasks with this status.</li>}
      </ul>
    </Card>
  );
}

export function DashboardDemo({ variant = "student" }: { variant?: "student" | "admin" }) {
  const views = variant === "admin" ? adminViews : studentViews;
  const [active, setActive] = useState(views[0].key);
  const view = views.find((v) => v.key === active) ?? views[0];
  const title = variant === "admin" ? "Admin Dashboard" : "Student Dashboard";

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-2xl shadow-slate-900/10">
      <div className="flex items-center gap-1.5 border-b border-slate-200 bg-white px-4 py-2.5">
        <span className="h-3 w-3 rounded-full bg-rose-300" /><span className="h-3 w-3 rounded-full bg-amber-300" /><span className="h-3 w-3 rounded-full bg-emerald-300" />
        <span className="ml-3 truncate rounded-md bg-slate-100 px-3 py-0.5 font-mono text-[11px] text-slate-500">infovance{variant === "admin" ? "/admin" : "/dashboard"}</span>
        <span className="ml-auto rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700">Interactive demo</span>
      </div>
      <div className="flex flex-col md:flex-row">
        <nav aria-label={`${title} demo`} className="bg-[#0f172a] p-3 text-slate-300 md:w-52 md:shrink-0">
          <p className="mb-3 hidden px-2 pt-1 text-sm font-bold text-white md:block">Infovance Technology{variant === "admin" && <span className="ml-1 text-xs text-blue-300">Admin</span>}</p>
          <ul role="tablist" className="flex gap-1 overflow-x-auto md:flex-col">
            {views.map(({ key, label, icon: Icon }) => (
              <li key={key} role="presentation">
                <button type="button" role="tab" aria-selected={active === key} onClick={() => setActive(key)}
                  className={`flex w-full items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${active === key ? "bg-blue-600 text-white shadow" : "hover:bg-white/10 hover:text-white"}`}>
                  <Icon className="h-4 w-4" aria-hidden />{label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0 flex-1">
          <div className="flex h-12 items-center justify-between border-b border-slate-200 bg-white px-4">
            <p className="text-sm font-semibold text-slate-800">{view.label}</p>
            <span className="flex items-center gap-3 text-slate-400"><Bell className="h-4 w-4" /><span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-[11px] font-bold text-white">{variant === "admin" ? "AD" : "DS"}</span></span>
          </div>
          <div role="tabpanel" aria-label={view.label} className="h-[460px] overflow-y-auto p-4 sm:p-5">{view.render()}</div>
        </div>
      </div>
    </div>
  );
}
