"use client";

import { useCallback } from "react";
import { authApi, studentApi } from "@/lib/api/endpoints";
import { errorMessage } from "@/lib/api/client";
import { mapUser, normalizePhone, setLocalAvatar } from "@/lib/api/mappers";
import { useAuth } from "@/store/auth-store";
import type { User } from "@/types";

export type Result = { ok: true } | { ok: false; error: string };

export function useCurrentUser() {
  return useAuth((s) => s.user);
}

type ProfilePatch = Partial<Pick<User, "fullName" | "phone" | "college" | "course" | "year" | "dob" | "gender" | "city" | "avatarUrl">>;

export function useProfile() {
  const user = useCurrentUser();
  const setUser = useAuth((s) => s.setUser);
  const logout = useAuth((s) => s.logout);
  const clear = useAuth((s) => s.clear);

  const updateProfile = useCallback(
    async (patch: ProfilePatch): Promise<Result> => {
      if (!user) return { ok: false, error: "Not signed in." };
      if ("avatarUrl" in patch) setLocalAvatar(user.id, patch.avatarUrl ?? null);
      const body: Parameters<typeof studentApi.updateMe>[0] = {};
      if (patch.fullName !== undefined) body.name = patch.fullName;
      if (patch.phone !== undefined) body.phone = normalizePhone(patch.phone);
      if (patch.college !== undefined) body.college = patch.college;
      if (patch.course !== undefined) body.course = patch.course;
      if (patch.year !== undefined) body.academicYear = patch.year;
      if (patch.dob !== undefined) body.dob = patch.dob || null;
      if (patch.gender !== undefined) body.gender = patch.gender;
      if (patch.city !== undefined) body.city = patch.city || null;
      try {
        const updated = Object.keys(body).length ? mapUser(await studentApi.updateMe(body)) : { ...user, avatarUrl: patch.avatarUrl ?? null };
        setUser({ ...updated, avatarUrl: "avatarUrl" in patch ? (patch.avatarUrl ?? null) : updated.avatarUrl });
        return { ok: true };
      } catch (e) {
        return { ok: false, error: errorMessage(e) };
      }
    },
    [user, setUser],
  );

  /** On success the server revokes all sessions, so the caller should send the user to /login. */
  const changePassword = useCallback(
    async (current: string, next: string): Promise<Result> => {
      try {
        await authApi.changePassword(current, next);
        clear();
        return { ok: true };
      } catch (e) {
        return { ok: false, error: errorMessage(e) };
      }
    },
    [clear],
  );

  return { user, updateProfile, changePassword, logout };
}
