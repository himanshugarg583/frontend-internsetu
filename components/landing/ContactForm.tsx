"use client";

import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { publicApi } from "@/lib/api/endpoints";
import { errorMessage } from "@/lib/api/client";
import { letter, letterSent } from "./home3d/letter-state";
import type { ApiEnquiryType } from "@/lib/api/types";

const typeMap = {
  "General Inquiry": "GENERAL",
  "Internship Enrollment": "ENROLLMENT",
  "Task Submission": "TASK_SUBMISSION",
  "Payment Question": "PAYMENT",
  "Certificate Question": "CERTIFICATE",
  "Technical Support": "TECHNICAL",
  Other: "OTHER",
} as const satisfies Record<string, ApiEnquiryType>;
export const inquiryTypes = ["General Inquiry", "Internship Enrollment", "Task Submission", "Payment Question", "Certificate Question", "Technical Support", "Other"] as const;
const MAX = 1000;

const schema = z.object({
  name: z.string().trim().min(1, "Please enter your full name.").max(100, "Name is too long."),
  email: z.string().trim().min(1, "Please enter your email address.").email("Please enter a valid email address."),
  subject: z.string().trim().min(1, "Please enter a subject.").max(150, "Subject is too long."),
  type: z.enum(inquiryTypes, { message: "Please choose an inquiry type." }),
  message: z.string().trim().min(10, "Please enter a message of at least 10 characters.").max(MAX, `Message must be ${MAX} characters or fewer.`),
  consent: z.literal(true, { message: "Please confirm so we can respond to your message." }),
  website: z.string().optional(),
});
type FormValues = z.input<typeof schema>;

function Err({ id, msg }: { id: string; msg?: string }) {
  return msg ? <p id={id} role="alert" className="mt-1 text-xs text-rose-600">{msg}</p> : null;
}

export function ContactForm() {
  const [done, setDone] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const { register, handleSubmit, reset, control, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", subject: "", type: "" as FormValues["type"], message: "", consent: false as unknown as true, website: "" },
  });
  const [name, email, subject, type, message] = useWatch({ control, name: ["name", "email", "subject", "type", "message"] });
  const len = (message ?? "").length;

  // The 3D letter next to the form is written along with it. It only learns how much is filled in, not what.
  useEffect(() => {
    letter.lines = [name, email, subject, type].map((v) => Math.min(1, (v ?? "").length / 12)).concat(Math.min(1, len / 40), Math.min(1, Math.max(0, len - 40) / 60), Math.min(1, Math.max(0, len - 100) / 80));
  }, [name, email, subject, type, len]);

  const onSubmit = async (values: FormValues) => {
    setServerError(null);
    try {
      const res = await publicApi.contact({
        name: values.name.trim(),
        email: values.email.trim(),
        subject: values.subject.trim(),
        type: typeMap[values.type],
        message: values.message.trim(),
        consent: true,
        ...(values.website ? { website: values.website } : {}),
      });
      setDone(res.id);
      letterSent();
      reset();
    } catch (e) {
      setServerError(errorMessage(e, "We couldn't send your message. Please try again or email support@infovance.in."));
    }
  };

  if (done) {
    return (
      <div className="flex flex-col items-center rounded-3xl border border-emerald-200 bg-emerald-50/60 p-8 text-center sm:p-12" role="status">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600"><CheckCircle2 className="h-8 w-8" aria-hidden /></span>
        <h3 className="mt-5 text-xl font-bold text-slate-900">Message sent successfully</h3>
        <p className="mt-2 max-w-sm text-slate-600">Thank you for reaching out. Our team will reply to your email soon, and a confirmation has been sent to your inbox.</p>
        <p className="mt-3 font-mono text-xs text-slate-500">Reference: {done.slice(0, 8).toUpperCase()}</p>
        <button type="button" onClick={() => setDone(null)} className="btn-secondary mt-6">Send another message</button>
      </div>
    );
  }

  const input = (bad: boolean) => `mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${bad ? "border-rose-400 focus:ring-rose-500/20" : "border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20"}`;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="relative rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 slab3d">
      {serverError && <p role="alert" className="mb-6 flex gap-2 rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"><AlertCircle className="h-4 w-4 shrink-0 translate-y-0.5" aria-hidden />{serverError}</p>}
      <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" {...register("website")} className="absolute -left-[9999px] h-0 w-0 opacity-0" />
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="c-name" className="text-sm font-medium text-slate-700">Full Name</label>
          <input id="c-name" autoComplete="name" {...register("name")} aria-invalid={!!errors.name} aria-describedby={errors.name ? "e-name" : undefined} className={input(!!errors.name)} />
          <Err id="e-name" msg={errors.name?.message} />
        </div>
        <div>
          <label htmlFor="c-email" className="text-sm font-medium text-slate-700">Email Address</label>
          <input id="c-email" type="email" autoComplete="email" {...register("email")} aria-invalid={!!errors.email} aria-describedby={errors.email ? "e-email" : undefined} className={input(!!errors.email)} />
          <Err id="e-email" msg={errors.email?.message} />
        </div>
        <div>
          <label htmlFor="c-subject" className="text-sm font-medium text-slate-700">Subject</label>
          <input id="c-subject" {...register("subject")} aria-invalid={!!errors.subject} aria-describedby={errors.subject ? "e-subject" : undefined} className={input(!!errors.subject)} />
          <Err id="e-subject" msg={errors.subject?.message} />
        </div>
        <div>
          <label htmlFor="c-type" className="text-sm font-medium text-slate-700">Inquiry Type</label>
          <select id="c-type" {...register("type")} aria-invalid={!!errors.type} aria-describedby={errors.type ? "e-type" : undefined} className={input(!!errors.type)}>
            <option value="">Select an inquiry type</option>
            {inquiryTypes.map((t) => <option key={t}>{t}</option>)}
          </select>
          <Err id="e-type" msg={errors.type?.message} />
        </div>
        <div className="sm:col-span-2">
          <div className="flex justify-between"><label htmlFor="c-msg" className="text-sm font-medium text-slate-700">Message</label><span className={`text-xs ${len > MAX ? "text-rose-600" : "text-slate-400"}`}>{len}/{MAX}</span></div>
          <textarea id="c-msg" rows={5} {...register("message")} aria-invalid={!!errors.message} aria-describedby={errors.message ? "e-msg" : undefined} className={input(!!errors.message)} />
          <Err id="e-msg" msg={errors.message?.message} />
        </div>
        <div className="sm:col-span-2">
          <label className="flex items-start gap-2.5 text-sm text-slate-600">
            <input type="checkbox" {...register("consent")} aria-invalid={!!errors.consent} className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-indigo-600" />
            I agree that Infovance Technology may use these details to respond to my inquiry.
          </label>
          <Err id="e-consent" msg={errors.consent?.message} />
        </div>
      </div>
      <button type="submit" disabled={isSubmitting} className="btn-primary btn-lg mt-7 w-full disabled:cursor-not-allowed disabled:opacity-70">
        {isSubmitting ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden />Sending…</> : <><Send className="h-4 w-4" aria-hidden />Submit Message</>}
      </button>
    </form>
  );
}
