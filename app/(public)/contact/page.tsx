import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Award, Briefcase, ClipboardCheck, CreditCard, HelpCircle, Mail, MapPin, Phone, Wrench, GraduationCap } from "lucide-react";
import { LinkedinIcon } from "@/components/landing/LinkedinIcon";
import { PageHero } from "@/components/landing/PageHero";
import { Section } from "@/components/landing/Section";
import { Faq3D, Page3D, Sky } from "@/components/landing/home3d/blocks-3d";
import { Tilt, Unfold } from "@/components/landing/home3d/motion-3d";
import { Scene } from "@/components/landing/home3d/scene";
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
      <PageHero aside={<ShapeShow plane shapes={["chat", "mail"]} className="h-64 sm:h-80 lg:h-[26rem]" />} eyebrow="Contact" title="Let's Talk" description="Have a question about Infovance Technology, internship enrollment, task submissions, or your documents? Send us a message." />

      <Sky from="#f1effe" to="#ffffff" seam={false}><Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.25fr]">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">We&apos;re here to help</h2>
            <p className="mt-3 leading-relaxed text-slate-600">Use the form to tell us what you need. Choosing the right inquiry type helps route your question to the right place.</p>
            <Scene name="letter" className="-mx-4 mt-4 h-72 sm:mx-0 sm:h-80" />
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              {[
                { icon: Mail, label: "Support email", value: contact.supportEmail, href: `mailto:${contact.supportEmail}` },
                { icon: Briefcase, label: "HR & careers", value: contact.hrEmail, href: `mailto:${contact.hrEmail}` },
                { icon: Phone, label: "Phone", value: contact.phone, href: contact.phoneHref },
                ...siteConfig.social.map((s) => ({ icon: LinkedinIcon, label: s.label, value: "Infovance Technologies", href: s.href })),
              ].map(({ icon: I, label, value, href }, i) => (
                <li key={label}><Unfold className="h-full" rotateY={i % 2 ? -70 : 70} origin={i % 2 ? "0% 50%" : "100% 50%"}>
                  <a href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="press3d flex h-full items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 hover:border-indigo-300">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-500 text-white shadow-md"><I className="h-5 w-5" aria-hidden /></span>
                    <span className="min-w-0"><span className="block text-xs font-medium text-slate-500">{label}</span><span className="block break-all font-semibold text-slate-900">{value}</span></span>
                  </a>
                </Unfold></li>
              ))}
              {contact.location && <li className="flex items-center gap-4 rounded-2xl border border-slate-200 p-4"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700"><MapPin className="h-5 w-5" aria-hidden /></span><div><p className="text-xs font-medium text-slate-500">Location</p><p className="font-semibold text-slate-900">{contact.location}</p></div></li>}
            </ul>
            <h3 className="mt-10 text-sm font-bold uppercase tracking-wide text-slate-500">We can help with</h3>
            <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2">
              {categories.map(({ icon: I, label }) => <li key={label}><Tilt max={16}><article className="flex h-full items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-3 text-sm font-medium text-slate-700"><I className="h-5 w-5 shrink-0 text-teal-600" aria-hidden /><span>{label}</span></article></Tilt></li>)}
            </ul>
          </div>
          <div className="rise3d lg:sticky lg:top-24 lg:self-start"><ContactForm /></div>
        </div>
      </Section></Sky>

      <Sky from="#ffffff" to="#e2e0fb" seam={false}><Section muted>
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
      </Section></Sky>
    </Page3D>
  );
}
