import type { Certificate, Domain, Internship, Payment, User } from "@/types";
import { formatCurrency, formatDate, formatDateTime } from "./utils";

const shell = (title: string, body: string) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title}</title>
<style>
body{font-family:Segoe UI,Arial,sans-serif;background:#f1f5f9;margin:0;padding:32px;color:#0f172a}
.doc{position:relative;max-width:800px;margin:auto;background:#fff;border-radius:12px;padding:48px;box-shadow:0 4px 24px #0001;overflow:hidden}
.wm{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:72px;font-weight:800;color:#dc262614;transform:rotate(-24deg);pointer-events:none;white-space:nowrap}
.banner{background:#fef3c7;border:1px solid #fcd34d;color:#92400e;padding:10px 14px;border-radius:8px;font-size:13px;margin-bottom:24px}
h1{margin:0 0 4px;color:#1d4ed8} .brand{font-weight:800;font-size:20px;color:#0f172a;margin-bottom:24px}
table{width:100%;border-collapse:collapse;margin:16px 0} td{padding:8px;border-bottom:1px solid #e2e8f0;font-size:14px} td:first-child{color:#64748b;width:40%}
.foot{margin-top:32px;font-size:12px;color:#64748b}
@media print{body{background:#fff;padding:0}.doc{box-shadow:none}}
</style></head><body><div class="doc"><div class="wm">SAMPLE · DEMO</div>
<div class="banner"><strong>Demo document.</strong> Generated locally in your browser by the InternSetu frontend demo. This is NOT an official document and carries no validity.</div>
<div class="brand">InternSetu</div>${body}</div></body></html>`;

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function download(filename: string, html: string) {
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadOfferLetter(user: User, internship: Internship, domain: Domain, issuedAt: string) {
  download(
    `SAMPLE-Offer-Letter-${internship.internId}.html`,
    shell("Sample Offer Letter", `<h1>Internship Offer Letter (Sample)</h1><p>Issue date: ${formatDate(issuedAt)}</p>
<p>Dear ${esc(user.fullName)},</p><p>This sample letter illustrates the offer letter format for the <strong>${esc(domain.name)}</strong> virtual internship.</p>
<table><tr><td>Name</td><td>${esc(user.fullName)}</td></tr><tr><td>Domain</td><td>${esc(domain.name)}</td></tr>
<tr><td>Intern ID</td><td>${internship.internId}</td></tr><tr><td>Duration</td><td>${internship.durationMonths} month(s)</td></tr>
<tr><td>Start Date</td><td>${formatDate(internship.startDate)}</td></tr><tr><td>End Date</td><td>${formatDate(internship.endDate)}</td></tr></table>
<p class="foot">Sample generated ${formatDateTime(new Date().toISOString())}.</p>`),
  );
}

export function downloadCertificate(cert: Certificate, verifyUrl: string) {
  download(
    `SAMPLE-Certificate-${cert.verificationId}.html`,
    shell("Sample Certificate", `<h1 style="text-align:center">Certificate of Completion (Sample)</h1>
<p style="text-align:center">This sample certifies that</p><h2 style="text-align:center">${esc(cert.holderName)}</h2>
<p style="text-align:center">has completed the demo <strong>${esc(cert.domainName)}</strong> internship from ${formatDate(cert.startDate)} to ${formatDate(cert.endDate)}.</p>
<table><tr><td>Intern ID</td><td>${cert.internId}</td></tr><tr><td>Verification ID</td><td>${cert.verificationId}</td></tr>
<tr><td>Generated</td><td>${formatDate(cert.issuedAt)}</td></tr><tr><td>Demo verification page</td><td>${esc(verifyUrl)}</td></tr></table>
<p class="foot">Not an officially issued certificate. QR code omitted in demo.</p>`),
  );
}

export function downloadReceipt(user: User, p: Payment) {
  download(
    `DEMO-Receipt-${p.transactionId}.html`,
    shell("Demo Receipt", `<h1>Payment Receipt (Demo)</h1><p><strong>Demo Payment — No real money charged.</strong></p>
<table><tr><td>Name</td><td>${esc(user.fullName)}</td></tr><tr><td>Transaction ID</td><td>${p.transactionId}</td></tr>
<tr><td>Date</td><td>${formatDateTime(p.createdAt)}</td></tr><tr><td>Purpose</td><td>${esc(p.purpose)}</td></tr><tr><td>Method</td><td>${esc(p.method)} (simulated)</td></tr>
<tr><td>Base Fee</td><td>${formatCurrency(p.base)}</td></tr><tr><td>GST (18%)</td><td>${formatCurrency(p.gst)}</td></tr>
<tr><td><strong>Total</strong></td><td><strong>${formatCurrency(p.amount)}</strong></td></tr><tr><td>Status</td><td>${p.status.toUpperCase()}</td></tr></table>`),
  );
}
