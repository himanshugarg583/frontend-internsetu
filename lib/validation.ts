import { z } from "zod";

const githubRegex = /^https:\/\/(www\.)?github\.com\/[A-Za-z0-9_.-]+(\/[A-Za-z0-9_.-]+)?\/?.*$/;
const linkedinRegex = /^https:\/\/(www\.|[a-z]{2}\.)?linkedin\.com\/.+$/;

export const githubUrl = z
  .string()
  .trim()
  .min(1, "GitHub URL is required")
  .url("Enter a valid URL")
  .regex(githubRegex, "Must be a github.com repository URL (https://github.com/...)");

export const linkedinUrl = z
  .string()
  .trim()
  .min(1, "LinkedIn post URL is required")
  .url("Enter a valid URL")
  .regex(linkedinRegex, "Must be a linkedin.com URL (https://www.linkedin.com/...)");

export function submissionSchema(requires: Array<"github" | "linkedin">) {
  return z.object({
    githubUrl: requires.includes("github") ? githubUrl : z.string().optional(),
    linkedinUrl: requires.includes("linkedin") ? linkedinUrl : z.string().optional(),
    notes: z.string().max(2000, "Notes must be under 2000 characters").optional(),
  });
}
export type SubmissionFormValues = z.infer<ReturnType<typeof submissionSchema>>;

const password = z
  .string()
  .min(8, "At least 8 characters")
  .regex(/[A-Z]/, "Include an uppercase letter")
  .regex(/[0-9]/, "Include a number");

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});
export type LoginValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Enter your full name"),
    email: z.string().trim().email("Enter a valid email"),
    phone: z.string().trim().regex(/^(\+91[\s-]?)?[6-9]\d{9}$/, "Enter a valid Indian mobile number"),
    college: z.string().trim().min(2, "College is required"),
    course: z.string().trim().min(2, "Course is required"),
    year: z.string().min(1, "Select your year"),
    password,
    confirmPassword: z.string(),
    agree: z.boolean().refine((v) => v, "Please accept the terms"),
  })
  .refine((v) => v.password === v.confirmPassword, { message: "Passwords do not match", path: ["confirmPassword"] });
export type RegisterValues = z.infer<typeof registerSchema>;

export const otpSchema = z.object({ otp: z.string().regex(/^\d{6}$/, "Enter the 6-digit code") });
export type OtpValues = z.infer<typeof otpSchema>;

export const forgotSchema = z.object({ email: z.string().trim().email("Enter a valid email") });
export type ForgotValues = z.infer<typeof forgotSchema>;

export const resetSchema = z
  .object({ otp: z.string().regex(/^\d{6}$/, "Enter the 6-digit code"), password, confirmPassword: z.string() })
  .refine((v) => v.password === v.confirmPassword, { message: "Passwords do not match", path: ["confirmPassword"] });
export type ResetValues = z.infer<typeof resetSchema>;

export const changePasswordSchema = z
  .object({ currentPassword: z.string().min(1, "Current password is required"), password, confirmPassword: z.string() })
  .refine((v) => v.password === v.confirmPassword, { message: "Passwords do not match", path: ["confirmPassword"] });
export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;

export const personalSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name"),
  phone: z.string().trim().regex(/^(\+91[\s-]?)?[6-9]\d{9}$/, "Enter a valid Indian mobile number"),
  dob: z.string().min(1, "Date of birth is required"),
  gender: z.enum(["Male", "Female", "Other", "Prefer not to say"]),
  city: z.string().trim().min(2, "City is required"),
});
export type PersonalValues = z.infer<typeof personalSchema>;

export const academicSchema = z.object({
  college: z.string().trim().min(2, "College is required"),
  course: z.string().trim().min(2, "Course is required"),
  year: z.string().min(1, "Select your year"),
});
export type AcademicValues = z.infer<typeof academicSchema>;

export const enrollSchema = z.object({
  durationWeeks: z.number({ message: "Select a duration" }).int().positive("Select a duration"),
  startDate: z.string().min(1, "Choose a start date"),
});
export type EnrollValues = z.infer<typeof enrollSchema>;

export const yearOptions = ["1st Year", "2nd Year", "3rd Year", "4th Year", "5th Year", "Graduated"];
