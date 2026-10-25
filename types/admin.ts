export interface NotificationPreferences {
  newSubmission: boolean;
  paymentUpdates: boolean;
  newRegistration: boolean;
  weeklyReport: boolean;
}

export interface PlatformSettings {
  platformName: string;
  supportEmail: string;
  supportPhone: string;
  address: string;
  currency: "INR";
  certificateFee: number;
  gstEnabled: boolean;
  gstRate: number;
  notifications: NotificationPreferences;
}
