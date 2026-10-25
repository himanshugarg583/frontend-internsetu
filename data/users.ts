import type { User } from "@/types";

export const DEMO_CREDENTIALS = {
  email: "rahulsharma@example.com",
  password: "Demo@1234",
} as const;

export const DEMO_OTP = "123456";

export const users: User[] = [
  {
    id: "usr_001",
    fullName: "Rahul Sharma",
    email: DEMO_CREDENTIALS.email,
    phone: "+91 9876543210",
    dob: "2003-03-12",
    gender: "Male",
    college: "Delhi Technological University",
    course: "B.Tech Computer Science",
    year: "3rd Year",
    city: "New Delhi",
    emailVerified: true,
    accountStatus: "active",
    role: "student",
    avatarUrl: null,
    demoPassword: DEMO_CREDENTIALS.password,
    joinedAt: "2026-08-06T10:15:00+05:30",
  },
];

export const currentUser = users[0];
