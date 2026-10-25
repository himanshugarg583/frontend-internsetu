"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, DemoBanner, Field, Input } from "@/components/ui";
import { ADMIN_DEMO_CREDENTIALS, DEMO_CREDENTIALS } from "@/data";
import { loginSchema, type LoginValues } from "@/lib/validation";
import { useDemoStore } from "@/store/demo-store";
import { useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const login = useDemoStore((s) => s.login);
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (v: LoginValues) => {
    setError(null);
    await new Promise((r) => setTimeout(r, 400));
    const res = login(v.email, v.password);
    if (res.ok) {
      const role = useDemoStore.getState().users.find((u) => u.id === useDemoStore.getState().currentUserId)?.role;
      router.push(role === "admin" ? "/admin" : "/dashboard");
    }
    else if (res.error === "VERIFY") router.push("/verify-otp");
    else setError(res.error);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">Welcome back</h1>
      <p className="mt-1 text-sm text-slate-500">Sign in to your student or admin dashboard.</p>
      <DemoBanner className="mt-4">
        Demo authentication — not secure, nothing is sent to a server. Use <strong>{DEMO_CREDENTIALS.email}</strong> / <strong>{DEMO_CREDENTIALS.password}</strong>.{" "}
        <span className="mt-1 flex flex-wrap gap-3">
          <button type="button" className="underline" onClick={() => { setValue("email", DEMO_CREDENTIALS.email); setValue("password", DEMO_CREDENTIALS.password); }}>Fill student demo</button>
          <button type="button" className="underline" onClick={() => { setValue("email", ADMIN_DEMO_CREDENTIALS.email); setValue("password", ADMIN_DEMO_CREDENTIALS.password); }}>Fill admin demo ({ADMIN_DEMO_CREDENTIALS.email} / {ADMIN_DEMO_CREDENTIALS.password})</button>
        </span>
      </DemoBanner>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        <Field label="Email" required error={errors.email?.message}>{(id, d) => <Input id={id} aria-describedby={d} type="email" autoComplete="email" invalid={!!errors.email} {...register("email")} />}</Field>
        <Field label="Password" required error={errors.password?.message}>{(id, d) => <Input id={id} aria-describedby={d} type="password" autoComplete="current-password" invalid={!!errors.password} {...register("password")} />}</Field>
        <div className="flex justify-end"><Link href="/forgot-password" className="text-sm text-blue-600 hover:underline">Forgot password?</Link></div>
        {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <Button type="submit" className="w-full" loading={isSubmitting}>Sign in</Button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">New to InternSetu? <Link href="/register" className="font-medium text-blue-600 hover:underline">Create an account</Link></p>
    </div>
  );
}
