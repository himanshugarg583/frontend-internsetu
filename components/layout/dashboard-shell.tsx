"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import { Spinner } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { useCurrentUser } from "@/hooks/use-profile";
import { useDemoStore } from "@/store/demo-store";
import { Header } from "./header";
import { Sidebar } from "./sidebar";

export function DashboardShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const toast = useToast();
  const hydrated = useDemoStore((s) => s.hydrated);
  const logout = useDemoStore((s) => s.logout);
  const resetDemo = useDemoStore((s) => s.resetDemo);
  const user = useCurrentUser();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (hydrated && !user) router.replace("/login");
    else if (hydrated && user?.role === "admin") router.replace("/admin");
  }, [hydrated, user, router]);

  if (!hydrated || !user || user.role === "admin") return <Spinner label="Loading dashboard" />;

  const handleLogout = () => {
    logout();
    toast("Logged out of demo session.", "info");
    router.push("/login");
  };

  return (
    <div className="flex min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[70] focus:rounded focus:bg-white focus:px-3 focus:py-2 focus:shadow">Skip to content</a>
      <Sidebar open={open} onClose={() => setOpen(false)} onLogout={handleLogout} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header user={user} onMenu={() => setOpen(true)} onLogout={handleLogout} />
        <div className="flex flex-wrap items-center justify-between gap-2 bg-amber-50 px-4 py-1.5 text-xs text-amber-800 sm:px-6">
          <span>Demo mode · all data is local mock data · no backend connected</span>
          <button type="button" className="inline-flex items-center gap-1 font-medium hover:underline" onClick={() => { resetDemo(); toast("Demo data reset.", "info"); }}>
            <RotateCcw className="h-3 w-3" aria-hidden /> Reset demo data
          </button>
        </div>
        <main id="main" className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
