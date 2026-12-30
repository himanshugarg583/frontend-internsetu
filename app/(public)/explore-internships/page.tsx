import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Award, ClipboardList, CreditCard, FileSignature, LineChart, ListChecks, Search, UserPlus, Workflow, Layers } from "lucide-react";
import { PageHero } from "@/components/landing/PageHero";
import { Section } from "@/components/landing/Section";
import { Page3D, Pop } from "@/components/landing/home3d/blocks-3d";
import { RollingLine } from "@/components/landing/home3d/rolling-line";
import { ShapeShow } from "@/components/landing/home3d/shape-show";
import { DomainExplorer } from "@/components/landing/DomainExplorer";
import { FeatureCard, toneCycle } from "@/components/landing/FeatureCard";
import { StepTimeline } from "@/components/landing/StepTimeline";
import { siteConfig } from "@/data/site";

export const metadata: Metadata = {
  title: "Explore Internships — Infovance Technology",
  description: "Search and filter Infovance Technology internship domains across development, AI and data, cloud, security and design.",
};

const gets = [
  { icon: ClipboardList, title: "Structured internship tasks", text: "Clear, domain-specific assignments with instructions." },
  { icon: FileSignature, title: "Offer letter access", text: "Download your offer letter once enrollment is complete." },
  { icon: ListChecks, title: "Submission & review tracking", text: "Follow each submission from pending to reviewed." },
  { icon: LineChart, title: "Internship progress tracking", text: "See approved tasks and overall progress." },
  { icon: CreditCard, title: "Payment history", text: "View your payment records and their status." },
  { icon: Award, title: "Certificate when eligible", text: "Access your certificate after meeting requirements." },
];

export default function ExploreInternshipsPage() {
  return (
    <Page3D sky="dawn">
      <PageHero aside={<ShapeShow shapes={["web-development", "data-science", "generative-ai", "app-development", "cloud-devops", "python-programming", "cybersecurity", "full-stack-development"]} className="h-64 sm:h-80 lg:h-[26rem]" />} eyebrow="Explore internships" title="Find the Internship Domain That Fits Your Goals" description="Explore technology and professional domains, discover the skills involved, and choose where you want to begin.">
        <div className="flex flex-col gap-3 sm:flex-row">
          <a href="#domains" className="btn-primary btn-lg"><Search className="h-4 w-4" aria-hidden />Browse & Search Domains</a>
          <Link href={siteConfig.routes.signup} className="btn-secondary btn-lg">Create Free Account</Link>
        </div>
        <p className="mt-4 text-sm text-slate-500">Already registered? <Link href={siteConfig.routes.login} className="font-semibold text-indigo-700 hover:underline">Login</Link></p>
      </PageHero>

      <Section>
        <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-slate-100" aria-label="Loading domains" />}>
          <DomainExplorer />
        </Suspense>
        <p className="mt-6 text-center text-xs text-slate-400">Demo catalogue. Availability and durations are illustrative and may change.</p>
      </Section>

      <Section muted eyebrow="What students get" title="Everything you need for a structured internship">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{gets.map((g, i) => <Pop key={g.title} i={i % 3}><FeatureCard {...g} tone={toneCycle[i % 4]} /></Pop>)}</div>
      </Section>

      <Section eyebrow="Get started" title="Start in three simple steps">
        <RollingLine><StepTimeline steps={[
          { icon: UserPlus, title: "Create your account", text: "Sign up and verify your email address." },
          { icon: Layers, title: "Select an available domain", text: "Choose a domain and duration from your dashboard." },
          { icon: Workflow, title: "Follow your internship workflow", text: "Complete tasks, submit work and track progress." },
        ]} /></RollingLine>
        <div className="mt-12 flex justify-center"><Link href={siteConfig.routes.signup} className="btn-primary btn-lg">Create Your Account <ArrowRight className="h-4 w-4" aria-hidden /></Link></div>
      </Section>
    </Page3D>
  );
}
