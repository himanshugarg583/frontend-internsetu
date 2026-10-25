"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Bell, LogOut, Menu, Search, User as UserIcon } from "lucide-react";
import { navItems } from "@/data";
import { useDemoStore } from "@/store/demo-store";
import { cn, initials, timeAgo } from "@/lib/utils";
import type { User } from "@/types";

const searchIndex = [
  ...navItems.map((n) => ({ label: n.label, href: n.href, hint: "Page" })),
  { label: "Submit task", href: "/dashboard/tasks", hint: "Tasks" },
  { label: "Download offer letter", href: "/dashboard/documents", hint: "Documents" },
  { label: "Certificate", href: "/dashboard/documents", hint: "Documents" },
  { label: "Pay certificate fee", href: "/dashboard/payments", hint: "Payments" },
  { label: "Change password", href: "/dashboard/profile", hint: "Profile" },
  { label: "Explore domains", href: "/dashboard/domains", hint: "Domains" },
  { label: "Verify certificate", href: "/verify", hint: "Public" },
];

export function Avatar({ user, size = 36 }: { user: Pick<User, "fullName" | "avatarUrl">; size?: number }) {
  return user.avatarUrl ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={user.avatarUrl} alt={`${user.fullName} profile photo`} width={size} height={size} className="rounded-full object-cover" style={{ width: size, height: size }} />
  ) : (
    <span aria-hidden className="flex items-center justify-center rounded-full bg-blue-600 font-semibold text-white" style={{ width: size, height: size, fontSize: size * 0.38 }}>
      {initials(user.fullName)}
    </span>
  );
}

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

export function Header({ user, onMenu, onLogout }: { user: User; onMenu: () => void; onLogout: () => void }) {
  const router = useRouter();
  const notifications = useDemoStore((s) => s.notifications);
  const markRead = useDemoStore((s) => s.markNotificationsRead);
  const [q, setQ] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const searchRef = useOutside<HTMLDivElement>(() => setSearchOpen(false));
  const bellRef = useOutside<HTMLDivElement>(() => setBellOpen(false));
  const menuRef = useOutside<HTMLDivElement>(() => setMenuOpen(false));
  const unread = notifications.filter((n) => !n.read).length;
  const results = useMemo(() => (q.trim() ? searchIndex.filter((s) => s.label.toLowerCase().includes(q.toLowerCase())) : searchIndex.slice(0, 6)), [q]);
  const nowIso = new Date().toISOString();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6">
      <button type="button" onClick={onMenu} className="rounded-md p-2 text-slate-600 hover:bg-slate-100 lg:hidden" aria-label="Open navigation" aria-controls="sidebar">
        <Menu className="h-5 w-5" />
      </button>
      <div ref={searchRef} className="relative max-w-md flex-1">
        <label htmlFor="global-search" className="sr-only">Search dashboard</label>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
        <input
          id="global-search"
          type="search"
          placeholder="Search..."
          value={q}
          onChange={(e) => { setQ(e.target.value); setSearchOpen(true); }}
          onFocus={() => setSearchOpen(true)}
          onKeyDown={(e) => { if (e.key === "Enter" && results[0]) { router.push(results[0].href); setSearchOpen(false); setQ(""); } }}
          className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {searchOpen && (
          <ul className="absolute left-0 right-0 top-12 z-40 overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
            {results.length === 0 && <li className="px-3 py-2 text-sm text-slate-500">No results for “{q}”</li>}
            {results.map((r) => (
              <li key={r.label}>
                <Link href={r.href} onClick={() => { setSearchOpen(false); setQ(""); }} className="flex justify-between px-3 py-2 text-sm hover:bg-slate-50 focus:bg-slate-50 focus:outline-none">
                  <span>{r.label}</span><span className="text-xs text-slate-400">{r.hint}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="ml-auto flex items-center gap-1 sm:gap-3">
        <div ref={bellRef} className="relative">
          <button type="button" onClick={() => setBellOpen((o) => !o)} aria-expanded={bellOpen} aria-label={`Notifications, ${unread} unread`} className="relative rounded-full p-2 text-slate-600 hover:bg-slate-100">
            <Bell className="h-5 w-5" />
            {unread > 0 && <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">{unread}</span>}
          </button>
          {bellOpen && (
            <div className="absolute right-0 top-12 z-40 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 bg-white shadow-lg">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <span className="text-sm font-semibold">Notifications</span>
                <button type="button" className="text-xs text-blue-600 hover:underline" onClick={markRead}>Mark all read</button>
              </div>
              <ul className="max-h-80 overflow-y-auto">
                {notifications.length === 0 && <li className="px-4 py-6 text-center text-sm text-slate-500">No notifications</li>}
                {notifications.map((n) => (
                  <li key={n.id}>
                    <Link href={n.href ?? "/dashboard"} onClick={() => setBellOpen(false)} className={cn("block px-4 py-3 hover:bg-slate-50", !n.read && "bg-blue-50/50")}>
                      <p className="text-sm font-medium text-slate-800">{n.title}</p>
                      <p className="text-xs text-slate-500">{n.message}</p>
                      <p className="mt-1 text-[11px] text-slate-400">{timeAgo(n.createdAt, nowIso)}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <div ref={menuRef} className="relative">
          <button type="button" onClick={() => setMenuOpen((o) => !o)} aria-expanded={menuOpen} aria-label="Account menu" className="flex items-center gap-2 rounded-full p-1 hover:bg-slate-100 sm:rounded-lg sm:pr-3">
            <Avatar user={user} />
            <span className="hidden text-left sm:block">
              <span className="block text-sm font-semibold leading-tight text-slate-800">{user.fullName}</span>
              <span className="block text-xs text-slate-500">Student</span>
            </span>
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-12 z-40 w-48 rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
              <Link href="/dashboard/profile" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-slate-50"><UserIcon className="h-4 w-4" /> My Profile</Link>
              <button type="button" onClick={onLogout} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-slate-50"><LogOut className="h-4 w-4" /> Logout</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
