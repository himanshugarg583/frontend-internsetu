import Link from "next/link";
import { BrandMark, BRAND_NAME } from "@/components/brand-mark";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="inline-flex rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600" aria-label={`${BRAND_NAME} home`}>
      <BrandMark light={light} size={36} />
    </Link>
  );
}
