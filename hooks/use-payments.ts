"use client";

import { useMemo } from "react";
import { getFeeBreakdown } from "@/data";
import { useDemoStore } from "@/store/demo-store";
import { computeCertificateStatus, computeEligibility } from "@/lib/selectors";
import { useCurrentUser } from "./use-profile";
import { useInternship } from "./use-internship";
import { useTasks } from "./use-tasks";

export function usePayments() {
  const user = useCurrentUser();
  const { internship, certificate } = useInternship();
  const { progress } = useTasks();
  const allPayments = useDemoStore((s) => s.payments);
  const demoEndReached = useDemoStore((s) => s.demoEndReached);
  const setDemoEndReached = useDemoStore((s) => s.setDemoEndReached);
  const payDemo = useDemoStore((s) => s.payDemo);

  return useMemo(() => {
    const payments = allPayments.filter((p) => p.userId === user?.id);
    const paid = payments.some((p) => p.status === "success");
    const fee = getFeeBreakdown();
    const eligibility = internship ? computeEligibility(progress, internship, demoEndReached) : null;
    const certificateStatus = eligibility ? computeCertificateStatus(eligibility, certificate, paid) : "locked";
    return { payments, paid, fee, eligibility, certificateStatus, certificate, internship, demoEndReached, setDemoEndReached, payDemo };
  }, [allPayments, user, internship, progress, demoEndReached, certificate, setDemoEndReached, payDemo]);
}
