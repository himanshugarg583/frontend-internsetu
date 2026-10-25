"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, DemoBanner, Field, Input, Select } from "@/components/ui";
import { registerSchema, yearOptions, type RegisterValues } from "@/lib/validation";
import { useDemoStore } from "@/store/demo-store";

export default function RegisterPage() {
  const router = useRouter();
  const registerUser = useDemoStore((s) => s.register);
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema), defaultValues: { agree: false, year: "" } });

  const onSubmit = async ({ confirmPassword: _c, agree: _a, ...v }: RegisterValues) => {
    void _c; void _a;
    setError(null);
    await new Promise((r) => setTimeout(r, 400));
    const res = registerUser(v);
    if (res.ok) router.push("/verify-otp");
    else setError(res.error);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">Create your account</h1>
      <p className="mt-1 text-sm text-slate-500">Start your virtual internship journey.</p>
      <DemoBanner className="mt-4">Demo registration — your details stay in this browser tab only. Do not use a real password.</DemoBanner>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 grid gap-4 sm:grid-cols-2" noValidate>
        <div className="sm:col-span-2"><Field label="Full name" required error={errors.fullName?.message}>{(id, d) => <Input id={id} aria-describedby={d} autoComplete="name" invalid={!!errors.fullName} {...register("fullName")} />}</Field></div>
        <Field label="Email" required error={errors.email?.message}>{(id, d) => <Input id={id} aria-describedby={d} type="email" invalid={!!errors.email} {...register("email")} />}</Field>
        <Field label="Phone" required error={errors.phone?.message}>{(id, d) => <Input id={id} aria-describedby={d} type="tel" placeholder="+91 9876543210" invalid={!!errors.phone} {...register("phone")} />}</Field>
        <div className="sm:col-span-2"><Field label="College" required error={errors.college?.message}>{(id, d) => <Input id={id} aria-describedby={d} invalid={!!errors.college} {...register("college")} />}</Field></div>
        <Field label="Course" required error={errors.course?.message}>{(id, d) => <Input id={id} aria-describedby={d} placeholder="e.g. BCA" invalid={!!errors.course} {...register("course")} />}</Field>
        <Field label="Year" required error={errors.year?.message}>{(id, d) => <Select id={id} aria-describedby={d} invalid={!!errors.year} {...register("year")}><option value="">Select</option>{yearOptions.map((y) => <option key={y}>{y}</option>)}</Select>}</Field>
        <Field label="Password" required error={errors.password?.message} hint="8+ chars, one uppercase, one number">{(id, d) => <Input id={id} aria-describedby={d} type="password" autoComplete="new-password" invalid={!!errors.password} {...register("password")} />}</Field>
        <Field label="Confirm password" required error={errors.confirmPassword?.message}>{(id, d) => <Input id={id} aria-describedby={d} type="password" autoComplete="new-password" invalid={!!errors.confirmPassword} {...register("confirmPassword")} />}</Field>
        <div className="sm:col-span-2">
          <label className="flex items-start gap-2 text-sm text-slate-600"><input type="checkbox" className="mt-0.5 h-4 w-4 rounded border-slate-300" {...register("agree")} /> I agree to the terms and understand this is a demo.</label>
          {errors.agree && <p role="alert" className="mt-1 text-xs text-red-600">{errors.agree.message}</p>}
        </div>
        {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 sm:col-span-2">{error}</p>}
        <Button type="submit" className="sm:col-span-2" loading={isSubmitting}>Create account</Button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">Already have an account? <Link href="/login" className="font-medium text-blue-600 hover:underline">Sign in</Link></p>
    </div>
  );
}
