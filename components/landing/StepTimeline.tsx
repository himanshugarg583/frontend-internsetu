import type { LucideIcon } from "lucide-react";

export interface Step {
  title: string;
  text: string;
  icon?: LucideIcon;
}

/** Vertical on mobile; horizontal on desktop unless `vertical` is set. */
export function StepTimeline({ steps, vertical = false }: { steps: Step[]; vertical?: boolean }) {
  if (vertical) {
    return (
      <ol className="relative mx-auto max-w-3xl">
        <span aria-hidden className="absolute bottom-6 left-5 top-6 w-0.5 bg-gradient-to-b from-indigo-500 via-blue-500 to-cyan-400 sm:left-6" />
        {steps.map(({ icon: Icon, title, text }, i) => (
          <li key={title} className="relative flex gap-5 pb-6 last:pb-0 sm:gap-7">
            <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-blue-500 text-sm font-bold text-white shadow-md ring-4 ring-white sm:h-12 sm:w-12">{i + 1}</span>
            <div className="flex-1 rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-blue-200 hover:shadow-md">
              <h3 className="flex items-center gap-2 font-bold text-slate-900">{Icon && <Icon className="h-5 w-5 text-blue-600" aria-hidden />}{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    );
  }
  const cols = { 3: "lg:grid-cols-3", 4: "lg:grid-cols-4", 5: "lg:grid-cols-5", 6: "lg:grid-cols-6" }[steps.length] ?? "lg:grid-cols-6";
  return (
    <ol className={`relative grid gap-0 lg:gap-4 ${cols}`}>
      <span aria-hidden className="absolute bottom-2 left-5 top-2 w-0.5 bg-gradient-to-b from-indigo-500 to-cyan-400 lg:hidden" />
      {steps.map(({ icon: Icon, title, text }, i) => (
        <li key={title} className="relative flex gap-4 pb-8 last:pb-0 lg:flex-col lg:items-center lg:pb-0 lg:text-center">
          {i < steps.length - 1 && <span aria-hidden className="absolute left-[calc(50%+1.5rem)] right-[calc(-50%+1.5rem)] top-5 hidden h-0.5 bg-gradient-to-r from-indigo-400 to-cyan-400 lg:block" />}
          <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-blue-500 text-sm font-bold text-white shadow-md ring-4 ring-white">{i + 1}</span>
          <div className="lg:mt-4">
            {Icon && <Icon className="mb-2 hidden h-5 w-5 text-blue-600 lg:mx-auto lg:block" aria-hidden />}
            <h3 className="text-sm font-bold text-slate-900">{title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-500 sm:text-sm">{text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
