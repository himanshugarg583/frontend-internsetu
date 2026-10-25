"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound } from "lucide-react";
import { Button, DemoBanner, EmptyState, Field, Input } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { resetSchema, type ResetValues } from "@/lib/validation";
import { useDemoStore } from "@/store/demo-store";

export default function ResetPasswordPage() {
  const router = useRouter();
  const toast = useToast();
  const pending = useDemoStore((s) => s.pendingOtp);
  const hydrated = useDemoStore((s) => s.hydrated);
  const reset = useDemoStore((s) => s.resetPassword);
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ResetValues>({ resolver: zodResolver(resetSchema) });

  if (hydrated && (!pending || pending.purpose !== "reset"))
    return <EmptyState icon={<KeyRound className="h-6 w-6" />} title="No reset in progress" description="Start from the Forgot Password screen." action={<Link href="/forgot-password" className="text-blue-600 hover:underline">Forgot password</Link>} />;

  const onSubmit = async (v: ResetValues) => {
    setError(null);
    await new Promise((r) => setTimeout(r, 400));
    const res = reset(v.otp, v.password);
    if (res.ok) { toast("Demo password updated. Please sign in."); router.push("/login"); }
    else setError(res.error);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">Reset password</h1>
      <p className="mt-1 text-sm text-slate-500">Resetting password for <strong>{pending?.email}</strong>.</p>
      <DemoBanner className="mt-4">Demo mode — no email was sent. Your demo reset code is <strong className="tracking-widest">{pending?.code}</strong>.</DemoBanner>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        <Field label="Reset code" required error={errors.otp?.message}>{(id, d) => <Input id={id} aria-describedby={d} inputMode="numeric" maxLength={6} invalid={!!errors.otp} {...register("otp")} />}</Field>
        <Field label="New password" required error={errors.password?.message} hint="8+ chars, one uppercase, one number">{(id, d) => <Input id={id} aria-describedby={d} type="password" autoComplete="new-password" invalid={!!errors.password} {...register("password")} />}</Field>
        <Field label="Confirm new password" required error={errors.confirmPassword?.message}>{(id, d) => <Input id={id} aria-describedby={d} type="password" autoComplete="new-password" invalid={!!errors.confirmPassword} {...register("confirmPassword")} />}</Field>
        {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <Button type="submit" className="w-full" loading={isSubmitting}>Update password</Button>
      </form>
    </div>
  );
}
