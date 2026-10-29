"use client";

import { useMemo } from "react";
import { adminApi } from "@/lib/api/endpoints";
import { accountStatusFromApi, mapCertificate, mapInternship, mapOfferLetter, mapPayment, mapStudentTask } from "@/lib/api/mappers";
import { useQuery } from "@/lib/api/query";
import { adminInternshipStatus } from "@/lib/admin-selectors";
import { computeProgress, mapEligibility, type Eligibility, type Progress } from "@/lib/selectors";
import type { AccountStatus, AdminInternshipStatus, Certificate, Internship, OfferLetter, Payment, TaskView } from "@/types";

export interface EnrollmentRow {
  internship: Internship;
  user: { id: string; fullName: string; email: string; college: string; accountStatus: AccountStatus } | undefined;
  domain: { id: string; name: string } | undefined;
  status: AdminInternshipStatus;
  tasks: TaskView[];
  progress: Progress;
  eligibility: Eligibility | null;
  offerLetter: OfferLetter | undefined;
  payments: Payment[];
  paid: boolean;
  certificate: Certificate | undefined;
}

/** Loads everything the admin drawers show for one enrollment (detail + task states + eligibility). */
export function useEnrollmentRow(id: string | null | undefined) {
  const detail = useQuery(id ? `admin:internship:${id}` : null, () => adminApi.internship(id!));
  const tasks = useQuery(id ? `admin:internship-tasks:${id}` : null, () => adminApi.internshipTasks(id!));
  const elig = useQuery(id ? `admin:internship-eligibility:${id}` : null, () => adminApi.internshipEligibility(id!));

  const data = useMemo<EnrollmentRow | undefined>(() => {
    const e = detail.data;
    if (!e) return undefined;
    const internship = mapInternship(e);
    const taskViews = (tasks.data ?? []).map((t) => mapStudentTask(t, e.id));
    const progress = computeProgress(taskViews, e.progress);
    const status = adminInternshipStatus(e.status, e.startDate);
    const payments = e.payments.map(mapPayment).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const cert = [...e.certificates].sort((a, b) => (a.status === "VALID" ? -1 : b.status === "VALID" ? 1 : 0))[0];
    return {
      internship,
      user: e.user
        ? { id: e.user.id, fullName: e.user.name, email: e.user.email, college: e.user.college ?? "", accountStatus: accountStatusFromApi(e.user.status ?? "ACTIVE", e.user.emailVerifiedAt ?? "x") }
        : undefined,
      domain: { id: e.domain.id, name: e.domain.name },
      status,
      tasks: taskViews,
      progress,
      eligibility: elig.data && status !== "cancelled" ? mapEligibility(elig.data, progress) : null,
      offerLetter: e.offerLetter ? mapOfferLetter(e) : undefined,
      payments,
      paid: payments.some((p) => p.status === "success"),
      certificate: cert
        ? mapCertificate(cert, { holderName: e.user.name, domainName: e.domain.name, internId: e.internId, startDate: internship.startDate, endDate: internship.endDate, internshipId: e.id })
        : undefined,
    };
  }, [detail.data, tasks.data, elig.data]);

  return { data, loading: detail.loading, error: detail.error };
}
