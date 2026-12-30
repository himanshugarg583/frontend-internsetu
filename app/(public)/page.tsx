import type { CSSProperties, ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Award, ClipboardCheck, Compass, FileText, FolderOpen, Layers, LineChart, MessageSquareText, Send, UserPlus, Wrench } from "lucide-react";
import { Hero } from "@/components/landing/Hero";
import { StatsSection } from "@/components/landing/StatsSection";
import { Section } from "@/components/landing/Section";
import { FeatureCard, toneCycle } from "@/components/landing/FeatureCard";
import { SectionHeading } from "@/components/landing/SectionHeading";
import { Testimonials } from "@/components/landing/Testimonials";
import { FAQAccordion } from "@/components/landing/FAQAccordion";
import { CTASection } from "@/components/landing/CTASection";
import { Companion } from "@/components/landing/home3d/companion";
import { LiveDashboard } from "@/components/landing/home3d/live-dashboard";
import { CertificatePreview } from "@/components/landing/home3d/certificate-preview";
import { DomainShowcase3D } from "@/components/landing/home3d/domain-showcase-3d";
import { Journey3D } from "@/components/landing/home3d/journey-3d";
import { Tilt, Unfold } from "@/components/landing/home3d/motion-3d";
import { Scene } from "@/components/landing/home3d/scene";
import { landingDomains } from "@/data/domains";
import { faqs } from "@/data/faqs";
import { siteConfig } from "@/data/site";

const title = "Infovance Technology — Discover Internships and Build Practical Skills";
const description = "Explore internship domains, complete practical assignments, track your progress, and manage your internship documents with Infovance Technology.";
export const metadata: Metadata = { title, description, openGraph: { title, description, type: "website", siteName: "Infovance Technology" }, twitter: { card: "summary_large_image", title, description } };

const why = [
  { icon: Wrench, title: "Learn by Doing", text: "Work through structured, practical assignments instead of only reading theory." },
  { icon: Compass, title: "Explore Career Domains", text: "Browse development, AI, data, cloud and design domains to find your fit." },
  { icon: LineChart, title: "Track Your Progress", text: "See each task's status and your overall internship progress at a glance." },
  { icon: FolderOpen, title: "Manage Internship Documents", text: "Keep your offer letter, payment records and certificate status in one place." },
];
const journey = [
  { icon: UserPlus, title: "Register", text: "Create your account and verify your email." },
  { icon: Layers, title: "Choose a domain", text: "Pick an available domain and duration." },
  { icon: FileText, title: "Access internship details", text: "Review your enrollment and offer letter." },
  { icon: ClipboardCheck, title: "Complete assigned tasks", text: "Work through practical, domain tasks." },
  { icon: Send, title: "Submit for review", text: "Share your links and get feedback." },
  { icon: Award, title: "Access certificate", text: "Available once you are eligible." },
];
const benefits = [
  { icon: ClipboardCheck, title: "Structured Tasks", text: "Know exactly what to work on and what to submit." },
  { icon: MessageSquareText, title: "Clear Feedback", text: "See review status and administrator remarks." },
  { icon: LineChart, title: "Visible Progress", text: "Understand how far along your internship is." },
];

/** One stretch of the day behind the page: it runs from sunrise at the hero to night at the last banner. */
function Sky({ from, to, seam = true, className = "", children }: { from: string; to: string; /** The travelling ball crosses the page at its top edge. */ seam?: boolean; className?: string; children: ReactNode }) {
  return <div data-seam={seam ? "" : undefined} className={`sky3d ${className}`} style={{ "--from": from, "--to": to } as CSSProperties}>{children}</div>;
}

