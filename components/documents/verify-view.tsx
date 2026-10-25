"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { CheckCircle2, GraduationCap, SearchX, XCircle } from "lucide-react";
import { Button, Card, DemoBanner, Field, Input, InfoRow } from "@/components/ui";
import { sampleVerifiableCertificates } from "@/data";
import { useDemoStore } from "@/store/demo-store";
import { formatDate } from "@/lib/utils";

export function VerifyView() {
  const params = useSearchParams();
  const [input, setInput] = useState(params.get("id") ?? "");
  const [query, setQuery] = useState(params.get("id") ?? "");
  const certs = useDemoStore((s) => s.certificates);
  const all = [...certs, ...sampleVerifiableCertificates];
  const found = query ? all.find((c) => c.verificationId.toLowerCase() === query.trim().toLowerCase()) : undefined;

  const submit = (e: FormEvent) => { e.preventDefault(); setQuery(input); };

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <Link href="/" className="mb-6 flex items-center gap-2 text-xl font-bold"><GraduationCap className="h-7 w-7 text-blue-600" aria-hidden /> InternSetu</Link>
      <h1 className="text-2xl font-bold">Verify a Certificate</h1>
      <p className="mt-1 text-sm text-slate-500">Enter a certificate verification ID.</p>
      <DemoBanner className="mt-4">Demo verification page — checks local mock data only. Try <button type="button" className="font-mono underline" onClick={() => { setInput(sampleVerifiableCertificates[0].verificationId); setQuery(sampleVerifiableCertificates[0].verificationId); }}>{sampleVerifiableCertificates[0].verificationId}</button>.</DemoBanner>
      <form onSubmit={submit} className="mt-6 flex items-end gap-2">
        <div className="flex-1"><Field label="Verification ID">{(id) => <Input id={id} value={input} onChange={(e) => setInput(e.target.value)} placeholder="ISX-CERT-..." />}</Field></div>
        <Button type="submit" disabled={!input.trim()}>Verify</Button>
      </form>
      {query && (
        <Card className="mt-6">
          {!found ? (
            <div className="flex items-center gap-3 text-red-700"><SearchX className="h-6 w-6" aria-hidden /> No certificate found for “{query}”.</div>
          ) : (
            <>
              <div className={`mb-3 flex items-center gap-2 font-semibold ${found.status === "issued" ? "text-emerald-700" : found.status === "revoked" ? "text-red-700" : "text-blue-700"}`}>
                {found.status === "revoked" ? <XCircle className="h-5 w-5" aria-hidden /> : <CheckCircle2 className="h-5 w-5" aria-hidden />}
                {found.status === "issued" ? "Sample certificate found (demo record)" : found.status === "revoked" ? "Certificate revoked" : "Certificate processing"}
              </div>
              <dl className="divide-y divide-slate-100">
                <InfoRow label="Holder" value={found.holderName} />
                <InfoRow label="Domain" value={found.domainName} />
                <InfoRow label="Intern ID" value={found.internId} />
                <InfoRow label="Duration" value={`${formatDate(found.startDate)} – ${formatDate(found.endDate)}`} />
                <InfoRow label="Generated" value={formatDate(found.issuedAt)} />
              </dl>
              <p className="mt-3 text-xs text-amber-700">This is a demo record and does not represent an officially issued certificate.</p>
            </>
          )}
        </Card>
      )}
    </div>
  );
}
