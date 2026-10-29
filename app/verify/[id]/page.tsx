import { Suspense } from "react";
import { Spinner } from "@/components/ui";
import { VerifyView } from "@/components/documents/verify-view";

async function VerifyById({ params }: { params: PageProps<"/verify/[id]">["params"] }) {
  const { id } = await params;
  return <VerifyView initialId={decodeURIComponent(id)} />;
}

export default function VerifyByIdPage({ params }: PageProps<"/verify/[id]">) {
  return (
    <Suspense fallback={<Spinner />}>
      <VerifyById params={params} />
    </Suspense>
  );
}