export default function HomePage() {
  const popular = landingDomains.filter((d) => d.popular).slice(0, 8);
  return (
    <div className="home3d overflow-x-clip">
      <Companion />
      <Sky from="#e6efff" to="#fff3e8" seam={false} className="sky3d-dawn">
        <Hero />
        <Unfold rotateX={-38} y={40} origin="50% 0%"><StatsSection /></Unfold>
      </Sky>

      <Sky from="#fff3e8" to="#ffffff"><Section eyebrow="Why Infovance Technology" title="Built around how students actually learn" intro="A focused internship experience that keeps your work, feedback and documents organised.">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{why.map((w, i) => <Unfold key={w.title} rotateX={-55 - i * 12} y={30 + i * 25}><Tilt><FeatureCard {...w} tone={toneCycle[i]} /></Tilt></Unfold>)}</div>
      </Section></Sky>

      <Sky from="#ffffff" to="#e9f4ff" seam={false}><Journey3D
        heading={<SectionHeading eyebrow="How it works" title="From sign-up to certificate">Six clear steps — each one visible on your student dashboard.</SectionHeading>}
        steps={journey.map(({ icon: Icon, ...s }) => ({ ...s, icon: <Icon className="h-4 w-4 shrink-0 text-blue-600" aria-hidden /> }))}
        action={<Link href="/how-it-works" className="btn-secondary btn-lg">See the Full Journey <ArrowRight className="h-4 w-4" aria-hidden /></Link>}
      /></Sky>

      <Sky from="#e9f4ff" to="#ffffff" seam={false}><CertificatePreview /></Sky>

      <Sky from="#ffffff" to="#fff9ec"><Section>
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading eyebrow="Popular domains" title="Explore internship domains" center={false}>Pick a track and practise skills through hands-on tasks.</SectionHeading>
          <Link href="/explore-internships" className="btn-primary shrink-0">View All Domains <ArrowRight className="h-4 w-4" aria-hidden /></Link>
        </div>
        <DomainShowcase3D domains={popular} />
      </Section></Sky>

      <Sky from="#fff9ec" to="#fff1e3"><Section muted>
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Student dashboard" title="Everything about your internship, in one view" center={false}>
              Track progress, assigned tasks, approved submissions, your offer letter and certificate eligibility.
            </SectionHeading>
            <Link href={siteConfig.routes.login} className="btn-primary btn-lg mt-8">Login to Your Dashboard <ArrowRight className="h-4 w-4" aria-hidden /></Link>
          </div>
          <Unfold rotateY={-48} origin="100% 50%"><Tilt max={8}><div className="layers3d"><LiveDashboard /></div></Tilt></Unfold>
        </div>
      </Section></Sky>

      <Sky from="#fff1e3" to="#fef0f5"><Section eyebrow="Benefits" title="Why students stay organised with Infovance Technology">
        <div className="grid gap-6 md:grid-cols-3">{benefits.map((b, i) => <Unfold key={b.title} rotateY={(1 - i) * 65} z={i === 1 ? -200 : 0} origin={["100% 50%", "50% 50%", "0% 50%"][i]}><Tilt><FeatureCard {...b} tone={toneCycle[i]} /></Tilt></Unfold>)}</div>
        <div className="mt-10 flex justify-center"><Link href="/benefits" className="btn-secondary">See All Benefits <ArrowRight className="h-4 w-4" aria-hidden /></Link></div>
      </Section></Sky>

      <Sky from="#fef0f5" to="#e6defd"><Section eyebrow="Student stories" title="What our interns say" intro="Hear from students who completed internships with Infovance Technology.">
        <div className="wall3d"><Testimonials /></div>
      </Section></Sky>
      <div aria-hidden className="sky3d-nightfall" />

      <Sky from="#1d1b52" to="#0d1033" className="sky3d-night"><Section muted eyebrow="FAQ" title="Frequently asked questions">
        <Unfold rotateX={-28} y={50} origin="50% 0%" className="mx-auto max-w-3xl"><div className="slab3d rounded-2xl"><FAQAccordion items={faqs.home} /></div></Unfold>
      </Section></Sky>

      <Sky from="#0d1033" to="#020617" seam={false} className="sky3d-night"><Unfold rotateX={-30} y={60} className="relative"><div data-ball-end>
        <CTASection title="Your Internship Journey Starts Here" text="Choose a domain, complete practical tasks and track your progress in one place." primary={{ label: "Explore Internships", href: "/explore-internships" }} secondary={{ label: "Create Account", href: siteConfig.routes.signup }} /></div>
        <Scene name="cta" className="pointer-events-none absolute inset-0 hidden lg:block" />
      </Unfold></Sky>
    </div>
  );
}
