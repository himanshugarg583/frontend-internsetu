import type { Metadata } from "next";
import { BrainCircuit, CheckCircle2, ClipboardList, Cloud, Code2, Compass, FolderOpen, Hammer, LayoutDashboard, LineChart, MessageSquareText, XCircle } from "lucide-react";
import { PageHero } from "@/components/landing/PageHero";
import { Section } from "@/components/landing/Section";
import { Cta3D, Faq3D, Page3D, Pop } from "@/components/landing/home3d/blocks-3d";
import { LiveDashboard } from "@/components/landing/home3d/live-dashboard";
import { Tilt, Unfold } from "@/components/landing/home3d/motion-3d";
import { ShapeShow } from "@/components/landing/home3d/shape-show";
import { FeatureCard, toneCycle } from "@/components/landing/FeatureCard";
import { SectionHeading } from "@/components/landing/SectionHeading";
import { faqs } from "@/data/faqs";
import { siteConfig } from "@/data/site";

export const metadata: Metadata = {
  title: "Benefits — Infovance Technology",
  description: "Structured tasks, clear feedback, visible progress and organised documents — see how Infovance Technology supports your internship.",
};

const core = [
  { icon: ClipboardList, title: "Structured Practical Tasks", text: "Understand what to work on and exactly what to submit." },
  { icon: Compass, title: "Domain Exploration", text: "Explore different technical fields and choose an appropriate domain." },
  { icon: LineChart, title: "Progress Tracking", text: "Monitor task status and your overall internship progress." },
  { icon: MessageSquareText, title: "Clear Feedback", text: "See submission review status and administrator remarks." },
  { icon: FolderOpen, title: "Document Management", text: "Access available offer letters, payment records and certificates." },
  { icon: LayoutDashboard, title: "Centralized Dashboard", text: "Keep internship information and activities organised in one place." },
];
const before = ["Task links scattered across chats and emails", "Unclear whether work was reviewed", "Documents saved in different places", "No single view of progress"];
const after = ["All tasks listed with instructions", "Clear Pending, Approved and Rejected states", "Offer letter, payments and certificate together", "Progress visible at a glance"];
const goals = [
  { icon: Code2, title: "Beginning development", text: "Build fundamentals through guided web and programming tasks." },
  { icon: Hammer, title: "Building projects", text: "Apply skills to full-stack and app tasks you can showcase." },
  { icon: BrainCircuit, title: "Exploring AI and data", text: "Practise analysis, modelling and generative AI basics." },
  { icon: Cloud, title: "Learning cloud and DevOps", text: "Work with version control, containers and deployment." },
];

export default function BenefitsPage() {
  return (
    <Page3D sky="gold">
      <PageHero aside={<ShapeShow shapes={["scattered", "stacked"]} className="h-64 sm:h-80 lg:h-[26rem]" />} eyebrow="Benefits" title={<>More Than an Internship.<br className="hidden sm:block" /> A Structured Learning Journey.</>} description="Stay organized, practice your skills, and understand your progress through a guided internship workflow." />

      <Section eyebrow="Core benefits" title="What Infovance Technology brings to your internship">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{core.map((c, i) => <Pop key={c.title} i={i % 3}><FeatureCard {...c} tone={toneCycle[i % 4]} /></Pop>)}</div>
      </Section>

      <Section muted eyebrow="Across the journey" title="An organised way to work" intro="An illustrative comparison — individual experiences vary.">
        <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-2">
          <Unfold className="h-full" rotateY={62} origin="100% 50%"><Tilt><article className="messy3d h-full rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <h3 className="text-lg font-bold text-slate-500">Without a central workflow</h3>
            <ul className="mt-5 space-y-3">{before.map((b) => <li key={b} className="flex gap-3 text-slate-600"><XCircle className="h-5 w-5 shrink-0 text-rose-400" aria-hidden />{b}</li>)}</ul>
          </article></Tilt></Unfold>
          <Unfold className="h-full" rotateY={-62} origin="0% 50%"><Tilt><article className="h-full rounded-2xl border-2 border-indigo-200 bg-gradient-to-br from-white to-indigo-50 p-6 shadow-lg shadow-indigo-900/5 sm:p-8">
            <h3 className="text-lg font-bold text-indigo-800">With Infovance Technology</h3>
            <ul className="mt-5 space-y-3">{after.map((b) => <li key={b} className="flex gap-3 text-slate-800"><CheckCircle2 className="h-5 w-5 shrink-0 text-teal-600" aria-hidden />{b}</li>)}</ul>
          </article></Tilt></Unfold>
        </div>
      </Section>

      <Section>
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <SectionHeading eyebrow="Dashboard preview" title="Tasks, progress and documents at a glance" center={false}>
            The student dashboard combines task tracking, internship progress and document status so you always know what&apos;s next.
          </SectionHeading>
          <Unfold rotateY={-48} origin="100% 50%"><Tilt max={8}><div className="layers3d"><LiveDashboard /></div></Tilt></Unfold>
        </div>
      </Section>

      <Section muted eyebrow="Learning goals" title="Designed for different learning goals" intro="Whatever you're working towards, pick a domain that matches it. Outcomes depend on your effort and goals.">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{goals.map((g, i) => <Pop key={g.title} i={i}><FeatureCard {...g} tone={toneCycle[i]} /></Pop>)}</div>
      </Section>

      <Section eyebrow="FAQ" title="Frequently asked questions">
        <div className="mx-auto max-w-3xl"><Faq3D items={faqs.benefits} /></div>
      </Section>

      <Cta3D title="Build Your Next Step With Confidence" text="Explore the available domains and start your structured internship journey." primary={{ label: "Explore Domains", href: "/explore-internships" }} secondary={{ label: "Create Account", href: siteConfig.routes.signup }} />
    </Page3D>
  );
}
