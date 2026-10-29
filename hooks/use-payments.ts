"use client";

import { useCallback, useMemo } from "react";
import { ApiError, errorMessage } from "@/lib/api/client";
import { fileApi, studentApi } from "@/lib/api/endpoints";
import { mapFee, mapPayment } from "@/lib/api/mappers";
import { invalidate, useQuery } from "@/lib/api/query";
import { openRazorpayCheckout } from "@/lib/razorpay";
import { computeCertificateStatus, mapEligibility } from "@/lib/selectors";
import { useAuth } from "@/store/auth-store";
import { qk, useConfig, useInternship } from "./use-internship";
import type { Result } from "./use-profile";
import { useTasks } from "./use-tasks";
import type { Payment } from "@/types";

export function usePayments() {
  const user = useAuth((s) => s.user);
  const { internship, certificate, detail, fee: enrollmentFee, loading: internshipLoading, error: internshipError } = useInternship();
  const { progress } = useTasks();
  const config = useConfig();
  const list = useQuery(user ? `${qk.payments}:${user.id}` : null, studentApi.myPayments);

  /** Creates a Razorpay order, opens Checkout and verifies the signature server-side. */
  const pay = useCallback(async (): Promise<Result> => {
    if (!internship) return { ok: false, error: "Internship not found." };
    try {
      const order = await studentApi.createPaymentOrder(internship.id);
      const outcome = await openRazorpayCheckout({
        key: order.keyId,
        amount: order.amountPaise,
        currency: order.currency,
        order_id: order.orderId,
        name: "Infovance Technology",
        description: "Internship Certificate Fee",
        prefill: { name: user?.fullName, email: user?.email, contact: user?.phone || undefined },
        theme: { color: "#2563eb" },
      });
      if (outcome.status === "dismissed") return { ok: false, error: "Payment was cancelled." };
      if (outcome.status === "failed") return { ok: false, error: outcome.message };
      await studentApi.verifyPayment(outcome.response);
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e instanceof ApiError && e.code === "CONFIGURATION_ERROR" ? "Payments are temporarily unavailable." : errorMessage(e) };
    } finally {
      invalidate(qk.payments, qk.certificates, qk.myInternships, ...(internship ? [qk.internship(internship.id)] : []));
    }
  }, [internship, user]);

  const downloadReceipt = useCallback(async (p: Payment): Promise<Result> => {
    try {
      await fileApi.receipt(p.id, p.orderId);
      return { ok: true };
    } catch (e) {
      return { ok: false, error: errorMessage(e) };
    }
  }, []);

  return useMemo(() => {
    const payments = (list.data ?? []).filter((p) => !internship || p.enrollmentId === internship.id).map(mapPayment);
    const paid = payments.some((p) => p.status === "success");
    const fee = enrollmentFee ?? (config.data ? mapFee(config.data.fee) : { base: 0, gst: 0, total: 0, gstRate: 0 });
    const eligibility = internship && detail ? mapEligibility(detail.certificate, progress, Boolean(internship.cancelled)) : null;
    const certificateStatus = eligibility ? computeCertificateStatus(eligibility, certificate, paid) : "locked";
    return {
      payments,
      paid,
      fee,
      eligibility,
      certificateStatus,
      certificate,
      internship,
      pay,
      downloadReceipt,
      loading: internshipLoading || list.loading,
      error: internshipError ?? list.error,
    };
  }, [list, internship, detail, progress, certificate, enrollmentFee, config.data, pay, downloadReceipt, internshipLoading, internshipError]);
}
