import type { LucideIcon } from "lucide-react";

const tones = {
  indigo: "from-indigo-600 to-blue-500",
  blue: "from-blue-600 to-sky-500",
  teal: "from-teal-600 to-cyan-500",
  violet: "from-violet-600 to-indigo-500",
} as const;
export type Tone = keyof typeof tones;
export const toneCycle: Tone[] = ["indigo", "blue", "teal", "violet"];

export function FeatureCard({ icon: Icon, title, text, tone = "indigo" }: { icon: LucideIcon; title: string; text: string; tone?: Tone }) {
  return (
    <article className="h-full rounded-2xl border border-slate-200 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-900/5 motion-reduce:transform-none">
      <span className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${tones[tone]} text-white shadow-md`}><Icon className="h-6 w-6" aria-hidden /></span>
      <h3 className="mt-5 text-lg font-bold text-slate-900">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">{text}</p>
    </article>
  );
}
