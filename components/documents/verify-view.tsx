"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { BrandMark } from "@/components/brand-mark";
import { ShapeShow } from "@/components/landing/home3d/shape-show";
import { AlertTriangle, Award, CheckCircle2, SearchX, XCircle } from "lucide-react";
import { Button, Card, DemoBanner, Field, Input, InfoRow, Spinner } from "@/components/ui";
import { ApiError, errorMessage, API_URL } from "@/lib/api/client";
import { publicApi } from "@/lib/api/endpoints";
import { mapVerifiedCertificate } from "@/lib/api/mappers";
import { useQuery } from "@/lib/api/query";
import { formatDate } from "@/lib/utils";

const VALID_ID = /^[A-Z0-9-]{6,40}$/i;

export function VerifyView({ initialId }: { initialId?: string }) {
  const params = useSearchParams();
  const start = initialId ?? params.get("id") ?? "";
  const [input, setInput] = useState(start);
  const [query, setQuery] = useState(start.trim());
  const valid = VALID_ID.test(query);
  const result = useQuery(query && valid ? `verify:${query.toUpperCase()}` : null, () => publicApi.verifyCertificate(query));
  const notFound = (query && !valid) || (result.error instanceof ApiError && (result.error.status === 404 || result.error.status === 400));
  const found = result.data ? mapVerifiedCertificate(result.data) : undefined;

  const submit = (e: FormEvent) => { e.preventDefault(); setQuery(input.trim()); };

  // The shield turns into a tick or a cross with the result.
  const shape = found ? (found.status === "issued" ? "approved" : "rejected") : notFound ? "rejected" : "cybersecurity";

  return (
    <div className="auth3d min-h-screen">
    <div className="mx-auto grid max-w-6xl items-center gap-x-12 px-4 py-10 sm:px-6 lg:min-h-screen lg:grid-cols-[1fr_36rem]">
    <ShapeShow shapes={[shape]} className="order-last h-64 lg:order-first lg:h-[30rem]" />
    <div className="rise3d w-full"><div className="slab3d rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
      <Link href="/" className="mb-6 flex items-center gap-2 text-xl font-bold"><BrandMark size={36} /></Link>
      <h1 className="text-2xl font-bold">Verify a Certificate</h1>
      <p className="mt-1 text-sm text-slate-500">Enter a certificate verification ID.</p>
      <DemoBanner className="mt-4">The verification ID is printed on the certificate (e.g. ISC-XXXXXXXXXXXX) and encoded in its QR code.</DemoBanner>
      <form onSubmit={submit} className="mt-6 flex items-end gap-2">
        <div className="flex-1"><Field label="Verification ID">{(id) => <Input id={id} value={input} onChange={(e) => setInput(e.target.value)} placeholder="ISC-..." />}</Field></div>
        <Button type="submit" disabled={!input.trim()}>Verify</Button>
      </form>
      {query && (
        <Card className="mt-6">
          {result.loading ? (
            <Spinner label="Verifying certificate" />
          ) : notFound ? (
            <div className="flex items-center gap-3 text-red-700"><SearchX className="h-6 w-6" aria-hidden /> No certificate found for “{query}”.</div>
          ) : result.error ? (
            <div className="flex items-center gap-3 text-red-700"><AlertTriangle className="h-6 w-6" aria-hidden /> {errorMessage(result.error)}</div>
          ) : found ? (
            <>
              <div className={`mb-3 flex items-center gap-2 font-semibold ${found.status === "issued" ? "text-emerald-700" : "text-red-700"}`}>
                {found.status === "revoked" ? <XCircle className="h-5 w-5" aria-hidden /> : <CheckCircle2 className="h-5 w-5" aria-hidden />}
                {found.status === "issued" ? "Valid certificate" : "Certificate revoked"}
              </div>
              <dl className="divide-y divide-slate-100">
                <InfoRow label="Holder" value={found.holderName} />
                <InfoRow label="Domain" value={found.domainName} />
                <InfoRow label="Intern ID" value={found.internId} />
                <InfoRow label="Duration" value={`${formatDate(found.startDate)} – ${formatDate(found.endDate)}`} />
                <InfoRow label="Issued" value={formatDate(found.issuedAt)} />
                {found.revokedAt && <InfoRow label="Revoked" value={formatDate(found.revokedAt)} />}
              </dl>
              <div className="mt-5 border-t border-slate-100 pt-4 flex justify-end">
                <a
                  href={`${API_URL}/certificates/verify/${encodeURIComponent(query)}/certificate`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
                >
                  <Award className="h-4 w-4" aria-hidden /> View Original Certificate
                </a>
              </div>
            </>
          ) : null}
        </Card>
      )}
    </div></div>
    </div>
    </div>
  );
}
