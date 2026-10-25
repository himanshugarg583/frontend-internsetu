"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button, Card, CardTitle, DemoBanner, Field, Input, Tabs } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { Avatar } from "@/components/layout/header";
import { PageHeader } from "@/components/admin/admin-ui";
import { useCurrentUser } from "@/hooks/use-profile";
import { useDemoStore } from "@/store/demo-store";
import type { NotificationPreferences } from "@/types";

const profileSchema = z.object({
  fullName: z.string().trim().min(3, "Name must be at least 3 characters").max(60),
  phone: z.string().trim().regex(/^\+?91?[ -]?[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  avatarUrl: z.union([z.literal(""), z.string().trim().url("Enter a valid image URL")]),
});

const passwordSchema = z
  .object({
    current: z.string().min(1, "Current password is required"),
    next: z.string().min(8, "At least 8 characters").regex(/[A-Z]/, "Include an uppercase letter").regex(/[0-9]/, "Include a number").regex(/[^A-Za-z0-9]/, "Include a special character"),
    confirm: z.string().min(1, "Confirm your new password"),
  })
  .refine((v) => v.next === v.confirm, { path: ["confirm"], message: "Passwords do not match" });

const platformSchema = z.object({
  platformName: z.string().trim().min(2, "Platform name is required").max(40),
  supportEmail: z.string().trim().email("Enter a valid email"),
  supportPhone: z.string().trim().min(8, "Enter a valid phone number"),
  address: z.string().trim().min(10, "Address must be at least 10 characters"),
  certificateFee: z.coerce.number<number>().min(0, "Fee cannot be negative").max(100000),
  gstEnabled: z.boolean(),
  gstRate: z.coerce.number<number>().min(0, "Rate cannot be negative").max(28, "Max 28%"),
});

function ProfileSection() {
  const user = useCurrentUser();
  const updateProfile = useDemoStore((s) => s.updateProfile);
  const toast = useToast();
  const { register, handleSubmit, control, formState: { errors, isDirty } } = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: { fullName: user?.fullName ?? "", phone: user?.phone ?? "", avatarUrl: user?.avatarUrl ?? "" },
  });
  const [watchedName, watchedAvatar] = useWatch({ control, name: ["fullName", "avatarUrl"] });
  if (!user) return null;
  const preview = { fullName: watchedName || user.fullName, avatarUrl: watchedAvatar || null };
  return (
    <Card>
      <CardTitle>Admin profile</CardTitle>
      <form noValidate onSubmit={handleSubmit((v) => { updateProfile({ fullName: v.fullName, phone: v.phone, avatarUrl: v.avatarUrl || null }); toast("Profile updated in local demo state."); })} className="space-y-4">
        <div className="flex items-center gap-4"><Avatar user={preview} size={56} /><p className="text-sm text-slate-500">Avatar uses the image URL below, or your initials.</p></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" required error={errors.fullName?.message}>{(id, d) => <Input id={id} aria-describedby={d} invalid={!!errors.fullName} {...register("fullName")} />}</Field>
          <Field label="Email" hint="Email cannot be changed in the demo">{(id, d) => <Input id={id} aria-describedby={d} value={user.email} disabled readOnly />}</Field>
          <Field label="Phone" required error={errors.phone?.message}>{(id, d) => <Input id={id} aria-describedby={d} invalid={!!errors.phone} {...register("phone")} />}</Field>
          <Field label="Profile image URL" error={errors.avatarUrl?.message}>{(id, d) => <Input id={id} aria-describedby={d} placeholder="https://…" invalid={!!errors.avatarUrl} {...register("avatarUrl")} />}</Field>
        </div>
        <div className="flex justify-end"><Button type="submit" disabled={!isDirty}>Save profile</Button></div>
      </form>
    </Card>
  );
}

function SecuritySection() {
  const changePassword = useDemoStore((s) => s.changePassword);
  const toast = useToast();
  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm<z.infer<typeof passwordSchema>>({ resolver: zodResolver(passwordSchema) });
  return (
    <Card>
      <CardTitle>Change password</CardTitle>
      <DemoBanner className="mb-4">Demo only: the password is updated in this browser tab&apos;s session memory. Nothing is sent to or secured on a server.</DemoBanner>
      <form noValidate className="grid gap-4 sm:max-w-md" onSubmit={handleSubmit((v) => {
        const res = changePassword(v.current, v.next);
        if (!res.ok) { setError("current", { message: res.error }); return; }
        reset({ current: "", next: "", confirm: "" });
        toast("Demo password updated for this session (not a real server change).", "info");
      })}>
        <Field label="Current password" required error={errors.current?.message}>{(id, d) => <Input id={id} type="password" autoComplete="current-password" aria-describedby={d} invalid={!!errors.current} {...register("current")} />}</Field>
        <Field label="New password" required hint="8+ characters with uppercase, number and symbol" error={errors.next?.message}>{(id, d) => <Input id={id} type="password" autoComplete="new-password" aria-describedby={d} invalid={!!errors.next} {...register("next")} />}</Field>
        <Field label="Confirm new password" required error={errors.confirm?.message}>{(id, d) => <Input id={id} type="password" autoComplete="new-password" aria-describedby={d} invalid={!!errors.confirm} {...register("confirm")} />}</Field>
        <div><Button type="submit">Update password (demo)</Button></div>
      </form>
    </Card>
  );
}

