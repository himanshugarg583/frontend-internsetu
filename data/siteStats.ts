export interface SiteStat {
  label: string;
  value: number;
  suffix?: string;
  description: string;
}

/** Illustrative demo values — not real company statistics. */
export const siteStats: SiteStat[] = [
  { label: "Internship Domains", value: 14, description: "Demo catalogue across tech and design" },
  { label: "Practical Learning", value: 100, suffix: "%", description: "Task-based, hands-on assignments" },
  { label: "Progress Tracking", value: 3, suffix: " states", description: "Pending, approved and rejected reviews" },
  { label: "Digital Documents", value: 3, suffix: " types", description: "Offer letter, payments, certificate" },
];
