export type CertificateStatus = "locked" | "awaiting_payment" | "processing" | "issued" | "revoked";

export interface Certificate {
  id: string;
  verificationId: string;
  internshipId: string;
  holderName: string;
  domainName: string;
  internId: string;
  startDate: string;
  endDate: string;
  status: "processing" | "issued" | "revoked";
  issuedAt: string | null;
  isSample: true;
  revokedAt?: string;
  revokeReason?: string;
}

export type NotificationKind = "info" | "success" | "warning";

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  kind: NotificationKind;
  href?: string;
}

export interface Activity {
  id: string;
  text: string;
  createdAt: string;
  kind: "success" | "info" | "warning";
}
