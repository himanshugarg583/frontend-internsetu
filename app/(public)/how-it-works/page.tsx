import type { Metadata } from "next";
import { Award, CheckCircle2, ClipboardCheck, Clock, CreditCard, FileSignature, FileText, Flag, Layers, LayoutDashboard, MessageSquareText, Rocket, Send, User, UserPlus, XCircle, Briefcase, ListChecks, CalendarCheck } from "lucide-react";
import { PageHero } from "@/components/landing/PageHero";
import { Section } from "@/components/landing/Section";
import { Cta3D, Faq3D, Page3D, Pop } from "@/components/landing/home3d/blocks-3d";
import { Tilt, Unfold } from "@/components/landing/home3d/motion-3d";
import { RollingLine } from "@/components/landing/home3d/rolling-line";
import { Scene } from "@/components/landing/home3d/scene";
import { StepTimeline } from "@/components/landing/StepTimeline";
import { DashboardDemo } from "@/components/landing/DashboardDemo";
import { faqs } from "@/data/faqs";
import { siteConfig } from "@/data/site";

export const metadata: Metadata = {
  title: "How It Works — Infovance Technology",
  description: "See every step of the Infovance Technology internship journey, from creating an account to accessing your certificate.",
};

const steps = [
  { icon: UserPlus, title: "Create an Account", text: "Register using the sign-up flow and verify your email with a one-time code." },
  { icon: Layers, title: "Choose Your Domain", text: "Select an available internship domain and a duration that suits you." },
  { icon: ClipboardCheck, title: "Complete Enrollment", text: "Review your internship details and enrollment information on the dashboard." },
  { icon: FileSignature, title: "Access Your Offer Letter", text: "View or download your offer letter when it becomes available." },
  { icon: Rocket, title: "Complete the Joining Task", text: "Follow the onboarding instructions and submit the required link." },
  { icon: Briefcase, title: "Work on Domain Tasks", text: "Complete the practical tasks assigned to your selected domain." },
  { icon: Send, title: "Submit Your Work", text: "Submit the required GitHub or LinkedIn URLs along with relevant notes." },
  { icon: MessageSquareText, title: "Get Your Work Reviewed", text: "Check each submission's status and read administrator feedback." },
  { icon: Flag, title: "Complete Internship Requirements", text: "Meet the applicable task-completion and internship end-date conditions." },
  { icon: Award, title: "Access Your Certificate", text: "Complete any applicable fee/payment requirements and access your certificate when eligible." },
];

const walkthrough = [
  { icon: LayoutDashboard, title: "Overview", text: "A snapshot of progress, upcoming tasks and recent activity." },
  { icon: Briefcase, title: "My Internship", text: "Your domain, duration, dates and enrollment status." },
  { icon: ListChecks, title: "Tasks", text: "Instructions, submissions and review status for every task." },
  { icon: FileText, title: "Documents", text: "Offer letter and certificate availability." },
  { icon: CreditCard, title: "Payments", text: "Payment records and their current status." },
  { icon: User, title: "My Profile", text: "Personal details and account settings." },
];

const lifecycle = [
  { icon: Clock, title: "Pending Review", text: "Your submission has been received and is waiting for an administrator to review it.", c: "border-amber-200 bg-amber-50 text-amber-700" },
  { icon: CheckCircle2, title: "Approved", text: "Your work meets the task requirements and counts towards your progress.", c: "border-emerald-200 bg-emerald-50 text-emerald-700" },
  { icon: XCircle, title: "Rejected", text: "Your work needs changes. Read the remarks, revise and resubmit where the platform's rules allow.", c: "border-rose-200 bg-rose-50 text-rose-700" },
];

const eligibility = [
  { icon: ListChecks, title: "Task completion", text: "At least 50% of your assigned tasks approved (current proposed rule)." },
  { icon: CalendarCheck, title: "Internship end", text: "Your internship period has reached its end date." },
  { icon: CreditCard, title: "Applicable payments", text: "Any applicable fee or payment requirement is completed." },
];

export default function HowItWorksPage() {
  return (
    <Page3D sky="noon">
      <PageHero aside={<Scene name="orbit" className="h-64 sm:h-80 lg:h-[26rem]" />} eyebrow="How it works" title="Your Internship Journey, Step by Step" description="Understand what happens from creating your account to completing your internship requirements." />

      <Section eyebrow="Complete journey" title="Ten steps from sign-up to certificate">
        <RollingLine><StepTimeline steps={steps} vertical /></RollingLine>
      </Section>

      <Section muted eyebrow="Dashboard walkthrough" title="Your student dashboard, explained" intro="Click any tab in the sidebar to explore each area of the dashboard — using demo data.">
        <Unfold rotateX={32} z={-120} origin="50% 0%"><DashboardDemo /></Unfold>
        <Unfold rotateX={-40} y={40} className="mt-10"><ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {walkthrough.map(({ icon: I, title, text }) => (
            <li key={title} className="slab3d flex gap-3 rounded-2xl border border-slate-200 bg-white p-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700"><I className="h-4 w-4" aria-hidden /></span>
              <div><h3 className="text-sm font-bold text-slate-900">{title}</h3><p className="mt-0.5 text-xs text-slate-600">{text}</p></div>
            </li>
          ))}
        </ul></Unfold>
      </Section>

      <Section eyebrow="Task submissions" title="The task submission lifecycle">
        <div className="grid gap-5 md:grid-cols-3">
          {lifecycle.map(({ icon: I, title, text, c }, i) => (
            <Unfold key={title} className="h-full" rotateY={(1 - i) * 60} z={i === 1 ? -180 : 0} origin={["100% 50%", "50% 50%", "0% 50%"][i]}><Tilt><article className="h-full rounded-2xl border border-slate-200 bg-white p-6">
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-semibold ${c}`}><I className="h-4 w-4" aria-hidden />{title}</span>
              <p className="mt-4 text-sm leading-relaxed text-slate-600">{text}</p>
            </article></Tilt></Unfold>
          ))}
        </div>
      </Section>

      <Section muted eyebrow="Certificates" title="Certificate eligibility" intro="Certificates are not issued automatically. All applicable conditions must be met first.">
        <div className="grid gap-5 md:grid-cols-3">
          {eligibility.map(({ icon: I, title, text }, i) => (
            <Pop key={title} i={i}><article className="relative h-full rounded-2xl border border-slate-200 bg-white p-6">
              <span className="absolute right-5 top-5 text-4xl font-extrabold text-slate-100">0{i + 1}</span>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-500 text-white"><I className="h-5 w-5" aria-hidden /></span>
              <h3 className="mt-4 font-bold text-slate-900">{title}</h3>
              <p className="mt-1.5 text-sm text-slate-600">{text}</p>
            </article></Pop>
          ))}
        </div>
        <p className="mx-auto mt-6 max-w-2xl text-center text-xs text-slate-500">Requirements follow the platform&apos;s configuration and may change. Your dashboard always shows your current eligibility status.</p>
      </Section>

      <Section eyebrow="FAQ" title="Questions about the process">
        <div className="mx-auto max-w-3xl"><Faq3D items={faqs.howItWorks} /></div>
      </Section>

      <Cta3D title="Ready to Begin?" text="Create your account and take the first step in your internship journey." primary={{ label: "Start Your Journey", href: siteConfig.routes.signup }} secondary={{ label: "Already Registered? Login", href: siteConfig.routes.login }} />
    </Page3D>
  );
}
