import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface Action { label: string; href: string }

export function CTASection({ title, text, primary, secondary }: { title: string; text: string; primary: Action; secondary: Action }) {
  return (
    <section className="px-4 py-20 sm:px-6 lg:px-8">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-indigo-800 to-blue-700 px-6 py-14 text-center text-white shadow-2xl shadow-indigo-900/20 sm:px-12 sm:py-16">
        <div aria-hidden className="landing-grid-light absolute inset-0 opacity-30" />
        <div aria-hidden className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-cyan-400/25 blur-3xl" />
        <div className="relative">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-indigo-100">{text}</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href={primary.href} className="btn-light btn-lg">{primary.label}<ArrowRight className="h-4 w-4" aria-hidden /></Link>
            <Link href={secondary.href} className="btn-ghost-light btn-lg">{secondary.label}</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
