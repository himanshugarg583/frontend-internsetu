"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { Settings } from "lucide-react";
import { Button, Card, CardTitle, EmptyState, Field, Input, Tabs } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { Avatar } from "@/components/layout/header";
import { LoadingState, PageHeader } from "@/components/admin/admin-ui";
import { useProfile } from "@/hooks/use-profile";
import { errorMessage } from "@/lib/api/client";
import { adminApi } from "@/lib/api/endpoints";
import { mapSettings, normalizePhone } from "@/lib/api/mappers";
import { useQuery } from "@/lib/api/query";
import type { NotificationPreferences, PlatformSettings } from "@/types";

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
  supportEmail: z.union([z.literal(""), z.string().trim().email("Enter a valid email")]),
  supportPhone: z.union([z.literal(""), z.string().trim().transform(normalizePhone).pipe(z.string().regex(/^\+?[0-9]{10,15}$/, "Enter a valid phone number"))]),
});

function ProfileSection() {
  const { user, updateProfile } = useProfile();
  const toast = useToast();
  const { register, handleSubmit, control, reset, formState: { errors, isDirty, isSubmitting } } = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: { fullName: user?.fullName ?? "", phone: user?.phone ?? "", avatarUrl: user?.avatarUrl ?? "" },
  });
  const [watchedName, watchedAvatar] = useWatch({ control, name: ["fullName", "avatarUrl"] });
  if (!user) return null;
  const preview = { fullName: watchedName || user.fullName, avatarUrl: watchedAvatar || null };
  return (
    <Card>
      <CardTitle>Admin profile</CardTitle>
      <form noValidate onSubmit={handleSubmit(async (v) => { const res = await updateProfile({ fullName: v.fullName, phone: v.phone, avatarUrl: v.avatarUrl || null }); if (!res.ok) { toast(res.error, "error"); return; } reset(v); toast("Profile updated."); })} className="space-y-4">
        <div className="flex items-center gap-4"><Avatar user={preview} size={56} /><p className="text-sm text-slate-500">Avatar uses the image URL below, or your initials.</p></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" required error={errors.fullName?.message}>{(id, d) => <Input id={id} aria-describedby={d} invalid={!!errors.fullName} {...register("fullName")} />}</Field>
          <Field label="Email" hint="Email cannot be changed">{(id, d) => <Input id={id} aria-describedby={d} value={user.email} disabled readOnly />}</Field>
          <Field label="Phone" required error={errors.phone?.message}>{(id, d) => <Input id={id} aria-describedby={d} invalid={!!errors.phone} {...register("phone")} />}</Field>
          <Field label="Profile image URL" error={errors.avatarUrl?.message}>{(id, d) => <Input id={id} aria-describedby={d} placeholder="https://…" invalid={!!errors.avatarUrl} {...register("avatarUrl")} />}</Field>
        </div>
        <div className="flex justify-end"><Button type="submit" disabled={!isDirty} loading={isSubmitting}>Save profile</Button></div>
      </form>
    </Card>
  );
}

function SecuritySection() {
  const { changePassword } = useProfile();
  const router = useRouter();
  const toast = useToast();
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm<z.infer<typeof passwordSchema>>({ resolver: zodResolver(passwordSchema) });
  return (
    <Card>
      <CardTitle>Change password</CardTitle>
      <form noValidate className="grid gap-4 sm:max-w-md" onSubmit={handleSubmit(async (v) => {
        const res = await changePassword(v.current, v.next);
        if (!res.ok) { setError("current", { message: res.error }); return; }
        reset({ current: "", next: "", confirm: "" });
        toast("Password updated. Please sign in again.");
        router.push("/login");
      })}>
        <Field label="Current password" required error={errors.current?.message}>{(id, d) => <Input id={id} type="password" autoComplete="current-password" aria-describedby={d} invalid={!!errors.current} {...register("current")} />}</Field>
        <Field label="New password" required hint="8+ characters with uppercase, number and symbol" error={errors.next?.message}>{(id, d) => <Input id={id} type="password" autoComplete="new-password" aria-describedby={d} invalid={!!errors.next} {...register("next")} />}</Field>
        <Field label="Confirm new password" required error={errors.confirm?.message}>{(id, d) => <Input id={id} type="password" autoComplete="new-password" aria-describedby={d} invalid={!!errors.confirm} {...register("confirm")} />}</Field>
        <div><Button type="submit" loading={isSubmitting}>Update password</Button></div>
      </form>
    </Card>
  );
}

