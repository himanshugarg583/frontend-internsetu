export type TaskStatus = "locked" | "unlocked" | "submitted" | "pending_review" | "approved" | "rejected";
export type LinkRequirement = "github" | "linkedin";
export type SubmissionStatus = "submitted" | "pending_review" | "approved" | "rejected";

export interface TaskTemplate {
  id: string;
  order: number;
  title: string;
  description: string;
  details: string[];
  requires: LinkRequirement[];
  isJoining?: boolean;
}

export interface Submission {
  id: string;
  taskId: string;
  internshipId: string;
  githubUrl?: string;
  linkedinUrl?: string;
  notes?: string;
  status: SubmissionStatus;
  submittedAt: string;
  reviewedAt?: string;
  remarks?: string;
  /** True when status was changed using the demo "mock admin" controls. */
  mockReviewed: boolean;
  attempt: number;
}

export interface TaskView extends TaskTemplate {
  status: TaskStatus;
  submission?: Submission;
}

export type TaskKind = "joining" | "domain";

export interface AdminTask extends TaskTemplate {
  type: TaskKind;
  domainId: string | null;
  active: boolean;
}
