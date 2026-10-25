import type { FeeBreakdown, Payment } from "@/types";

export const CERTIFICATE_BASE_FEE = 799;
export const GST_RATE = 0.18;

export function getFeeBreakdown(base = CERTIFICATE_BASE_FEE, gstRate = GST_RATE): FeeBreakdown {
  const gst = Math.round(base * gstRate * 100) / 100;
  return { base, gstRate, gst, total: Math.round((base + gst) * 100) / 100 };
}

export const paymentMethods = ["UPI", "Card", "Net Banking"] as const;

export const payments: Payment[] = [];
