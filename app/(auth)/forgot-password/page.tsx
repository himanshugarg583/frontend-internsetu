"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, DemoBanner, Field, Input } from "@/components/ui";
import { forgotSchema, type ForgotValues } from "@/lib/validation";
import { useDemoStore } from "@/store/demo-store";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const request = useDemoStore((s) => s.requestPasswordReset);
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ForgotValues>({ resolver: zodResolver(forgotSchema) });

  const onSubmit = async (v: ForgotValues) => {
    setError(null);
    await new Promise((r) => setTimeout(r, 400));
    const res = request(v.email);
    if (res.ok) router.push("/reset-password");
    else setError(res.error);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">Forgot password</h1>
      <p className="mt-1 text-sm text-slate-500">Enter your account email to get a reset code.</p>
      <DemoBanner className="mt-4">Demo flow — no email will be sent. The reset code is shown on the next screen.</DemoBanner>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        <Field label="Email" required error={errors.email?.message}>{(id, d) => <Input id={id} aria-describedby={d} type="email" invalid={!!errors.email} {...register("email")} />}</Field>
        {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <Button type="submit" className="w-full" loading={isSubmitting}>Continue</Button>
      </form>
      <p className="mt-6 text-center text-sm"><Link href="/login" className="text-blue-600 hover:underline">Back to sign in</Link></p>
    </div>
  );
}
