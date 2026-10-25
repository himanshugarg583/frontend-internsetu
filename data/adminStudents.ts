import type { Certificate, Gender, Internship, OfferLetter, Payment, Submission, User } from "@/types";
import { addMonths } from "@/lib/utils";
import { DEMO_TODAY, CERTIFICATE_TASK_THRESHOLD } from "./dashboard";
import { getDomainById } from "./domains";
import { getFeeBreakdown } from "./payments";
import { getTaskTemplates } from "./tasks";

/**
 * Deterministic demo cohort used by the Admin Dashboard.
 * Every admin record (students, enrollments, submissions, payments, certificates)
 * is generated here once so that counts, charts and reports stay internally consistent.
 */

type Profile = [name: string, gender: Gender, college: string, course: string, city: string, domainId: string | null];

const profiles: Profile[] = [
  ["Ananya Iyer", "Female", "Anna University", "B.E. Computer Science", "Chennai", "web-development"],
  ["Arjun Mehta", "Male", "NIT Trichy", "B.Tech Information Technology", "Tiruchirappalli", "data-science"],
  ["Sneha Kulkarni", "Female", "COEP Technological University", "B.Tech Computer Engineering", "Pune", "ui-ux"],
  ["Rohan Gupta", "Male", "Delhi Technological University", "B.Tech Software Engineering", "New Delhi", "web-development"],
  ["Kavya Reddy", "Female", "JNTU Hyderabad", "B.Tech ECE", "Hyderabad", "iot"],
  ["Aditya Singh", "Male", "IIIT Allahabad", "B.Tech IT", "Prayagraj", "ai-ml"],
  ["Ishita Banerjee", "Female", "Jadavpur University", "B.E. Electrical", "Kolkata", "power-systems"],
  ["Vikram Nair", "Male", "CUSAT", "B.Tech Mechanical", "Kochi", "robotics"],
  ["Pooja Sharma", "Female", "Amity University", "MBA Marketing", "Noida", "digital-marketing"],
  ["Karan Malhotra", "Male", "Chandigarh University", "BCA", "Mohali", null],
  ["Meera Joshi", "Female", "MIT World Peace University", "B.Tech CSE", "Pune", "python"],
  ["Siddharth Rao", "Male", "RV College of Engineering", "B.E. ISE", "Bengaluru", "cloud-computing"],
  ["Neha Agarwal", "Female", "Banasthali Vidyapith", "B.Tech CSE", "Jaipur", "data-science"],
  ["Rahul Verma", "Male", "VIT Vellore", "B.Tech CSE", "Vellore", "web-development"],
  ["Divya Pillai", "Female", "SRM Institute of Science and Technology", "B.Tech ECE", "Chennai", "embedded-systems"],
  ["Harsh Patel", "Male", "Nirma University", "B.Tech Mechanical", "Ahmedabad", "solidworks"],
  ["Riya Kapoor", "Female", "Symbiosis Institute of Business Management", "MBA HR", "Pune", "human-resources"],
  ["Aman Chauhan", "Male", "Thapar Institute of Engineering", "B.E. Computer", "Patiala", "cyber-security"],
  ["Tanvi Deshmukh", "Female", "VJTI Mumbai", "B.Tech IT", "Mumbai", "ui-ux"],
  ["Nikhil Saxena", "Male", "AKTU Lucknow", "B.Tech CSE", "Lucknow", null],
  ["Shreya Ghosh", "Female", "KIIT University", "B.Tech CSE", "Bhubaneswar", "ai-ml"],
  ["Manish Yadav", "Male", "BIT Mesra", "B.Tech EEE", "Ranchi", "vlsi"],
  ["Priyanka Das", "Female", "Christ University", "BBA", "Bengaluru", "finance"],
  ["Abhishek Kumar", "Male", "NIT Patna", "B.Tech CSE", "Patna", "devops"],
  ["Sanya Arora", "Female", "IP University", "B.Tech IT", "New Delhi", "web-development"],
  ["Yash Thakur", "Male", "LPU Phagwara", "B.Tech CSE", "Phagwara", "android"],
  ["Aditi Mishra", "Female", "BHU Varanasi", "MBA Business Analytics", "Varanasi", "business-analytics"],
  ["Kunal Bhatt", "Male", "DDU Nadiad", "B.Tech IT", "Nadiad", "python"],
  ["Lakshmi Menon", "Female", "College of Engineering Trivandrum", "B.Tech Civil", "Thiruvananthapuram", "structural-basics"],
  ["Varun Joshi", "Male", "Manipal Institute of Technology", "B.Tech CSE", "Manipal", null],
  ["Nisha Rawat", "Female", "Graphic Era University", "B.Tech CSE", "Dehradun", "data-science"],
  ["Gaurav Tiwari", "Male", "MANIT Bhopal", "B.Tech ECE", "Bhopal", "iot"],
  ["Simran Kaur", "Female", "Punjab Engineering College", "B.Tech CSE", "Chandigarh", "web-development"],
  ["Deepak Choudhary", "Male", "MNIT Jaipur", "B.Tech Mechanical", "Jaipur", "cad-cam"],
  ["Anjali Verma", "Female", "IIM Indore (IPM)", "IPM Management", "Indore", "digital-marketing"],
  ["Rajat Sinha", "Male", "PES University", "B.Tech CSE", "Bengaluru", "power-bi"],
  ["Bhavna Shetty", "Female", "NMAM Institute of Technology", "B.E. CSE", "Udupi", "excel"],
  ["Mohit Jain", "Male", "SVNIT Surat", "B.Tech CSE", "Surat", "ai-ml"],
  ["Zoya Khan", "Female", "Jamia Millia Islamia", "B.Tech CSE", "New Delhi", null],
  ["Tushar Pandey", "Male", "KNIT Sultanpur", "B.Tech EE", "Sultanpur", "web-development"],
];

