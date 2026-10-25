import type { ReactNode } from "react";
import { Card } from "@/components/ui";
import { cn } from "@/lib/utils";

export function StatCard({ label, value, icon, tone = "blue", sub }: { label: string; value: ReactNode; icon: ReactNode; tone?: "blue" | "green" | "amber" | "red"; sub?: ReactNode }) {
  const toneCls = { blue: "bg-blue-50 text-blue-600", green: "bg-emerald-50 text-emerald-600", amber: "bg-amber-50 text-amber-600", red: "bg-red-50 text-red-600" }[tone];
  const valueCls = { blue: "text-blue-600", green: "text-emerald-600", amber: "text-amber-600", red: "text-red-600" }[tone];
  return (
    <Card className="p-4">
      <div className="flex items-center gap-2">
        <span className={cn("rounded-lg p-1.5", toneCls)}>{icon}</span>
        <span className="text-xs font-medium text-slate-500">{label}</span>
      </div>
      <p className={cn("mt-3 text-2xl font-bold", valueCls)}>{value}</p>
      {sub && <div className="mt-1 text-xs text-slate-500">{sub}</div>}
    </Card>
  );
}
