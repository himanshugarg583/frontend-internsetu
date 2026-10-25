"use client";

import { useEffect, type ReactNode } from "react";
import { useDemoStore } from "@/store/demo-store";
import { ToastProvider } from "@/components/ui/toast";

export function Providers({ children }: { children: ReactNode }) {
  useEffect(() => {
    void useDemoStore.persist.rehydrate();
  }, []);
  return <ToastProvider>{children}</ToastProvider>;
}