const years = ["2nd Year", "3rd Year", "4th Year", "Final Year"];
const durationsCycle = [3, 2, 1, 3, 6, 2, 3, 1];

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const DAY = 86_400_000;
const iso = (ms: number) => new Date(ms).toISOString();
const dateOnly = (ms: number) => new Date(ms + 5.5 * 3600_000).toISOString().slice(0, 10);
const slug = (name: string) => name.toLowerCase().replace(/[^a-z]+/g, "");

function buildCohort() {
  const rand = mulberry32(20261024);
  const today = new Date(DEMO_TODAY).getTime();
  const firstJoin = new Date("2026-03-02T10:00:00+05:30").getTime();
  const span = new Date("2026-10-21T10:00:00+05:30").getTime() - firstJoin;

  const users: User[] = [];
  const internships: Internship[] = [];
  const offerLetters: OfferLetter[] = [];
  const submissions: Submission[] = [];
  const payments: Payment[] = [];
  const certificates: Certificate[] = [];
  const fee = getFeeBreakdown();

  profiles.forEach(([fullName, gender, college, course, city, domainId], i) => {
    const n = String(i + 101);
    const userId = `usr_${n}`;
    const joinedMs = firstJoin + Math.round((span * i) / profiles.length) + Math.round(rand() * 3 * DAY);
    const handle = slug(fullName);
    const accountStatus = i === 9 || i === 29 ? "pending_verification" : i === 17 || i === 33 ? "suspended" : "active";
    users.push({
      id: userId,
      fullName,
      email: `${handle}${i % 3 === 0 ? "" : i}@example.com`,
      phone: `+91 9${String(810000000 + i * 1234567).slice(0, 9)}`,
      dob: `200${2 + (i % 4)}-0${1 + (i % 9)}-1${i % 9}`,
      gender,
      college,
      course,
      year: years[i % years.length],
      city,
      emailVerified: accountStatus !== "pending_verification",
      accountStatus,
      role: "student",
      avatarUrl: null,
      demoPassword: "Demo@1234",
      joinedAt: iso(joinedMs),
    });

    const domain = domainId ? getDomainById(domainId) : undefined;
    if (!domain || accountStatus === "pending_verification") return;

    const durationMonths = durationsCycle[i % durationsCycle.length];
    const enrolledMs = joinedMs + DAY + Math.round(rand() * DAY);
    const startDate = dateOnly(enrolledMs + 2 * DAY + Math.round(rand() * 3) * DAY);
    const endDate = addMonths(startDate, durationMonths);
    const startMs = new Date(`${startDate}T09:00:00+05:30`).getTime();
    const endMs = new Date(`${endDate}T00:00:00+05:30`).getTime();
    const internshipId = `int_${n}`;
    const cancelled = i === 12 || i === 26;
    const internId = `ISX-${startDate.slice(0, 4)}-${domain.code}-${String(100000 + Math.floor(rand() * 899999)).slice(0, 6)}`;

    internships.push({
      id: internshipId,
      userId,
      domainId: domain.id,
      internId,
      durationMonths,
      startDate,
      endDate,
      enrolledAt: iso(enrolledMs),
      mentor: null,
      ...(cancelled ? { cancelledAt: iso(Math.min(today - 5 * DAY, startMs + 20 * DAY)), cancelReason: "Student requested cancellation due to academic schedule." } : {}),
    });
    offerLetters.push({ id: `ofl_${n}`, internshipId, issuedAt: iso(enrolledMs + 60_000), downloadedAt: startMs <= today ? iso(enrolledMs + 3600_000) : null });

    if (startMs > today) return;

    const templates = getTaskTemplates(domain);
    const completed = endMs <= today;
    const windowEnd = Math.min(today, endMs, cancelled ? today - 6 * DAY : Infinity);
    const fraction = Math.min(1, (windowEnd - startMs) / (endMs - startMs));
    let count = completed ? Math.max(Math.ceil(templates.length * CERTIFICATE_TASK_THRESHOLD), Math.round(templates.length * (0.6 + rand() * 0.4))) : Math.min(templates.length, 1 + Math.floor(fraction * templates.length));
    if (i === 38) count = 2; // completed but below the certificate threshold
    count = Math.min(count, templates.length);

    for (let t = 0; t < count; t++) {
      const task = templates[t];
      const isLast = t === count - 1;
      const subMs = startMs + Math.round(((t + 0.5) / Math.max(count, 1)) * (windowEnd - startMs - DAY)) + Math.round(rand() * 6) * 3600_000;
      let status: Submission["status"] = "approved";
      if (isLast && !completed && !cancelled) status = i % 4 === 1 ? "rejected" : i % 4 === 3 ? "approved" : "pending_review";
      if (isLast && i === 38) status = "rejected";
      const reviewed = status !== "pending_review";
      const attempt = status === "approved" && rand() > 0.8 ? 2 : 1;
      submissions.push({
        id: `sub_${n}_${t}`,
        taskId: task.id,
        internshipId,
        githubUrl: task.requires.includes("github") ? `https://github.com/${handle}/${task.id.replace(/^task_/, "").replace(/_/g, "-")}` : undefined,
        linkedinUrl: task.requires.includes("linkedin") ? `https://www.linkedin.com/posts/${handle}_internsetu-activity-72${n}${t}` : undefined,
        notes: t === 0 ? "Shared my offer letter post and tagged InternSetu." : rand() > 0.5 ? `Completed ${task.title.split(":")[1]?.trim() ?? task.title}. README includes setup steps.` : undefined,
        status,
        submittedAt: iso(Math.min(subMs, today - 3600_000)),
        reviewedAt: reviewed ? iso(Math.min(subMs + DAY + Math.round(rand() * DAY), today - 1800_000)) : undefined,
        remarks: status === "approved" ? "Good work. Requirements met." : status === "rejected" ? "Repository is missing a README and setup instructions. Please revise." : undefined,
        mockReviewed: reviewed,
        attempt,
      });
    }

    // Payments & certificates only for internships that ended and met the task threshold.
    const approved = count - (i === 38 ? 1 : 0);
    const eligible = completed && !cancelled && approved >= Math.ceil(templates.length * CERTIFICATE_TASK_THRESHOLD);
    if (!eligible) return;
    const payBase = endMs + DAY + Math.round(rand() * 2 * DAY);
    const mkPayment = (suffix: string, status: Payment["status"], ms: number, method: string): Payment => ({
      id: `pay_${n}${suffix}`,
      transactionId: `DEMO-TXN-${String(4410000000 + i * 7919 + suffix.length * 13)}`,
      userId,
      internshipId,
      currency: "INR",
      purpose: "Internship Certificate Fee",
      amount: fee.total,
      base: fee.base,
      gst: fee.gst,
      status,
      method,
      createdAt: iso(Math.min(ms, today - 3600_000)),
      isDemo: true,
    });
    const method = ["UPI", "Card", "Net Banking"][i % 3];
    if (i % 7 === 2) payments.push(mkPayment("f", "failed", payBase - 3600_000, method));
    if (i === 21) {
      payments.push({ ...mkPayment("", "refunded", payBase, method), refundedAt: iso(payBase + 2 * DAY), refundReason: "Duplicate payment (simulated refund)." });
      return;
    }
    if (i % 9 === 4) {
      payments.push(mkPayment("", "pending", payBase, method));
      return;
    }
    if (i % 11 === 6) return; // eligible but not yet paid
    payments.push(mkPayment("", "success", payBase, method));
    const revoked = i === 15;
    certificates.push({
      id: `cert_${n}`,
      verificationId: `ISX-CERT-${String(26000000 + i * 4111)}`,
      internshipId,
      holderName: fullName,
      domainName: domain.name,
      internId,
      startDate,
      endDate,
      status: revoked ? "revoked" : "issued",
      issuedAt: iso(Math.min(payBase + DAY, today - 1800_000)),
      isSample: true,
      ...(revoked ? { revokedAt: iso(today - 2 * DAY), revokeReason: "Plagiarised submission found during audit (demo)." } : {}),
    });
  });

  return { users, internships, offerLetters, submissions, payments, certificates };
}

export const adminCohort = buildCohort();
