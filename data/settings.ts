import type { PlatformSettings } from "@/types";
import { CERTIFICATE_BASE_FEE, GST_RATE } from "./payments";

export const defaultPlatformSettings: PlatformSettings = {
  platformName: "InternSetu",
  supportEmail: "support@internsetu.in",
  supportPhone: "+91 80 4567 8900",
  address: "4th Floor, Tech Park, Outer Ring Road, Bengaluru 560103",
  currency: "INR",
  certificateFee: CERTIFICATE_BASE_FEE,
  gstEnabled: true,
  gstRate: GST_RATE * 100,
  notifications: { newSubmission: true, paymentUpdates: true, newRegistration: false, weeklyReport: true },
};
