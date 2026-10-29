import { CheckCircle2, Clock, Lock, Unlock, Upload, XCircle } from "lucide-react";
import { Badge } from "@/components/ui";
import type { CertificateStatus, InternshipStatus, PaymentStatus, TaskStatus } from "@/types";

const taskMap: Record<TaskStatus, { label: string; tone: "green" | "blue" | "amber" | "red" | "slate" | "purple"; Icon: typeof Lock }> = {
  locked: { label: "Locked", tone: "slate", Icon: Lock },
  unlocked: { label: "Unlocked", tone: "blue", Icon: Unlock },
  submitted: { label: "Submitted", tone: "purple", Icon: Upload },
  pending_review: { label: "Pending Review", tone: "amber", Icon: Clock },
  approved: { label: "Approved", tone: "green", Icon: CheckCircle2 },
  rejected: { label: "Rejected", tone: "red", Icon: XCircle },
};

export const taskStatusLabel = (s: TaskStatus) => taskMap[s].label;

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  const { label, tone, Icon } = taskMap[status];
  return <Badge tone={tone} icon={<Icon className="h-3 w-3" aria-hidden />}>{label}</Badge>;
}

export function InternshipStatusBadge({ status }: { status: InternshipStatus }) {
  const m = { active: ["Active", "green"], completed: ["Completed", "blue"], upcoming: ["Upcoming", "amber"], cancelled: ["Cancelled", "red"] } as const;
  return <Badge tone={m[status][1]}>{m[status][0]}</Badge>;
}

export const certificateStatusMeta: Record<CertificateStatus, { label: string; tone: "green" | "blue" | "amber" | "red" | "slate" }> = {
  locked: { label: "Locked", tone: "amber" },
  awaiting_payment: { label: "Awaiting Payment", tone: "blue" },
  processing: { label: "Processing", tone: "blue" },
  issued: { label: "Issued", tone: "green" },
  revoked: { label: "Revoked", tone: "red" },
};

export function CertificateStatusBadge({ status }: { status: CertificateStatus }) {
  const m = certificateStatusMeta[status];
  return <Badge tone={m.tone} icon={status === "locked" ? <Lock className="h-3 w-3" aria-hidden /> : undefined}>{m.label}</Badge>;
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const m = { success: ["Success", "green"], failed: ["Failed", "red"], pending: ["Pending", "amber"], refunded: ["Refunded", "purple"] } as const;
  return <Badge tone={m[status][1]}>{m[status][0]}</Badge>;
}
