"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { adminApi } from "@/lib/api/endpoints";
import { useQuery } from "@/lib/api/query";
import { useAuth } from "@/store/auth-store";
import type { AppNotification } from "@/types";
import { useDashboard } from "./use-dashboard";

/** The API has no notifications resource; notifications are derived from live data and read-state is kept locally. */
const readKey = (userId: string) => `internsetu.notifications.readAt.${userId}`;
const listeners = new Set<() => void>();

function useReadAt(userId: string | undefined) {
  const readAt = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => (userId ? (window.localStorage.getItem(readKey(userId)) ?? "") : ""),
    () => "",
  );
  const markRead = useCallback(() => {
    if (!userId) return;
    window.localStorage.setItem(readKey(userId), new Date().toISOString());
    listeners.forEach((l) => l());
  }, [userId]);
  return { readAt, markRead };
}

export function useStudentNotifications() {
  const userId = useAuth((s) => s.user?.id);
  const d = useDashboard();
  const { readAt, markRead } = useReadAt(userId);
  const notifications = useMemo<AppNotification[]>(() => {
    const items = d.activity.slice(0, 8).map((a) => ({
      id: a.id,
      title: a.text,
      message: a.kind === "warning" ? "Action may be required." : "Internship update.",
      createdAt: a.createdAt,
      kind: a.kind,
      href: a.id.startsWith("act_pay") ? "/dashboard/payments" : a.id.startsWith("act_cert") || a.id === "act_offer" ? "/dashboard/documents" : a.id === "act_enroll" ? "/dashboard/internship" : "/dashboard/tasks",
      read: Boolean(readAt) && a.createdAt <= readAt,
    }));
    return items;
  }, [d.activity, readAt]);
  return { notifications, markRead };
}

const activityHref = (type: string) =>
  type.startsWith("SUBMISSION") ? "/admin/submissions" : type.startsWith("PAYMENT") ? "/admin/payments" : type.startsWith("CERTIFICATE") ? "/admin/certificates" : type === "ENROLLMENT" ? "/admin/internships" : "/admin/students";

export function useAdminNotifications() {
  const userId = useAuth((s) => s.user?.id);
  const q = useQuery("admin:activity:10", () => adminApi.activity(10));
  const { readAt, markRead } = useReadAt(userId);
  const notifications = useMemo<AppNotification[]>(
    () =>
      (q.data ?? []).map((a) => ({
        id: `${a.type}-${a.id}`,
        title: a.type.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase()),
        message: a.message,
        createdAt: a.at,
        kind: /FAILED|REJECTED|REVOKED|REFUNDED/.test(a.type) ? "warning" : /PAID|APPROVED|ISSUED/.test(a.type) ? "success" : "info",
        href: activityHref(a.type),
        read: Boolean(readAt) && a.at <= readAt,
      })),
    [q.data, readAt],
  );
  return { notifications, markRead };
}
