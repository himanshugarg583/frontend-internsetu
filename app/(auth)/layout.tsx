import type { ReactNode } from "react";
import { BrandMark } from "@/components/brand-mark";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-[42%] flex-col justify-between bg-[#0f172a] p-10 text-white lg:flex">
        <BrandMark light size={40} />
        <div>
          <h2 className="text-3xl font-bold leading-tight">Virtual internships, real skills, verifiable certificates.</h2>
          <p className="mt-4 text-slate-300">Pick a domain, complete hands-on tasks and track your progress â€” all in one dashboard.</p>
        </div>
        <p className="text-xs text-slate-400">Â© Infovance Technology</p>
      </aside>
      <main className="flex flex-1 items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md">
          <div className="mb-6 lg:hidden"><BrandMark size={36} /></div>
          {children}
        </div>
      </main>
    </div>
  );
}
