import { Quote } from "lucide-react";
import { testimonials } from "@/data/testimonials";

const tones = ["from-indigo-500 to-blue-500", "from-blue-500 to-cyan-500", "from-cyan-500 to-teal-500", "from-violet-500 to-indigo-500"];

export function Testimonials() {
  return (
    <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {testimonials.map((t, i) => (
        <li key={t.id}>
          <figure className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg motion-reduce:transform-none">
            <Quote className="h-7 w-7 text-blue-200" aria-hidden />
            <blockquote className="mt-3 flex-1 leading-relaxed text-slate-700">&ldquo;{t.quote}&rdquo;</blockquote>
            <figcaption className="mt-6 flex items-center gap-3">
              <span aria-hidden className={`flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br ${tones[i % tones.length]} text-sm font-bold text-white`}>{t.initials}</span>
              <div>
                <p className="text-sm font-bold text-slate-900">{t.name}</p>
                <p className="text-xs text-slate-500">{t.domain} Intern · {t.college}</p>
              </div>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
