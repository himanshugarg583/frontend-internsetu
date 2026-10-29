"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { useInternship } from "@/hooks/use-internship";

export function OfferLetterButton({ className }: { className?: string }) {
  const { internship, offerLetter, downloadOfferLetter } = useInternship();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  if (!internship || !offerLetter) return null;
  return (
    <Button
      className={className}
      loading={busy}
      onClick={async () => {
        setBusy(true);
        const first = !offerLetter.downloadedAt;
        const res = await downloadOfferLetter();
        setBusy(false);
        if (res.ok) toast(first ? "Offer letter downloaded. Joining Task unlocked!" : "Offer letter downloaded.");
        else toast(res.error, "error");
      }}
    >
      <Download className="h-4 w-4" aria-hidden /> Download Offer Letter
    </Button>
  );
}
