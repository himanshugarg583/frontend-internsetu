"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Briefcase, CreditCard, FileText, GraduationCap, LayoutDashboard, ListChecks, LogOut, User, X } from "lucide-react";
import { navItems } from "@/lib/nav";
import { cn } from "@/lib/utils";

const icons = { LayoutDashboard, Briefcase, ListChecks, FileText, CreditCard, User };

export function Sidebar({ open, onClose, onLogout }: { open: boolean; onClose: () => void; onLogout: () => void }) {
  const pathname = usePathname();
  return (
    <>
      {open && <div className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden" onClick={onClose} aria-hidden />}
      <aside
        id="sidebar"
        aria-label="Main navigation"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#0f172a] text-slate-300 transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <Link href="/dashboard" className="flex items-center gap-2 text-lg font-bold text-white" onClick={onClose}>
            <GraduationCap className="h-7 w-7 text-blue-400" aria-hidden /> InternSetu
          </Link>
          <button type="button" className="rounded p-1 hover:bg-white/10 lg:hidden" onClick={onClose} aria-label="Close navigation"><X className="h-5 w-5" /></button>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-4">
          {navItems.map((item) => {
            const Icon = icons[item.icon];
            const active = item.href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(item.href);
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
                {item.label}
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
