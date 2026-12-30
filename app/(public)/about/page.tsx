import type { Metadata } from "next";
import { Accessibility, ArrowUpRight, Award, ClipboardCheck, Compass, Eye, FileText, Globe2, LineChart, MousePointerClick, RefreshCw, Send, ShieldCheck, Sparkles, Target, UserCheck, Workflow, Wrench } from "lucide-react";
import { PageHero } from "@/components/landing/PageHero";
import { Section } from "@/components/landing/Section";
import { Cta3D, Page3D, Pop, Sky } from "@/components/landing/home3d/blocks-3d";
import { Pillars3D } from "@/components/landing/home3d/pillars-3d";
import { Road3D } from "@/components/landing/home3d/road-3d";
import { Scene } from "@/components/landing/home3d/scene";
import { SectionHeading } from "@/components/landing/SectionHeading";
import { siteConfig } from "@/data/site";
import { ShapeShow } from "@/components/landing/home3d/shape-show";
import { FeatureCard, toneCycle } from "@/components/landing/FeatureCard";

export const metadata: Metadata = {
  title: "About Us — Infovance Technology",
  description: "Learn about Infovance Technology's purpose: bringing internship information, practical tasks, progress tracking and documents into one organised experience.",
};

const purpose = [
  { icon: Target, text: "Make the internship workflow easier to understand." },
  { icon: ClipboardCheck, text: "Help students keep track of assigned work." },
  { icon: Eye, text: "Provide visibility into submission status and progress." },
  { icon: FileText, text: "Organise internship-related documents." },
];
const approach = [
  { icon: Wrench, title: "Practical Learning", text: "Learning anchored in hands-on tasks with clear deliverables." },
  { icon: LineChart, title: "Clear Progress", text: "Status and progress that students can always see." },
  { icon: Workflow, title: "Organized Workflow", text: "A consistent path from enrollment to completion." },
  { icon: Globe2, title: "Accessible Information", text: "Important details available in one place, on any device." },
];
const flow = [
  { icon: Compass, title: "Discover a domain", text: "Browse available tracks." },
  { icon: UserCheck, title: "Enroll", text: "Choose a duration and enroll." },
  { icon: ClipboardCheck, title: "Complete tasks", text: "Work on practical assignments." },
  { icon: Send, title: "Submit for review", text: "Share links and notes." },
  { icon: LineChart, title: "Track progress", text: "Follow review outcomes." },
  { icon: Award, title: "Access documents", text: "When you are eligible." },
];
const principles = [
  { icon: Sparkles, title: "Clarity", text: "Plain language and clear next steps on every screen." },
  { icon: MousePointerClick, title: "Usability", text: "Interfaces that are simple to navigate on desktop and mobile." },
  { icon: ShieldCheck, title: "Transparency", text: "Visible statuses, requirements and feedback — no guesswork." },
  { icon: RefreshCw, title: "Continuous Improvement", text: "Refining the platform based on how students use it." },
];

export default function AboutPage() {
  const { parentCompany } = siteConfig;
  return (
    <Page3D sky="dusk">
      <PageHero aside={<ShapeShow shapes={["compass", "target"]} className="h-64 sm:h-80 lg:h-[26rem]" />} eyebrow="About us" title="Helping Students Navigate Their Internship Journey" description="Infovance Technology brings internship information, practical tasks, progress tracking, and important documents into one organized experience." />

      <Sky from="#fdeef4" to="#ffffff" seam={false}><Section>
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">Our purpose</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Why Infovance Technology exists</h2>
            <p className="mt-4 text-lg leading-relaxed text-slate-600">Internships involve many moving parts — tasks, submissions, feedback, payments and documents. Infovance Technology is designed to bring these together so students can focus on learning.</p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {purpose.map(({ icon: I, text }, i) => (
              <li key={text}><Pop i={i}><article className="h-full rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-blue-50/60 p-5">
                <I className="h-6 w-6 text-indigo-600" aria-hidden />
                <p className="mt-3 font-medium text-slate-800">{text}</p>
              </article></Pop></li>
            ))}
          </ul>
        </div>
      </Section></Sky>

      <Sky from="#ffffff" to="#e6defd" seam={false}><Section muted eyebrow="Our approach" title="Four pillars behind the platform">
        <Pillars3D cards={approach.map((a, i) => <FeatureCard key={a.title} {...a} tone={toneCycle[i]} />)} />
      </Section></Sky>
      <div aria-hidden className="sky3d-nightfall" />

      <Road3D eyebrow="How the platform works" title="A simple, connected workflow" steps={flow.map(({ icon: Icon, ...s }) => ({ ...s, icon: <Icon className="h-5 w-5 shrink-0 text-cyan-300" aria-hidden /> }))} />
      <div aria-hidden className="sky3d-nightfall sky3d-daybreak" />

      <Sky from="#fff1e3" to="#ffffff" seam={false}><Section eyebrow="Our principles" title="How we design Infovance Technology" intro="Design principles that guide the product — not claims of achievement.">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{principles.map((p, i) => <Pop key={p.title} i={i}><FeatureCard {...p} tone={toneCycle[(i + 1) % 4]} /></Pop>)}</div>
        <p className="mt-8 flex items-center justify-center gap-2 text-sm text-slate-500"><Accessibility className="h-4 w-4" aria-hidden />Built with accessibility and responsive design in mind.</p>
      </Section></Sky>

      <Sky from="#ffffff" to="#eaf1ff" seam={false}><Section>
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Parent company" title={`Infovance Technology is part of ${parentCompany.name}`} center={false}>
              {parentCompany.name} is the parent company of Infovance Technology.
            </SectionHeading>
            <a href={parentCompany.href} target="_blank" rel="noopener noreferrer" className="btn-secondary btn-lg mt-8">Visit {parentCompany.name} <ArrowUpRight className="h-4 w-4" aria-hidden /><span className="sr-only">(opens in new tab)</span></a>
          </div>
          <Scene name="sign" className="-mx-4 h-80 sm:mx-0 sm:h-[26rem]" />
        </div>
      </Section></Sky>

      <Sky from="#eaf1ff" to="#ffffff" seam={false}><Cta3D title="Start Exploring Infovance Technology" text="Browse internship domains or reach out with any questions." primary={{ label: "Explore Internships", href: "/explore-internships" }} secondary={{ label: "Contact Us", href: "/contact" }} /></Sky>
    </Page3D>
  );
}
