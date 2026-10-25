"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Spinner } from "@/components/ui";
import { useDemoStore } from "@/store/demo-store";

export default function Home() {
  const router = useRouter();
  const hydrated = useDemoStore((s) => s.hydrated);
  const role = useDemoStore((s) => s.users.find((u) => u.id === s.currentUserId)?.role);
  useEffect(() => {
    if (hydrated) router.replace(role === "admin" ? "/admin" : role ? "/dashboard" : "/login");
  }, [hydrated, role, router]);
  return <Spinner label="Redirecting" />;
}
