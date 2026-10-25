"use client";

import { useMemo } from "react";
import { useDemoStore } from "@/store/demo-store";

export function useCurrentUser() {
  const users = useDemoStore((s) => s.users);
  const id = useDemoStore((s) => s.currentUserId);
  return useMemo(() => users.find((u) => u.id === id) ?? null, [users, id]);
}

export function useProfile() {
  const user = useCurrentUser();
  const updateProfile = useDemoStore((s) => s.updateProfile);
  const changePassword = useDemoStore((s) => s.changePassword);
  const logout = useDemoStore((s) => s.logout);
  return { user, updateProfile, changePassword, logout };
}
