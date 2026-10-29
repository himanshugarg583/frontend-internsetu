"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Field, Input } from "@/components/ui";
import { ApiError, errorMessage } from "@/lib/api/client";
import { authApi } from "@/lib/api/endpoints";
import { loginSchema, type LoginValues } from "@/lib/validation";
import { setPendingOtp, useAuth } from "@/store/auth-store";
import { useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const login = useAuth((s) => s.login);
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (v: LoginValues) => {
    setError(null);
    try {
      const user = await login(v.email, v.password);
      router.push(user.role === "admin" ? "/admin" : "/dashboard");
    } catch (e) {
      if (e instanceof ApiError && e.code === "EMAIL_NOT_VERIFIED") {
        setPendingOtp({ purpose: "register", email: v.email.trim() });
        await authApi.sendOtp(v.email.trim()).catch(() => undefined);
        router.push("/verify-otp");
        return;
      }
      setError(errorMessage(e));
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">Welcome back</h1>
      <p className="mt-1 text-sm text-slate-500">Sign in to your student or admin dashboard.</p>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        <Field label="Email" required error={errors.email?.message}>{(id, d) => <Input id={id} aria-describedby={d} type="email" autoComplete="email" invalid={!!errors.email} {...register("email")} />}</Field>
        <Field label="Password" required error={errors.password?.message}>{(id, d) => <Input id={id} aria-describedby={d} type="password" autoComplete="current-password" invalid={!!errors.password} {...register("password")} />}</Field>
        <div className="flex justify-end"><Link href="/forgot-password" className="text-sm text-blue-600 hover:underline">Forgot password?</Link></div>
        {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <Button type="submit" className="w-full" loading={isSubmitting}>Sign in</Button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">New to Infovance Technology? <Link href="/register" className="font-medium text-blue-600 hover:underline">Create an account</Link></p>
    </div>
  );
}
