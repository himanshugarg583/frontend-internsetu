"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LayoutDashboard, Menu, X } from "lucide-react";
import { useAuth } from "@/store/auth-store";
import { publicNav, siteConfig } from "@/data/site";
import { Logo } from "./Logo";

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const status = useAuth((s) => s.status);
  const role = useAuth((s) => s.user?.role);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const close = () => setOpen(false);
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const home = role === "admin" ? siteConfig.routes.admin : siteConfig.routes.dashboard;

  const auth =
    status === "authenticated" ? (
      <Link href={home} onClick={close} className="btn-primary"><LayoutDashboard className="h-4 w-4" aria-hidden />Dashboard</Link>
    ) : (
      <>
        <Link href={siteConfig.routes.login} onClick={close} className="btn-secondary">Login</Link>
        <Link href={siteConfig.routes.signup} onClick={close} className="btn-primary">Sign Up</Link>
      </>
    );

  return (
    <header className={`sticky top-0 z-50 border-b bg-white/90 backdrop-blur-md transition-shadow ${scrolled ? "border-slate-200 shadow-sm" : "border-transparent"}`}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />
        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {publicNav.map((l) => {
              const active = isActive(l.href);
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative rounded-lg px-3 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-indigo-600 ${active ? "text-indigo-700" : "text-slate-600 hover:text-slate-900"}`}
                  >
                    {l.label}
                    {active && <span aria-hidden className="absolute inset-x-3 -bottom-[13px] h-0.5 rounded-full bg-indigo-600" />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="hidden items-center gap-2 lg:flex">{auth}</div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-nav"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-600 lg:hidden"
        >
          {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
        </button>
      </div>
      {open && (
        <div id="mobile-nav" className="border-t border-slate-200 bg-white px-4 pb-5 pt-2 shadow-lg lg:hidden">
          <nav aria-label="Mobile">
            <ul>
              {publicNav.map((l) => {
                const active = isActive(l.href);
                return (
                  <li key={l.href}>
                    <Link href={l.href} onClick={close} aria-current={active ? "page" : undefined} className={`block rounded-lg px-3 py-3 font-medium ${active ? "bg-indigo-50 text-indigo-700" : "text-slate-700 hover:bg-slate-50"}`}>{l.label}</Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="mt-3 grid grid-cols-2 gap-2 [&>a]:justify-center">{auth}</div>
        </div>
      )}
    </header>
  );
}
