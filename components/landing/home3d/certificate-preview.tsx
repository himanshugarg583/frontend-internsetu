"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/data/site";
import { SectionHeading } from "../SectionHeading";
import { CERTIFICATE_SIZE, drawCertificate } from "./certificate-art";
import { Scene } from "./scene";

/** The same artwork without 3D, for browsers that cannot run WebGL. */
function FlatCertificate({ name }: { name: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (ref.current) void drawCertificate(ref.current, name);
  }, [name]);
  return <canvas ref={ref} {...CERTIFICATE_SIZE} className="slab3d mx-auto h-auto max-h-full w-full max-w-xl rounded-lg" />;
}

/** The typed name only lives in this component; it is never sent or stored. */
export function CertificatePreview() {
  const [value, setValue] = useState("");
  const name = value.replace(/\s+/g, " ").trim();
  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-[6fr_5fr] lg:gap-14 lg:px-8">
        <Scene name="certificate" person={name} fallback={<FlatCertificate name={name} />} className="-mx-4 h-72 sm:mx-0 sm:h-[26rem] lg:h-[30rem]" />
        <div>
          <SectionHeading eyebrow="Your certificate" title="See your name on it" center={false}>
            Type your name to preview the certificate you will be working towards.
          </SectionHeading>
          <label htmlFor="certificate-name" className="mt-8 block text-sm font-semibold text-slate-900">Your name</label>
          <input
            id="certificate-name"
            type="text"
            autoComplete="off"
            spellCheck={false}
            maxLength={40}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            aria-describedby="certificate-note"
            className="mt-2 h-14 w-full max-w-md rounded-xl border border-slate-300 bg-white px-4 text-lg font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/15"
          />
          <p id="certificate-note" className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">
            This is only a sample. The real certificate unlocks after you meet the program&apos;s completion requirements. Your name stays on this page; we don&apos;t save it.
          </p>
          <Link href={siteConfig.routes.signup} className="btn-primary btn-lg mt-7">Get Started <ArrowRight className="h-4 w-4" aria-hidden /></Link>
        </div>
      </div>
    </section>
  );
}
