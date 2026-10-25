"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { useInternship } from "@/hooks/use-internship";
import { useCurrentUser } from "@/hooks/use-profile";
import { downloadOfferLetter } from "@/lib/documents";

export function OfferLetterButton({ className }: { className?: string }) {
  const user = useCurrentUser();
  const { internship, domain, offerLetter, markOfferLetterDownloaded } = useInternship();
  const toast = useToast();
  if (!internship || !offerLetter || !user || !domain) return null;
  return (
    <Button
      className={className}
      onClick={() => {
        downloadOfferLetter(user, internship, domain, offerLetter.issuedAt);
        const first = !offerLetter.downloadedAt;
        markOfferLetterDownloaded(internship.id);
        toast(first ? "Sample offer letter downloaded. Joining Task unlocked!" : "Sample offer letter downloaded.");
      }}
    >
      <Download className="h-4 w-4" aria-hidden /> Download Offer Letter
    </Button>
  );
}
