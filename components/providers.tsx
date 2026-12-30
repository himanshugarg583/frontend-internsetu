"use client";

import { Suspense, useEffect, type ReactNode } from "react";
import { useAuth } from "@/store/auth-store";
import { ToastProvider } from "@/components/ui/toast";
import { VisitorTracker } from "@/components/visitor-tracker";

export function Providers({ children }: { children: ReactNode }) {
  useEffect(() => {
    void useAuth.getState().init();
  }, []);
  return (
    <ToastProvider>
      {children}
      {/* usePathname suspends on routes with dynamic params. */}
      <Suspense fallback={null}><VisitorTracker /></Suspense>
    </ToastProvider>
  );
}
