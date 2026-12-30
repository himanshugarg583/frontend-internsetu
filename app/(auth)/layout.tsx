import type { ReactNode } from "react";
import { BrandMark } from "@/components/brand-mark";
import { Scene } from "@/components/landing/home3d/scene";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="auth3d flex min-h-screen">
      <aside className="sky3d-night relative isolate hidden w-[42%] text-white lg:block">
        <div className="sticky top-0 flex h-screen flex-col justify-between p-10">
          <BrandMark light size={40} />
          <Scene name="hero" className="-mx-10 min-h-0 flex-1" />
          <div>
            <h2 className="text-3xl font-bold leading-tight">Virtual internships, real skills, verifiable certificates.</h2>
            <p className="mt-4 text-slate-300">Pick a domain, complete hands-on tasks and track your progress — all in one dashboard.</p>
          </div>
          <p className="mt-8 text-xs text-slate-400">© Infovance Technology</p>
        </div>
      </aside>
      <main className="flex flex-1 items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md">
          <div className="mb-6 lg:hidden"><BrandMark size={36} /></div>
          <div className="rise3d"><div className="slab3d rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">{children}</div></div>
        </div>
      </main>
    </div>
  );
}
