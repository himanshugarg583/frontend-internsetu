import type { Certificate } from "@/types";

/** No certificate exists yet for the demo user; one is created after the demo payment. */
export const certificates: Certificate[] = [];

/** Public sample certificate used to demo the verification page. */
export const sampleVerifiableCertificates: Certificate[] = [
  {
    id: "cert_sample_001",
    verificationId: "ISX-CERT-SAMPLE-000001",
    internshipId: "int_sample",
    holderName: "Priya Verma (Sample)",
    domainName: "Data Science",
    internId: "ISX-2026-DS-001234",
    startDate: "2026-05-01",
    endDate: "2026-07-31",
    status: "issued",
    issuedAt: "2026-08-03T10:00:00+05:30",
    isSample: true,
  },
];
