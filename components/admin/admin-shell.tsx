"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Award, BarChart3, Bell, Briefcase, CreditCard, GraduationCap, Inbox, Layers, LayoutDashboard, ListChecks, LogOut, Menu, RotateCcw, Search, Settings, ShieldCheck, Users, X } from "lucide-react";
import { Spinner } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { Avatar } from "@/components/layout/header";
import { adminNavItems, DEMO_TODAY } from "@/data";
import { useCurrentUser } from "@/hooks/use-profile";
import { useDemoStore } from "@/store/demo-store";
import { cn, timeAgo } from "@/lib/utils";
import type { User } from "@/types";

const icons = { LayoutDashboard, Users, Layers, ListChecks, Briefcase, Inbox, CreditCard, Award, BarChart3, Settings };

const isActive = (pathname: string, href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

function useOutside<T extends HTMLElement>(onOut: () => void) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) onOut(); };
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onOut(); };
    document.addEventListener("mousedown", h);
    document.addEventListener("keydown", k);
    return () => { document.removeEventListener("mousedown", h); document.removeEventListener("keydown", k); };
  }, [onOut]);
  return ref;
}

export function AdminSidebar({ open, onClose, onLogout }: { open: boolean; onClose: () => void; onLogout: () => void }) {
  const pathname = usePathname();
  const pending = useDemoStore((s) => s.submissions.filter((x) => x.status === "pending_review" || x.status === "submitted").length);
  return (
    <>
      {open && <div className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden" onClick={onClose} aria-hidden />}
      <aside
        aria-label="Admin navigation"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#0f172a] text-slate-300 transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <Link href="/admin" className="flex items-center gap-2 text-lg font-bold text-white" onClick={onClose}>
            <GraduationCap className="h-7 w-7 text-blue-400" aria-hidden /> InternSetu
            <span className="rounded bg-blue-600/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-blue-300">Admin</span>
          </Link>
          <button type="button" className="rounded p-1 hover:bg-white/10 lg:hidden" onClick={onClose} aria-label="Close navigation"><X className="h-5 w-5" /></button>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {adminNavItems.map((item) => {
            const Icon = icons[item.icon];
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400",
                  active ? "bg-blue-600 text-white shadow" : "hover:bg-white/10 hover:text-white",
                )}
              >
                <Icon className="h-5 w-5" aria-hidden />
                <span className="flex-1">{item.label}</span>
                {item.href === "/admin/submissions" && pending > 0 && (
                  <span className="rounded-full bg-amber-500 px-1.5 text-[11px] font-semibold text-white" aria-label={`${pending} pending`}>{pending}</span>
                )}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-white/10 p-3">
          <button type="button" onClick={onLogout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-blue-400">
            <LogOut className="h-5 w-5" aria-hidden /> Logout
          </button>
        </div>
      </aside>
    </>
  );
}

export function AdminHeader({ user, onMenu, onLogout }: { user: User; onMenu: () => void; onLogout: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const notifications = useDemoStore((s) => s.adminNotifications);
  const markRead = useDemoStore((s) => s.markAdminNotificationsRead);
  const users = useDemoStore((s) => s.users);
  const internships = useDemoStore((s) => s.internships);
  const [q, setQ] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const searchRef = useOutside<HTMLDivElement>(() => setSearchOpen(false));
  const bellRef = useOutside<HTMLDivElement>(() => setBellOpen(false));
  const menuRef = useOutside<HTMLDivElement>(() => setMenuOpen(false));
  const unread = notifications.filter((n) => !n.read).length;
  const title = [...adminNavItems].reverse().find((n) => isActive(pathname, n.href))?.label ?? "Admin";

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    const pages = adminNavItems.map((n) => ({ label: n.label, href: n.href, hint: "Page" }));
    if (!term) return pages.slice(0, 6);
    const students = users
      .filter((u) => u.role !== "admin" && (u.fullName.toLowerCase().includes(term) || u.email.toLowerCase().includes(term)))
      .slice(0, 4)
      .map((u) => ({ label: u.fullName, href: `/admin/students?q=${encodeURIComponent(u.email)}`, hint: "Student" }));
    const interns = internships
      .filter((i) => i.internId.toLowerCase().includes(term))
      .slice(0, 3)
      .map((i) => ({ label: i.internId, href: `/admin/internships?q=${encodeURIComponent(i.internId)}`, hint: "Intern ID" }));
    return [...pages.filter((p) => p.label.toLowerCase().includes(term)), ...students, ...interns];
  }, [q, users, internships]);

  const go = (href: string) => { router.push(href); setSearchOpen(false); setQ(""); };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6">
      <button type="button" onClick={onMenu} className="rounded-md p-2 text-slate-600 hover:bg-slate-100 lg:hidden" aria-label="Open navigation"><Menu className="h-5 w-5" /></button>
      <p className="hidden text-lg font-semibold text-slate-900 md:block">{title}</p>
      <div ref={searchRef} className="relative ml-auto w-full max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
        <input
          type="search"
          value={q}
          onChange={(e) => { setQ(e.target.value); setSearchOpen(true); }}
          onFocus={() => setSearchOpen(true)}
          onKeyDown={(e) => { if (e.key === "Enter" && results[0]) go(results[0].href); }}
          placeholder="Search pages, students, Intern IDs…"
          aria-label="Global admin search"
          className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {searchOpen && (
          <ul className="absolute left-0 right-0 top-12 z-40 max-h-80 overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
            {results.length === 0 ? <li className="px-3 py-2 text-sm text-slate-500">No matches</li> : results.map((r) => (
              <li key={`${r.hint}-${r.href}-${r.label}`}>
                <button type="button" onClick={() => go(r.href)} className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-slate-50 focus:bg-slate-50 focus:outline-none">
                  <span className="text-slate-800">{r.label}</span><span className="text-xs text-slate-400">{r.hint}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div ref={bellRef} className="relative">
        <button type="button" onClick={() => setBellOpen((o) => !o)} className="relative rounded-full p-2 text-slate-600 hover:bg-slate-100" aria-label={`Notifications, ${unread} unread`} aria-expanded={bellOpen}>
          <Bell className="h-5 w-5" />
          {unread > 0 && <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">{unread}</span>}
        </button>
        {bellOpen && (
          <div className="absolute right-0 top-12 z-40 w-80 rounded-lg border border-slate-200 bg-white shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <p className="text-sm font-semibold">Notifications</p>
              <button type="button" onClick={markRead} className="text-xs text-blue-600 hover:underline">Mark all read</button>
            </div>
            <ul className="max-h-80 overflow-y-auto">
              {notifications.map((n) => (
                <li key={n.id}>
                  <Link href={n.href ?? "/admin"} onClick={() => setBellOpen(false)} className={cn("block px-4 py-3 hover:bg-slate-50", !n.read && "bg-blue-50/50")}>
                    <p className="text-sm font-medium text-slate-800">{n.title}</p>
                    <p className="text-xs text-slate-500">{n.message}</p>
                    <p className="mt-1 text-[11px] text-slate-400">{timeAgo(n.createdAt, DEMO_TODAY)}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <div ref={menuRef} className="relative">
        <button type="button" onClick={() => setMenuOpen((o) => !o)} className="flex items-center gap-2 rounded-full p-0.5 hover:ring-2 hover:ring-slate-200" aria-label="Admin profile menu" aria-expanded={menuOpen}>
          <Avatar user={user} size={36} />
        </button>
        {menuOpen && (
          <div className="absolute right-0 top-12 z-40 w-56 rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
            <div className="border-b border-slate-100 px-4 py-3">
              <p className="truncate text-sm font-semibold text-slate-900">{user.fullName}</p>
              <p className="truncate text-xs text-slate-500">{user.email}</p>
              <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-blue-600"><ShieldCheck className="h-3 w-3" aria-hidden /> Administrator (demo)</p>
            </div>
            <Link href="/admin/settings" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"><Settings className="h-4 w-4" aria-hidden /> Settings</Link>
            <button type="button" onClick={onLogout} className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"><LogOut className="h-4 w-4" aria-hidden /> Logout</button>
          </div>
        )}
      </div>
    </header>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const toast = useToast();
  const hydrated = useDemoStore((s) => s.hydrated);
  const logout = useDemoStore((s) => s.logout);
  const resetDemo = useDemoStore((s) => s.resetDemo);
  const user = useCurrentUser();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!hydrated) return;
    if (!user) router.replace("/login");
    else if (user.role !== "admin") router.replace("/dashboard");
  }, [hydrated, user, router]);

  if (!hydrated || !user || user.role !== "admin") return <Spinner label="Loading admin dashboard" />;

  const handleLogout = () => {
    logout();
    toast("Logged out of demo admin session.", "info");
    router.push("/login");
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[70] focus:rounded focus:bg-white focus:px-3 focus:py-2 focus:shadow">Skip to content</a>
      <AdminSidebar open={open} onClose={() => setOpen(false)} onLogout={handleLogout} />
      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader user={user} onMenu={() => setOpen(true)} onLogout={handleLogout} />
        <div className="flex flex-wrap items-center justify-between gap-2 bg-amber-50 px-4 py-1.5 text-xs text-amber-800 sm:px-6">
          <span>Admin demo mode · local mock data only · UI-level role check is not real security</span>
          <button type="button" className="inline-flex items-center gap-1 font-medium hover:underline" onClick={() => { resetDemo(); toast("Demo data reset.", "info"); }}>
            <RotateCcw className="h-3 w-3" aria-hidden /> Reset demo data
          </button>
        </div>
        <main id="main" className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
