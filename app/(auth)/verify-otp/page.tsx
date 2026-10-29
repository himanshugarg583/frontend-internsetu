"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, DemoBanner, EmptyState, Field, Input, Spinner } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { errorMessage } from "@/lib/api/client";
import { authApi } from "@/lib/api/endpoints";
import { otpSchema, type OtpValues } from "@/lib/validation";
import { getPendingOtp, setPendingOtp, type PendingOtp } from "@/store/auth-store";
import { MailQuestion } from "lucide-react";

export default function VerifyOtpPage() {
  const router = useRouter();
  const toast = useToast();
  const [pending, setPending] = useState<PendingOtp | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [resending, setResending] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<OtpValues>({ resolver: zodResolver(otpSchema) });

  useEffect(() => {
    // sessionStorage is only available after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPending(getPendingOtp());
  }, []);

  if (pending === undefined) return <Spinner label="Loading" />;
  if (!pending || pending.purpose !== "register")
    return <EmptyState icon={<MailQuestion className="h-6 w-6" />} title="No verification in progress" description="Register a new account to verify an email." action={<Link href="/register" className="text-blue-600 hover:underline">Go to registration</Link>} />;

  const onSubmit = async (v: OtpValues) => {
    setError(null);
    try {
      await authApi.verifyOtp(pending.email, v.otp);
      setPendingOtp(null);
      toast("Email verified. Please sign in.");
      router.push("/login");
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  const resend = async () => {
    setResending(true);
    try {
      await authApi.sendOtp(pending.email);
      toast("A new code has been sent to your email.", "info");
    } catch (e) {
      toast(errorMessage(e), "error");
    } finally {
      setResending(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">Verify your email</h1>
      <p className="mt-1 text-sm text-slate-500">Enter the 6-digit code for <strong>{pending.email}</strong>.</p>
      <DemoBanner className="mt-4">We&apos;ve emailed a 6-digit verification code to this address. It expires in a few minutes.</DemoBanner>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        <Field label="Verification code" required error={errors.otp?.message}>{(id, d) => <Input id={id} aria-describedby={d} inputMode="numeric" maxLength={6} autoComplete="one-time-code" className="text-center text-lg tracking-[0.5em]" invalid={!!errors.otp} {...register("otp")} />}</Field>
        {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <Button type="submit" className="w-full" loading={isSubmitting}>Verify</Button>
        <Button variant="ghost" className="w-full" loading={resending} onClick={() => void resend()}>Resend code</Button>
      </form>
    </div>
  );
}
