"use client";

import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/store/auth-store";
import { ToastProvider } from "@/components/ui/toast";

export function Providers({ children }: { children: ReactNode }) {
  useEffect(() => {
    void useAuth.getState().init();
  }, []);
  return <ToastProvider>{children}</ToastProvider>;
}
