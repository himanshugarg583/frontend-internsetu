export type AccountStatus = "active" | "pending_verification" | "suspended";
export type UserRole = "student" | "admin";
export type Gender = "Male" | "Female" | "Other" | "Prefer not to say";

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  college: string;
  course: string;
  year: string;
  dob: string;
  gender: Gender;
  city: string;
  emailVerified: boolean;
  accountStatus: AccountStatus;
  role: UserRole;
  avatarUrl: string | null;
  joinedAt: string;
}