const notificationLabels: Record<keyof NotificationPreferences, string> = {
  newSubmission: "Email me when a new task submission arrives",
  paymentUpdates: "Payment status updates",
  newRegistration: "New student registrations",
  weeklyReport: "Weekly summary report",
};

function PlatformSection() {
  const settings = useDemoStore((s) => s.settings);
  const updateSettings = useDemoStore((s) => s.updateSettings);
  const toast = useToast();
  const [prefs, setPrefs] = useState(settings.notifications);
  const { register, handleSubmit, control, formState: { errors } } = useForm<z.input<typeof platformSchema>, unknown, z.output<typeof platformSchema>>({
    resolver: zodResolver(platformSchema),
    defaultValues: { platformName: settings.platformName, supportEmail: settings.supportEmail, supportPhone: settings.supportPhone, address: settings.address, certificateFee: settings.certificateFee, gstEnabled: settings.gstEnabled, gstRate: settings.gstRate },
  });
  const [feeRaw, gstOn, rateRaw] = useWatch({ control, name: ["certificateFee", "gstEnabled", "gstRate"] });
  const fee = Number(feeRaw) || 0;
  const rate = Number(rateRaw) || 0;
  const total = fee + (gstOn ? (fee * rate) / 100 : 0);
  return (
    <form noValidate onSubmit={handleSubmit((v) => { updateSettings({ ...v, notifications: prefs }); toast("Platform settings saved to demo state."); })} className="space-y-4">
      <Card>
        <CardTitle>Platform details</CardTitle>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Platform display name" required error={errors.platformName?.message}>{(id, d) => <Input id={id} aria-describedby={d} invalid={!!errors.platformName} {...register("platformName")} />}</Field>
          <Field label="Support email" required error={errors.supportEmail?.message}>{(id, d) => <Input id={id} type="email" aria-describedby={d} invalid={!!errors.supportEmail} {...register("supportEmail")} />}</Field>
          <Field label="Support phone" required error={errors.supportPhone?.message}>{(id, d) => <Input id={id} aria-describedby={d} invalid={!!errors.supportPhone} {...register("supportPhone")} />}</Field>
          <Field label="Contact address" required error={errors.address?.message}>{(id, d) => <Input id={id} aria-describedby={d} invalid={!!errors.address} {...register("address")} />}</Field>
        </div>
      </Card>
      <Card>
        <CardTitle>Fees & tax (display / demo only)</CardTitle>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Currency">{(id) => <Input id={id} value="INR (₹)" disabled readOnly />}</Field>
          <Field label="Certificate fee (₹)" required error={errors.certificateFee?.message}>{(id, d) => <Input id={id} type="number" min={0} aria-describedby={d} invalid={!!errors.certificateFee} {...register("certificateFee")} />}</Field>
          <Field label="GST rate (%)" error={errors.gstRate?.message}>{(id, d) => <Input id={id} type="number" min={0} step="0.5" disabled={!gstOn} aria-describedby={d} invalid={!!errors.gstRate} {...register("gstRate")} />}</Field>
        </div>
        <label className="mt-4 flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" {...register("gstEnabled")} /> Apply GST to certificate fee</label>
        <p className="mt-3 text-sm text-slate-500">Preview total shown to students: <strong className="text-slate-800">₹{total.toFixed(2)}</strong>. Existing demo payment records are not changed.</p>
      </Card>
      <Card>
        <CardTitle>Notification preferences</CardTitle>
        <fieldset className="space-y-2">
          <legend className="sr-only">Notification preferences</legend>
          {(Object.keys(notificationLabels) as (keyof NotificationPreferences)[]).map((k) => (
            <label key={k} className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={prefs[k]} onChange={(e) => setPrefs((p) => ({ ...p, [k]: e.target.checked }))} className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
              {notificationLabels[k]}
            </label>
          ))}
        </fieldset>
        <p className="mt-3 text-xs text-slate-500">Offer letter and certificate templates continue to use the existing static configuration; they are not editable here.</p>
      </Card>
      <div className="flex justify-end"><Button type="submit">Save platform settings</Button></div>
    </form>
  );
}

type TabKey = "profile" | "security" | "platform";

export function AdminSettingsView() {
  const [tab, setTab] = useState<TabKey>("profile");
  return (
    <div>
      <PageHeader title="Settings" description="Settings are kept in in-memory demo state for this session. No sensitive data is written to localStorage." />
      <div className="mb-6"><Tabs<TabKey> label="Settings sections" value={tab} onChange={setTab} tabs={[{ value: "profile", label: "Admin Profile" }, { value: "security", label: "Security" }, { value: "platform", label: "Platform Settings" }]} /></div>
      {tab === "profile" && <ProfileSection />}
      {tab === "security" && <SecuritySection />}
      {tab === "platform" && <PlatformSection />}
    </div>
  );
}
