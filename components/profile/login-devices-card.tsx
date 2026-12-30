"use client";

import { useEffect } from "react";
import { Laptop, Smartphone } from "lucide-react";
import { Badge, Card, CardTitle } from "@/components/ui";
import { errorMessage } from "@/lib/api/client";
import { studentApi } from "@/lib/api/endpoints";
import { useQuery } from "@/lib/api/query";
import { formatDateTime } from "@/lib/utils";

/** Devices the student is logged in on, with IP address and approximate location. */
export function LoginDevicesCard() {
  const { data, error, loading, refetch } = useQuery("me:logins", studentApi.myLogins);

  // The server finds a new IP's location in the background, so check once more shortly after a fresh login.
  const locating = !!data?.some((d) => d.current && !d.country);
  useEffect(() => {
    if (!locating) return;
    const t = setTimeout(() => void refetch(), 3000);
    return () => clearTimeout(t);
  }, [locating, refetch]);

  return (
    <Card>
      <CardTitle>Login Devices</CardTitle>
      {loading ? <p className="text-sm text-slate-500">Loading devices…</p> : !data ? <p className="text-sm text-red-600">{errorMessage(error)}</p> : !data.length ? <p className="text-sm text-slate-500">No device information yet.</p> : (
        <ul className="divide-y divide-slate-100">
          {data.map((d) => {
            const Icon = d.deviceType === "Mobile" || d.deviceType === "Tablet" ? Smartphone : Laptop;
            const details = [["IP address", d.ipAddress], ["City", d.city], ["State", d.state], ["Zip code", d.zipCode], ["Country", d.country], ["Last login", formatDateTime(d.lastLoginAt)]];
            return (
              <li key={d.id} className="py-4 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-lg bg-blue-50 p-2 text-blue-600"><Icon className="h-5 w-5" aria-hidden /></span>
                  <p className="text-sm font-semibold text-slate-900">{d.device}</p>
                  {d.current && <Badge tone="green">This device</Badge>}
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-sm sm:grid-cols-3 xl:grid-cols-6">
                  {details.map(([label, value]) => (
                    <div key={label} className="min-w-0">
                      <dt className="text-xs text-slate-500">{label}</dt>
                      <dd className="mt-0.5 break-words font-medium text-slate-800">{value ?? "—"}</dd>
                    </div>
                  ))}
                </dl>
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-4 text-xs text-slate-500">Location is estimated from your IP address and may not be exact.</p>
    </Card>
  );
}
