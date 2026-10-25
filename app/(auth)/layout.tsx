import type { ReactNode } from "react";
import { GraduationCap } from "lucide-react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-[42%] flex-col justify-between bg-[#0f172a] p-10 text-white lg:flex">
        <div className="flex items-center gap-2 text-xl font-bold"><GraduationCap className="h-7 w-7 text-blue-400" aria-hidden /> InternSetu</div>
        <div>
          <h2 className="text-3xl font-bold leading-tight">Virtual internships, real skills, verifiable certificates.</h2>
          <p className="mt-4 text-slate-300">Pick a domain, complete hands-on tasks and track your progress — all in one dashboard.</p>
        </div>
        <p className="text-xs text-slate-400">Frontend demo · all data is local mock data.</p>
      </aside>
      <main className="flex flex-1 items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md">
          <div className="mb-6 flex items-center gap-2 text-xl font-bold text-slate-900 lg:hidden"><GraduationCap className="h-7 w-7 text-blue-600" aria-hidden /> InternSetu</div>
          {children}
        </div>
      </main>
    </div>
  );
}
