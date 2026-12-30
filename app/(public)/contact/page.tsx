import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Award, Briefcase, ClipboardCheck, CreditCard, HelpCircle, Mail, MapPin, Phone, Wrench, GraduationCap } from "lucide-react";
import { LinkedinIcon } from "@/components/landing/LinkedinIcon";
import { PageHero } from "@/components/landing/PageHero";
import { Section } from "@/components/landing/Section";
import { Faq3D, Page3D } from "@/components/landing/home3d/blocks-3d";
import { Unfold } from "@/components/landing/home3d/motion-3d";
import { ShapeShow } from "@/components/landing/home3d/shape-show";
import { ContactForm } from "@/components/landing/ContactForm";
import { faqs } from "@/data/faqs";
import { siteConfig } from "@/data/site";

export const metadata: Metadata = {
  title: "Contact — Infovance Technology",
  description: "Questions about Infovance Technology, internship enrollment, task submissions or documents? Get in touch.",
};

const categories = [
  { icon: GraduationCap, label: "Internship enrollment" },
  { icon: ClipboardCheck, label: "Task submissions & reviews" },
  { icon: CreditCard, label: "Payments" },
  { icon: Award, label: "Certificates & documents" },
  { icon: Wrench, label: "Technical support" },
  { icon: HelpCircle, label: "General questions" },
];
const links = [
  { label: "Explore Internships", href: "/explore-internships" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Benefits", href: "/benefits" },
  { label: "Login", href: siteConfig.routes.login },
  { label: "Sign Up", href: siteConfig.routes.signup },
];

export default function ContactPage() {
  const { contact } = siteConfig;
  return (
    <Page3D sky="evening">
      <PageHero aside={<ShapeShow shapes={["chat", "mail"]} className="h-64 sm:h-80 lg:h-[26rem]" />} eyebrow="Contact" title="Let's Talk" description="Have a question about Infovance Technology, internship enrollment, task submissions, or your documents? Send us a message." />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">We&apos;re here to help</h2>
            <p className="mt-3 leading-relaxed text-slate-600">Use the form to tell us what you need. Choosing the right inquiry type helps route your question to the right place.</p>
            <ul className="mt-8 space-y-4">
              {[
                { icon: Mail, label: "Support email", value: contact.supportEmail, href: `mailto:${contact.supportEmail}` },
                { icon: Briefcase, label: "HR & careers", value: contact.hrEmail, href: `mailto:${contact.hrEmail}` },
                { icon: Phone, label: "Phone", value: contact.phone, href: contact.phoneHref },
                ...siteConfig.social.map((s) => ({ icon: LinkedinIcon, label: s.label, value: "Infovance Technologies", href: s.href })),
              ].map(({ icon: I, label, value, href }) => (
                <li key={label}>
                  <a href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="press3d flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 hover:border-indigo-300">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700"><I className="h-5 w-5" aria-hidden /></span>
                    <span><span className="block text-xs font-medium text-slate-500">{label}</span><span className="block break-all font-semibold text-slate-900">{value}</span></span>
                  </a>
                </li>
              ))}
              {contact.location && <li className="flex items-center gap-4 rounded-2xl border border-slate-200 p-4"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700"><MapPin className="h-5 w-5" aria-hidden /></span><div><p className="text-xs font-medium text-slate-500">Location</p><p className="font-semibold text-slate-900">{contact.location}</p></div></li>}
            </ul>
            <h3 className="mt-10 text-sm font-bold uppercase tracking-wide text-slate-500">We can help with</h3>
            <ul className="mt-4 grid grid-cols-2 gap-3">
              {categories.map(({ icon: I, label }) => <li key={label} className="flex items-center gap-2 text-sm text-slate-700"><I className="h-4 w-4 shrink-0 text-teal-600" aria-hidden />{label}</li>)}
            </ul>
          </div>
          <div className="rise3d"><ContactForm /></div>
        </div>
      </Section>

      <Section muted>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.5fr]">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">Helpful links</h2>
            <Unfold rotateX={-35} y={30}><ul className="mt-6 space-y-3">
              {links.map((l) => (
                <li key={l.href}><Link href={l.href} className="press3d group flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium text-slate-800 hover:border-indigo-300 hover:text-indigo-700">{l.label}<ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-indigo-600" aria-hidden /></Link></li>
              ))}
            </ul></Unfold>
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">Quick answers</h2>
            <div className="mt-6"><Faq3D items={faqs.contact} /></div>
          </div>
        </div>
      </Section>
    </Page3D>
  );
}
