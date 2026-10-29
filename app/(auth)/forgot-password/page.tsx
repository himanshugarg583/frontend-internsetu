"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Field, Input } from "@/components/ui";
import { errorMessage } from "@/lib/api/client";
import { authApi } from "@/lib/api/endpoints";
import { forgotSchema, type ForgotValues } from "@/lib/validation";
import { setPendingOtp } from "@/store/auth-store";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ForgotValues>({ resolver: zodResolver(forgotSchema) });

  const onSubmit = async (v: ForgotValues) => {
    setError(null);
    try {
      await authApi.forgot(v.email.trim());
      setPendingOtp({ purpose: "reset", email: v.email.trim() });
      router.push("/reset-password");
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">Forgot password</h1>
      <p className="mt-1 text-sm text-slate-500">Enter your account email to get a reset code.</p>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        <Field label="Email" required error={errors.email?.message}>{(id, d) => <Input id={id} aria-describedby={d} type="email" invalid={!!errors.email} {...register("email")} />}</Field>
        {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <Button type="submit" className="w-full" loading={isSubmitting}>Continue</Button>
      </form>
      <p className="mt-6 text-center text-sm"><Link href="/login" className="text-blue-600 hover:underline">Back to sign in</Link></p>
    </div>
  );
}