const notificationLabels: Record<keyof NotificationPreferences, string> = {
  emailOnSubmissionReview: "Email students when a task submission is reviewed",
  emailOnPayment: "Payment status updates",
  emailOnRegistration: "New student registrations",
  emailOnCertificate: "Email students when a certificate is issued",
  adminDigest: "Weekly summary report",
};

function PlatformSection() {
  const q = useQuery("admin:settings", adminApi.settings);
  if (q.loading) return <Card><LoadingState label="Loading settings" /></Card>;
  if (q.error || !q.data) return <Card><EmptyState icon={<Settings className="h-5 w-5" />} title="Could not load settings" description={errorMessage(q.error)} action={<Button variant="outline" onClick={() => void q.refetch()}>Try again</Button>} /></Card>;
  return <PlatformForm key={q.data.updatedAt} settings={mapSettings(q.data)} />;
}

function PlatformForm({ settings }: { settings: PlatformSettings }) {
  const toast = useToast();
  const [prefs, setPrefs] = useState(settings.notifications);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.input<typeof platformSchema>, unknown, z.output<typeof platformSchema>>({
    resolver: zodResolver(platformSchema),
    defaultValues: { platformName: settings.platformName, supportEmail: settings.supportEmail, supportPhone: settings.supportPhone },
  });
  const ro = settings.readOnly;
  const save = async (v: z.output<typeof platformSchema>) => {
    try {
      await adminApi.updateSettings({ platformName: v.platformName, supportEmail: v.supportEmail || null, supportPhone: v.supportPhone || null, notifications: prefs });
      toast("Platform settings saved.");
    } catch (e) {
      toast(errorMessage(e), "error");
    }
  };
  return (
    <form noValidate onSubmit={handleSubmit(save)} className="space-y-4">
      <Card>
        <CardTitle>Platform details</CardTitle>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Platform display name" required error={errors.platformName?.message}>{(id, d) => <Input id={id} aria-describedby={d} invalid={!!errors.platformName} {...register("platformName")} />}</Field>
          <Field label="Support email" error={errors.supportEmail?.message}>{(id, d) => <Input id={id} type="email" aria-describedby={d} invalid={!!errors.supportEmail} {...register("supportEmail")} />}</Field>
          <Field label="Support phone" error={errors.supportPhone?.message}>{(id, d) => <Input id={id} aria-describedby={d} invalid={!!errors.supportPhone} {...register("supportPhone")} />}</Field>
        </div>
      </Card>
      <Card>
        <CardTitle>Fees & tax (read-only)</CardTitle>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Currency">{(id) => <Input id={id} value={ro.currency === "INR" ? "INR (₹)" : ro.currency} disabled readOnly />}</Field>
          <Field label="Certificate fee (₹)">{(id) => <Input id={id} type="number" value={ro.certificateFee} disabled readOnly />}</Field>
          <Field label="GST rate (%)">{(id) => <Input id={id} type="number" value={ro.gstRate} disabled readOnly />}</Field>
        </div>
        <p className="mt-3 text-sm text-slate-500">Total shown to students: <strong className="text-slate-800">₹{ro.totalFee.toFixed(2)}</strong>. Fees, GST, durations ({ro.allowedDurationsWeeks.join(", ")} weeks) and the {ro.certificateMinProgress}% certificate threshold are configured on the server.</p>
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
      <div className="flex justify-end"><Button type="submit" loading={isSubmitting}>Save platform settings</Button></div>
    </form>
  );
}

type TabKey = "profile" | "security" | "platform";

export function AdminSettingsView() {
  const [tab, setTab] = useState<TabKey>("profile");
  return (
    <div>
      <PageHeader title="Settings" description="Manage your admin profile, password and platform settings." />
      <div className="mb-6"><Tabs<TabKey> label="Settings sections" value={tab} onChange={setTab} tabs={[{ value: "profile", label: "Admin Profile" }, { value: "security", label: "Security" }, { value: "platform", label: "Platform Settings" }]} /></div>
      {tab === "profile" && <ProfileSection />}
      {tab === "security" && <SecuritySection />}
      {tab === "platform" && <PlatformSection />}
    </div>
  );
}
