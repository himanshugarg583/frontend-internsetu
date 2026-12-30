"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { BadgeCheck, Camera, LogOut, ShieldCheck } from "lucide-react";
import { Avatar } from "@/components/layout/header";
import { LoginDevicesCard } from "@/components/profile/login-devices-card";
import { Badge, Button, Card, CardTitle, Field, Input, PageHeader, Select, Tabs } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { useProfile } from "@/hooks/use-profile";
import { formatDate } from "@/lib/utils";
import {
  academicSchema, changePasswordSchema, personalSchema, yearOptions,
  type AcademicValues, type ChangePasswordValues, type PersonalValues,
} from "@/lib/validation";
import type { User } from "@/types";

type Tab = "personal" | "academic" | "settings";

export function ProfileView() {
  const { user, updateProfile, logout } = useProfile();
  const router = useRouter();
  const toast = useToast();
  const [tab, setTab] = useState<Tab>("personal");
  const fileRef = useRef<HTMLInputElement>(null);
  if (!user) return null;

  const onPhoto = (file?: File) => {
    if (!file) return;
    if (!["image/jpeg", "image/png"].includes(file.type)) return toast("Only JPG or PNG images are allowed.", "error");
    if (file.size > 2 * 1024 * 1024) return toast("Image must be under 2MB.", "error");
    const reader = new FileReader();
    reader.onload = () => { void updateProfile({ avatarUrl: String(reader.result) }); toast("Profile photo updated on this device."); };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="My Profile" description="View and update your personal information." />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <Tabs<Tab> label="Profile sections" value={tab} onChange={setTab} tabs={[{ value: "personal", label: "Personal Details" }, { value: "academic", label: "Academic Details" }, { value: "settings", label: "Account Settings" }]} />
          <div className="pt-5">
            {tab === "personal" && <PersonalForm key={`p-${user.fullName}-${user.phone}`} user={user} />}
            {tab === "academic" && <AcademicForm key={`a-${user.college}`} user={user} />}
            {tab === "settings" && <SettingsPanel onLogout={() => { void logout().then(() => router.push("/login")); }} onPasswordChanged={() => router.push("/login")} />}
          </div>
        </Card>
        <div className="space-y-6">
          <Card className="text-center">
            <CardTitle className="justify-center">Profile Photo</CardTitle>
            <div className="flex justify-center"><Avatar user={user} size={96} /></div>
            <input ref={fileRef} type="file" accept="image/png,image/jpeg" className="sr-only" id="photo-input" onChange={(e) => onPhoto(e.target.files?.[0])} aria-label="Upload profile photo" />
            <div className="mt-4 flex justify-center gap-2">
              <Button size="sm" variant="outline" onClick={() => fileRef.current?.click()}><Camera className="h-4 w-4" aria-hidden /> Change Photo</Button>
              {user.avatarUrl && <Button size="sm" variant="ghost" onClick={() => void updateProfile({ avatarUrl: null })}>Remove</Button>}
            </div>
            <p className="mt-2 text-xs text-slate-400">JPG, PNG (Max 2MB) · stored on this device</p>
          </Card>
          <Card>
            <CardTitle>Account Status</CardTitle>
            <Badge tone={user.accountStatus === "active" ? "green" : "amber"} icon={<ShieldCheck className="h-3 w-3" aria-hidden />}>{user.accountStatus === "active" ? "Active" : "Pending verification"}</Badge>
            <p className="mt-3 text-sm text-slate-500">Member since {formatDate(user.joinedAt)}. Your account is in good standing.</p>
          </Card>
        </div>
      </div>
      <LoginDevicesCard />
    </div>
  );
}

