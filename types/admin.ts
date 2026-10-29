export interface NotificationPreferences {
  emailOnRegistration: boolean;
  emailOnSubmissionReview: boolean;
  emailOnPayment: boolean;
  emailOnCertificate: boolean;
  adminDigest: boolean;
}

export interface PlatformSettings {
  platformName: string;
  supportEmail: string;
  supportPhone: string;
  notifications: NotificationPreferences;
  /** Fees/GST and rules are configured on the server and are read-only here. */
  readOnly: {
    certificateFee: number;
    gstRate: number;
    gstAmount: number;
    totalFee: number;
    currency: string;
    allowedDurationsWeeks: number[];
    certificateMinProgress: number;
  };
}
