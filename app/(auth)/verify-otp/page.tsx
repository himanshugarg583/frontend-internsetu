"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, DemoBanner, EmptyState, Field, Input } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { otpSchema, type OtpValues } from "@/lib/validation";
import { useDemoStore } from "@/store/demo-store";
import { MailQuestion } from "lucide-react";

export default function VerifyOtpPage() {
  const router = useRouter();
  const toast = useToast();
  const pending = useDemoStore((s) => s.pendingOtp);
  const hydrated = useDemoStore((s) => s.hydrated);
  const verifyOtp = useDemoStore((s) => s.verifyOtp);
  const resendOtp = useDemoStore((s) => s.resendOtp);
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<OtpValues>({ resolver: zodResolver(otpSchema) });

  if (hydrated && (!pending || pending.purpose !== "register"))
    return <EmptyState icon={<MailQuestion className="h-6 w-6" />} title="No verification in progress" description="Register a new demo account to verify an email." action={<Link href="/register" className="text-blue-600 hover:underline">Go to registration</Link>} />;

  const onSubmit = async (v: OtpValues) => {
    setError(null);
    await new Promise((r) => setTimeout(r, 300));
    const res = verifyOtp(v.otp);
    if (res.ok) { toast("Email verified (demo)."); router.push("/dashboard"); }
    else setError(res.error);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">Verify your email</h1>
      <p className="mt-1 text-sm text-slate-500">Enter the 6-digit code for <strong>{pending?.email}</strong>.</p>
      <DemoBanner className="mt-4">Demo mode — no email has been sent. Your demo code is <strong className="tracking-widest">{pending?.code}</strong>.</DemoBanner>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        <Field label="Verification code" required error={errors.otp?.message}>{(id, d) => <Input id={id} aria-describedby={d} inputMode="numeric" maxLength={6} autoComplete="one-time-code" className="text-center text-lg tracking-[0.5em]" invalid={!!errors.otp} {...register("otp")} />}</Field>
        {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <Button type="submit" className="w-full" loading={isSubmitting}>Verify</Button>
        <Button variant="ghost" className="w-full" onClick={() => { resendOtp(); toast("Demo code regenerated — see banner above.", "info"); }}>Resend code (demo)</Button>
      </form>
    </div>
  );
}