function PersonalForm({ user }: { user: User }) {
  const { updateProfile } = useProfile();
  const toast = useToast();
  const { register, handleSubmit, formState: { errors, isSubmitting, isDirty }, reset } = useForm<PersonalValues>({
    resolver: zodResolver(personalSchema),
    defaultValues: { fullName: user.fullName, phone: user.phone, dob: user.dob, gender: user.gender, city: user.city },
  });
  const onSubmit = async (v: PersonalValues) => {
    const res = await updateProfile(v);
    if (!res.ok) { toast(res.error, "error"); return; }
    reset(v);
    toast("Profile updated.");
  };
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
      <div className="sm:col-span-2"><Field label="Full Name" required error={errors.fullName?.message}>{(id, d) => <Input id={id} aria-describedby={d} invalid={!!errors.fullName} {...register("fullName")} />}</Field></div>
      <div className="sm:col-span-2">
        <Field label="Email" required hint="Email cannot be changed.">
          {(id, d) => <div className="flex items-center gap-2"><Input id={id} aria-describedby={d} value={user.email} disabled readOnly />{user.emailVerified ? <Badge tone="green" icon={<BadgeCheck className="h-3 w-3" aria-hidden />}>Verified</Badge> : <Badge tone="amber">Unverified</Badge>}</div>}
        </Field>
      </div>
      <Field label="Phone Number" required error={errors.phone?.message}>{(id, d) => <Input id={id} aria-describedby={d} type="tel" invalid={!!errors.phone} {...register("phone")} />}</Field>
      <Field label="Date of Birth" required error={errors.dob?.message}>{(id, d) => <Input id={id} aria-describedby={d} type="date" invalid={!!errors.dob} {...register("dob")} />}</Field>
      <Field label="Gender" required error={errors.gender?.message}>{(id, d) => <Select id={id} aria-describedby={d} {...register("gender")}>{["Male", "Female", "Other", "Prefer not to say"].map((g) => <option key={g}>{g}</option>)}</Select>}</Field>
      <Field label="City" required error={errors.city?.message}>{(id, d) => <Input id={id} aria-describedby={d} invalid={!!errors.city} {...register("city")} />}</Field>
      <div className="flex gap-2 sm:col-span-2">
        <Button type="submit" loading={isSubmitting} disabled={!isDirty}>Update Profile</Button>
        <Button variant="ghost" disabled={!isDirty} onClick={() => reset()}>Cancel</Button>
      </div>
    </form>
  );
}

function AcademicForm({ user }: { user: User }) {
  const { updateProfile } = useProfile();
  const toast = useToast();
  const { register, handleSubmit, formState: { errors, isSubmitting, isDirty }, reset } = useForm<AcademicValues>({
    resolver: zodResolver(academicSchema),
    defaultValues: { college: user.college, course: user.course, year: user.year },
  });
  const onSubmit = async (v: AcademicValues) => {
    const res = await updateProfile(v);
    if (!res.ok) { toast(res.error, "error"); return; }
    reset(v);
    toast("Academic details updated.");
  };
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
      <div className="sm:col-span-2"><Field label="College / University" required error={errors.college?.message}>{(id, d) => <Input id={id} aria-describedby={d} invalid={!!errors.college} {...register("college")} />}</Field></div>
      <Field label="Course" required error={errors.course?.message}>{(id, d) => <Input id={id} aria-describedby={d} invalid={!!errors.course} {...register("course")} />}</Field>
      <Field label="Year" required error={errors.year?.message}>{(id, d) => <Select id={id} aria-describedby={d} {...register("year")}>{yearOptions.map((y) => <option key={y}>{y}</option>)}</Select>}</Field>
      <div className="sm:col-span-2"><Button type="submit" loading={isSubmitting} disabled={!isDirty}>Update Academic Details</Button></div>
    </form>
  );
}

function SettingsPanel({ onLogout, onPasswordChanged }: { onLogout: () => void; onPasswordChanged: () => void }) {
  const { changePassword } = useProfile();
  const toast = useToast();
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ChangePasswordValues>({ resolver: zodResolver(changePasswordSchema) });
  const onSubmit = async (v: ChangePasswordValues) => {
    setError(null);
    const res = await changePassword(v.currentPassword, v.password);
    if (res.ok) { reset(); toast("Password changed. Please sign in again."); onPasswordChanged(); } else setError(res.error);
  };
  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <h3 className="font-semibold">Change Password</h3>
        <Field label="Current Password" required error={errors.currentPassword?.message}>{(id, d) => <Input id={id} aria-describedby={d} type="password" autoComplete="current-password" invalid={!!errors.currentPassword} {...register("currentPassword")} />}</Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="New Password" required error={errors.password?.message}>{(id, d) => <Input id={id} aria-describedby={d} type="password" autoComplete="new-password" invalid={!!errors.password} {...register("password")} />}</Field>
          <Field label="Confirm Password" required error={errors.confirmPassword?.message}>{(id, d) => <Input id={id} aria-describedby={d} type="password" autoComplete="new-password" invalid={!!errors.confirmPassword} {...register("confirmPassword")} />}</Field>
        </div>
        {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <Button type="submit" loading={isSubmitting}>Update Password</Button>
      </form>
      <div className="border-t border-slate-100 pt-5">
        <h3 className="font-semibold">Session</h3>
        <p className="mt-1 text-sm text-slate-500">Sign out of all your sessions.</p>
        <Button variant="danger" className="mt-3" onClick={onLogout}><LogOut className="h-4 w-4" aria-hidden /> Logout</Button>
      </div>
    </div>
  );
}
