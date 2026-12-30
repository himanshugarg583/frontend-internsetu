"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { visitorApi } from "@/lib/api/endpoints";

const VISIT_KEY = "internsetu.visit";
const HEARTBEAT_MS = 30_000;
const MAX_SECONDS = 60;

/** True once per browser tab session, so page changes do not count as new visits. */
function startsVisit() {
  try {
    if (sessionStorage.getItem(VISIT_KEY)) return false;
    sessionStorage.setItem(VISIT_KEY, "1");
    return true;
  } catch {
    return false;
  }
}

/** Records page views and the time each page is actually visible. Admin pages are not tracked. */
export function VisitorTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname.startsWith("/admin")) return;
    let viewed = false;
    let visibleSince: number | null = null;

    const flush = () => {
      if (visibleSince === null) return;
      const seconds = Math.min(MAX_SECONDS, Math.round((performance.now() - visibleSince) / 1000));
      if (seconds < 1) return;
      visibleSince = performance.now();
      visitorApi.duration(pathname, seconds);
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        flush();
        visibleSince = null;
      } else {
        visibleSince ??= performance.now();
        if (!viewed) visitorApi.pageView(pathname, startsVisit());
        viewed = true;
      }
    };

    // Deferred so React's development double-mount does not record the view twice.
    const start = setTimeout(onVisibility, 0);
    const heartbeat = setInterval(flush, HEARTBEAT_MS);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flush);
    return () => {
      clearTimeout(start);
      clearInterval(heartbeat);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [pathname]);

  return null;
}
