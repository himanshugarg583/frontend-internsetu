export type PaymentStatus = "success" | "failed" | "pending" | "refunded";

export interface FeeBreakdown {
  base: number;
  gstRate: number;
  gst: number;
  total: number;
}

export interface Payment {
  id: string;
  transactionId: string;
  userId: string;
  internshipId?: string;
  currency: "INR";
  purpose: string;
  amount: number;
  base: number;
  gst: number;
  status: PaymentStatus;
  method: string;
  createdAt: string;
  isDemo: true;
  refundedAt?: string;
  refundReason?: string;
}
