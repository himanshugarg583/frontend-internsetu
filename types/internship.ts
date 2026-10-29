export type InternshipStatus = "active" | "completed" | "upcoming" | "cancelled";
/** Admin-facing status: "pending" = not started yet. */
export type AdminInternshipStatus = "active" | "completed" | "cancelled" | "pending";

export interface Internship {
  id: string;
  userId: string;
  domainId: string;
  internId: string;
  durationWeeks: number;
  startDate: string;
  endDate: string;
  enrolledAt: string;
  mentor: string | null;
  cancelled?: boolean;
}

export interface OfferLetter {
  id: string;
  internshipId: string;
  issuedAt: string;
  downloadedAt: string | null;
}

export interface TimelineItem {
  label: string;
  date: string;
  done: boolean;
}
