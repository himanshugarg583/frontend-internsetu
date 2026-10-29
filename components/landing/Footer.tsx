import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { LinkedinIcon } from "@/components/landing/LinkedinIcon";
import { landingDomains } from "@/data/domains";
import { publicNav, siteConfig } from "@/data/site";
import { Logo } from "./Logo";
import { CurrentYear } from "./CurrentYear";

export function Footer() {
  const { contact, routes, social } = siteConfig;
  const cols = [
    { title: "Explore", links: publicNav.map((l) => ({ label: l.label, href: l.href })) },
    { title: "Domains", links: landingDomains.filter((d) => d.popular).slice(0, 6).map((d) => ({ label: d.name, href: `/explore-internships?q=${encodeURIComponent(d.name)}` })) },
    { title: "Account", links: [{ label: "Login", href: routes.login }, { label: "Sign Up", href: routes.signup }, { label: "Verify Certificate", href: routes.verify }] },
  ];
  return (
    <footer className="bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.3fr] lg:px-8">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-400">{siteConfig.tagline}</p>
          {social.length > 0 && (
            <ul className="mt-5 flex gap-3 text-sm">{social.map((s) => <li key={s.href}><a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`${s.label} (opens in new tab)`} className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-1.5 hover:border-cyan-400 hover:text-cyan-300"><LinkedinIcon className="h-4 w-4" aria-hidden />{s.label}</a></li>)}</ul>
          )}
        </div>
        {cols.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="text-sm font-bold text-white">{c.title}</h2>
            <ul className="mt-4 space-y-2.5 text-sm">{c.links.map((l) => <li key={l.label}><Link href={l.href} className="transition hover:text-cyan-300">{l.label}</Link></li>)}</ul>
          </nav>
        ))}
        <div>
          <h2 className="text-sm font-bold text-white">Contact</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex gap-2.5"><Mail className="h-4 w-4 shrink-0 translate-y-0.5 text-cyan-400" aria-hidden /><div><a href={`mailto:${contact.supportEmail}`} className="block break-all hover:text-cyan-300">{contact.supportEmail}</a><a href={`mailto:${contact.hrEmail}`} className="block break-all hover:text-cyan-300">{contact.hrEmail}</a></div></li>
            <li className="flex gap-2.5"><Phone className="h-4 w-4 shrink-0 translate-y-0.5 text-cyan-400" aria-hidden /><a href={contact.phoneHref} className="hover:text-cyan-300">{contact.phone}</a></li>
            {contact.location && <li className="flex gap-2.5"><MapPin className="h-4 w-4 shrink-0 translate-y-0.5 text-cyan-400" aria-hidden />{contact.location}</li>}
          </ul>
          <Link href="/contact" className="mt-4 inline-block text-sm font-semibold text-cyan-300 hover:underline">Send a message →</Link>
        </div>
      </div>
      <div className="border-t border-slate-800">
        <p className="mx-auto max-w-7xl px-4 py-6 text-xs text-slate-500 sm:px-6 lg:px-8">© <CurrentYear /> Infovance Technology. All rights reserved.</p>
      </div>
    </footer>
  );
}
