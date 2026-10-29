"use client";

import { useCallback, useMemo } from "react";
import { errorMessage } from "@/lib/api/client";
import { fileApi, studentApi } from "@/lib/api/endpoints";
import { mapCertificate, mapDomain, mapFee, mapInternship, mapOfferLetter } from "@/lib/api/mappers";
import { invalidate, useQuery } from "@/lib/api/query";
import { buildTimeline, getInternshipStatus } from "@/lib/selectors";
import { useAuth } from "@/store/auth-store";
import type { Result } from "./use-profile";

export const qk = {
  config: "config",
  domains: "domains:public",
  myInternships: "me:internships",
  internship: (id: string) => `me:internship:${id}`,
  tasks: (id: string) => `me:tasks:${id}`,
  payments: "me:payments",
  certificates: "me:certificates",
};

export function useConfig() {
  return useQuery(qk.config, studentApi.config);
}

/** The student's current internship: the latest active enrollment, else the latest one. */
export function useInternship() {
  const user = useAuth((s) => s.user);
  const list = useQuery(user ? `${qk.myInternships}:${user.id}` : null, studentApi.myInternships);
  const current = useMemo(() => list.data?.find((e) => e.status === "ACTIVE") ?? list.data?.[0], [list.data]);
  const detail = useQuery(current ? qk.internship(current.id) : null, () => studentApi.internship(current!.id));
  const certs = useQuery(user ? `${qk.certificates}:${user.id}` : null, studentApi.myCertificates);
  const config = useConfig();

  const enroll = useCallback(async (domainId: string, durationWeeks: number, startDate: string): Promise<Result> => {
    try {
      await studentApi.enroll(domainId, durationWeeks, startDate);
      invalidate("me:");
      return { ok: true };
    } catch (e) {
      return { ok: false, error: errorMessage(e) };
    }
  }, []);

  const downloadOfferLetter = useCallback(async (): Promise<Result> => {
    if (!current) return { ok: false, error: "No internship found." };
    try {
      await fileApi.offerLetter(current.id, current.internId);
      invalidate(qk.myInternships, qk.internship(current.id), qk.tasks(current.id));
      return { ok: true };
    } catch (e) {
      return { ok: false, error: errorMessage(e) };
    }
  }, [current]);

  return useMemo(() => {
    const loading = list.loading || (Boolean(current) && detail.loading);
    const error = list.error ?? detail.error;
    const refetch = () => void Promise.all([list.refetch(), detail.refetch()]);
    if (!current) return { internship: undefined, loading, error, refetch, enroll, downloadOfferLetter } as const;
    const internship = mapInternship(current);
    const d = detail.data;
    const domain = mapDomain(d?.domain ?? current.domain!, config.data?.allowedDurationsWeeks ?? []);
    const offerLetter = mapOfferLetter(d ?? current);
    const apiCert = certs.data?.filter((c) => c.enrollment?.id === current.id).sort((a, b) => (a.status === "VALID" ? -1 : b.status === "VALID" ? 1 : 0))[0];
    const certificate = apiCert
      ? mapCertificate(apiCert, { holderName: user?.fullName, internshipId: current.id, startDate: internship.startDate, endDate: internship.endDate })
      : undefined;
    return {
      internship,
      domain,
      offerLetter,
      certificate,
      detail: d,
      fee: d ? mapFee(d.certificate.fee) : undefined,
      status: getInternshipStatus(internship),
      timeline: buildTimeline(internship, offerLetter, certificate),
      loading,
      error,
      refetch,
      enroll,
      downloadOfferLetter,
    } as const;
  }, [list, current, detail, certs.data, config.data, user, enroll, downloadOfferLetter]);
}
