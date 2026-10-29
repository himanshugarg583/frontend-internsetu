"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Spinner } from "@/components/ui";
import { useAuth } from "@/store/auth-store";

export default function Home() {
  const router = useRouter();
  const status = useAuth((s) => s.status);
  const role = useAuth((s) => s.user?.role);
  useEffect(() => {
    if (status === "authenticated") router.replace(role === "admin" ? "/admin" : "/dashboard");
    else if (status === "anonymous") router.replace("/login");
  }, [status, role, router]);
  return <Spinner label="Redirecting" />;
}
