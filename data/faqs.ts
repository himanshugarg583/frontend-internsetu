export interface Faq {
  q: string;
  a: string;
}

const f = {
  what: { q: "What is Infovance Technology?", a: "Infovance Technology is an internship management platform where students choose a domain, complete practical tasks, track their progress and access internship documents from one dashboard." },
  register: { q: "How do I register?", a: "Click Sign Up, fill in your details and verify your email with the one-time code. You can then sign in and choose a domain." },
  domain: { q: "Can I choose my internship domain?", a: "Yes. After signing in, browse the available domains on your dashboard and pick the one that matches your interests. Some domains may be temporarily unavailable." },
  enroll: { q: "How does enrollment work?", a: "Select an available domain and duration, review the internship details and complete the enrollment steps shown on your dashboard, including any applicable fee." },
  tasks: { q: "How do I submit tasks?", a: "Open the Tasks page, read the instructions, and submit the required GitHub or LinkedIn URL along with any notes." },
  review: { q: "How are submissions reviewed?", a: "Each submission is reviewed by an administrator and marked Pending Review, Approved or Rejected. Feedback remarks appear alongside the status." },
  rejected: { q: "What happens if my submission is rejected?", a: "Read the reviewer's remarks, revise your work and resubmit if the task allows it under the platform's configured rules." },
  progress: { q: "How is progress calculated?", a: "Progress reflects the share of your assigned tasks that have been approved by a reviewer." },
  offer: { q: "How do I access my offer letter?", a: "Once enrollment is complete, your offer letter becomes available in the Documents section of your dashboard." },
  payments: { q: "Where can I see my payment status?", a: "The Payments page on your dashboard lists your payment records and their status." },
  certificate: { q: "When can I access my certificate?", a: "Certificates unlock only after you meet the program's completion requirements — for example a minimum share of approved tasks, the internship end date, and any applicable payment. Eligibility is not automatic." },
  dashboard: { q: "How do I access my student dashboard?", a: "Log in with your registered email and password. Students are taken to the student dashboard and administrators to the admin dashboard." },
  jobs: { q: "Does Infovance Technology guarantee a job?", a: "No. Infovance Technology helps you practise skills and organise your internship work; it does not guarantee jobs or placements." },
  contact: { q: "How do I get help?", a: "Use the contact form on the Contact page email support@infovance.in, or call +91 86965 63594." },
} satisfies Record<string, Faq>;

export const faqs = {
  home: [f.what, f.register, f.domain, f.tasks, f.progress, f.certificate],
  howItWorks: [f.enroll, f.review, f.rejected, f.offer, f.payments, f.certificate],
  benefits: [f.what, f.jobs, f.domain, f.progress, f.dashboard],
  contact: [f.review, f.progress, f.certificate, f.contact],
};
