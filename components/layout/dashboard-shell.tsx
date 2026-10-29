"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Spinner } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { useAuth } from "@/store/auth-store";
import { Header } from "./header";
import { Sidebar } from "./sidebar";

export function DashboardShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const toast = useToast();
  const status = useAuth((s) => s.status);
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);
  const [open, setOpen] = useState(false);
  const ready = status === "authenticated" || status === "anonymous";

  useEffect(() => {
    if (ready && !user) router.replace("/login");
    else if (ready && user?.role === "admin") router.replace("/admin");
  }, [ready, user, router]);

  if (!ready || !user || user.role === "admin") return <Spinner label="Loading dashboard" />;

  const handleLogout = async () => {
    await logout();
    toast("You have been logged out.", "info");
    router.push("/login");
  };

  return (
    <div className="flex min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[70] focus:rounded focus:bg-white focus:px-3 focus:py-2 focus:shadow">Skip to content</a>
      <Sidebar open={open} onClose={() => setOpen(false)} onLogout={() => void handleLogout()} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header user={user} onMenu={() => setOpen(true)} onLogout={() => void handleLogout()} />
        <main id="main" className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
