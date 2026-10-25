import { Suspense } from "react";
import { Spinner } from "@/components/ui";
import { VerifyView } from "@/components/documents/verify-view";

export default function VerifyPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <VerifyView />
    </Suspense>
  );
}
