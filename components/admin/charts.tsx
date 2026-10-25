import type { ReactNode } from "react";
import { BarChart3 } from "lucide-react";
import { Card, CardTitle, EmptyState } from "@/components/ui";

export interface Datum {
  label: string;
  value: number;
}

const palette = ["#2563eb", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4", "#ec4899", "#64748b"];

export function ChartCard({ title, children, action, summary }: { title: string; children: ReactNode; action?: ReactNode; summary?: string }) {
  return (
    <Card>
      <CardTitle action={action}>{title}</CardTitle>
      <figure>
        {children}
        {summary && <figcaption className="sr-only">{summary}</figcaption>}
      </figure>
    </Card>
  );
}

const NoData = () => <EmptyState icon={<BarChart3 className="h-5 w-5" />} title="No data for this selection" />;

export function BarChart({ data, format = (v) => String(v), color = palette[0] }: { data: Datum[]; format?: (v: number) => string; color?: string }) {
  if (!data.length || data.every((d) => d.value === 0)) return <NoData />;
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="flex h-48 items-end gap-2" role="img" aria-label={data.map((d) => `${d.label}: ${format(d.value)}`).join(", ")}>
      {data.map((d) => (
        <div key={d.label} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
          <span className="text-[10px] font-medium text-slate-600">{format(d.value)}</span>
          <div className="w-full max-w-10 rounded-t-md transition-all" style={{ height: `${(d.value / max) * 75}%`, minHeight: d.value ? 4 : 0, backgroundColor: color }} title={`${d.label}: ${format(d.value)}`} />
          <span className="w-full truncate text-center text-[11px] text-slate-500">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

export function LineChart({ data, format = (v) => String(v), color = palette[1] }: { data: Datum[]; format?: (v: number) => string; color?: string }) {
  if (!data.length || data.every((d) => d.value === 0)) return <NoData />;
  const w = 320;
  const h = 150;
  const pad = 16;
  const max = Math.max(...data.map((d) => d.value), 1);
  const pts = data.map((d, i) => [pad + (i * (w - pad * 2)) / Math.max(1, data.length - 1), h - pad - (d.value / max) * (h - pad * 2)] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `${line} L${pts[pts.length - 1][0]},${h - pad} L${pts[0][0]},${h - pad} Z`;
  return (
    <div role="img" aria-label={data.map((d) => `${d.label}: ${format(d.value)}`).join(", ")}>
      <svg viewBox={`0 0 ${w} ${h}`} className="h-44 w-full" preserveAspectRatio="none">
        {[0.25, 0.5, 0.75].map((f) => <line key={f} x1={pad} x2={w - pad} y1={pad + f * (h - pad * 2)} y2={pad + f * (h - pad * 2)} stroke="#e2e8f0" strokeDasharray="3 3" />)}
        <path d={area} fill={color} opacity={0.12} />
        <path d={line} fill="none" stroke={color} strokeWidth={2.5} vectorEffect="non-scaling-stroke" />
        {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3} fill="white" stroke={color} strokeWidth={2} vectorEffect="non-scaling-stroke"><title>{`${data[i].label}: ${format(data[i].value)}`}</title></circle>)}
      </svg>
      <div className="flex justify-between px-2 text-[11px] text-slate-500">{data.map((d) => <span key={d.label}>{d.label}</span>)}</div>
    </div>
  );
}

export function DonutChart({ data, format = (v) => String(v) }: { data: Datum[]; format?: (v: number) => string }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  if (!total) return <NoData />;
  const r = 40;
  const c = 2 * Math.PI * r;
  const offsets = data.map((_, i) => data.slice(0, i).reduce((s, x) => s + (x.value / total) * c, 0));
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <svg viewBox="0 0 100 100" className="h-36 w-36 shrink-0 -rotate-90" role="img" aria-label={data.map((d) => `${d.label}: ${format(d.value)}`).join(", ")}>
        <circle cx="50" cy="50" r={r} fill="none" stroke="#f1f5f9" strokeWidth="14" />
        {data.map((d, i) => {
          const len = (d.value / total) * c;
          return <circle key={d.label} cx="50" cy="50" r={r} fill="none" stroke={palette[i % palette.length]} strokeWidth="14" strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-offsets[i]}><title>{`${d.label}: ${format(d.value)}`}</title></circle>;
        })}
      </svg>
      <ul className="w-full space-y-1.5 text-sm">
        {data.map((d, i) => (
          <li key={d.label} className="flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-2 text-slate-600"><span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: palette[i % palette.length] }} aria-hidden /><span className="truncate">{d.label}</span></span>
            <span className="font-medium text-slate-800">{format(d.value)} <span className="text-xs font-normal text-slate-400">({Math.round((d.value / total) * 100)}%)</span></span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HBarList({ data, format = (v) => String(v) }: { data: Datum[]; format?: (v: number) => string }) {
  if (!data.length) return <NoData />;
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <ul className="space-y-2.5">
      {data.map((d, i) => (
        <li key={d.label} className="text-sm">
          <div className="mb-1 flex justify-between gap-2"><span className="truncate text-slate-600">{d.label}</span><span className="font-medium text-slate-800">{format(d.value)}</span></div>
          <div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full" style={{ width: `${(d.value / max) * 100}%`, backgroundColor: palette[i % palette.length] }} /></div>
        </li>
      ))}
    </ul>
  );
}
