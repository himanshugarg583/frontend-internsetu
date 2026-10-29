export type PaymentStatus = "success" | "failed" | "pending" | "refunded";

export interface FeeBreakdown {
  base: number;
  /** GST rate as a fraction, e.g. 0.18. */
  gstRate: number;
  gst: number;
  total: number;
}

export interface Payment {
  id: string;
  transactionId: string;
  orderId: string;
  userId: string;
  internshipId?: string;
  currency: string;
  purpose: string;
  amount: number;
  base: number;
  gst: number;
  status: PaymentStatus;
  method: string;
  createdAt: string;
  paidAt?: string;
  refundedAt?: string;
}
