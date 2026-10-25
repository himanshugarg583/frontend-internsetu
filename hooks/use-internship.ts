"use client";

import { useMemo } from "react";
import { useDemoStore } from "@/store/demo-store";
import { buildTimeline, getInternshipStatus, resolveDomain } from "@/lib/selectors";
import { useCurrentUser } from "./use-profile";

export function useInternship() {
  const user = useCurrentUser();
  const internships = useDemoStore((s) => s.internships);
  const offerLetters = useDemoStore((s) => s.offerLetters);
  const certificates = useDemoStore((s) => s.certificates);
  const enroll = useDemoStore((s) => s.enroll);
  const markOfferLetterDownloaded = useDemoStore((s) => s.markOfferLetterDownloaded);

  return useMemo(() => {
    const internship = user ? internships.find((i) => i.userId === user.id) : undefined;
    if (!internship) return { internship: undefined, enroll, markOfferLetterDownloaded } as const;
    const domain = resolveDomain(internship);
    const offerLetter = offerLetters.find((o) => o.internshipId === internship.id);
    const certificate = certificates.find((c) => c.internshipId === internship.id);
    return {
      internship,
      domain,
      offerLetter,
      certificate,
      status: getInternshipStatus(internship),
      timeline: buildTimeline(internship, offerLetter, certificate),
      enroll,
      markOfferLetterDownloaded,
    } as const;
  }, [user, internships, offerLetters, certificates, enroll, markOfferLetterDownloaded]);
}
