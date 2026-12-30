"use client";

import { useCallback, useState } from "react";
import { Activity, Clock, Eye, Globe, RefreshCw, Users } from "lucide-react";
import { Badge, Button, CardTitle, InfoRow, Tabs } from "@/components/ui";
import { DataTable, DateFilter, DrawerSection, EmptyState, FilterBar, FilterSelect, LoadingState, PageHeader, Pagination, PersonCell, SearchInput, SideDrawer, StatCard, TableCard, type Column } from "@/components/admin/admin-ui";
import { useDebounced, useServerTable } from "@/hooks/use-admin";
import { errorMessage } from "@/lib/api/client";
import { adminApi } from "@/lib/api/endpoints";
import { invalidate, useQuery } from "@/lib/api/query";
import type { ApiAdminUserLogin, ApiVisitor, ApiVisitorPage, ApiVisitorStats } from "@/lib/api/types";
import { formatDateTime, formatDuration } from "@/lib/utils";

const PagePath = ({ path }: { path: string }) => <span className="break-all font-mono text-xs text-slate-700">{path}</span>;

const topPageColumns: Column<ApiVisitorStats["topPages"][number]>[] = [
  { key: "path", header: "Page", render: (p) => <PagePath path={p.path} /> },
  { key: "visitors", header: "Visitors", render: (p) => p.visitors },
  { key: "views", header: "Views", render: (p) => p.views },
  { key: "avg", header: "Avg. time per view", render: (p) => formatDuration(Math.round(p.totalDurationSeconds / Math.max(1, p.views))) },
];

function VisitorPages({ pages }: { pages: ApiVisitorPage[] }) {
  return (
    <ul className="divide-y divide-slate-100">
      {pages.map((p) => (
        <li key={p.id} className="flex items-start justify-between gap-4 py-3">
          <div className="min-w-0">
            <PagePath path={p.path} />
            <p className="mt-1 text-xs text-slate-500">Last viewed {formatDateTime(p.lastViewedAt)}</p>
          </div>
          <div className="shrink-0 text-right text-sm">
            <p className="font-medium text-slate-900">{formatDuration(p.totalDurationSeconds)}</p>
            <p className="text-xs text-slate-500">{p.views} view{p.views === 1 ? "" : "s"}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

const loginColumns: Column<ApiAdminUserLogin>[] = [
  { key: "user", header: "Student", render: (l) => <PersonCell name={l.user.name} sub={l.user.email} /> },
  { key: "status", header: "Status", render: (l) => <Badge tone={l.active ? "green" : "slate"}>{l.active ? "Logged in" : "Logged out"}</Badge> },
  { key: "device", header: "Device", render: (l) => <><p className="whitespace-nowrap text-slate-900">{l.device}</p><p className="text-xs text-slate-500">{l.deviceType}</p></> },
  { key: "ip", header: "IP address", render: (l) => <span className="break-all font-mono text-xs font-medium text-slate-900">{l.ipAddress}</span> },
  { key: "city", header: "City", render: (l) => l.city ?? "—" },
  { key: "state", header: "State", render: (l) => l.state ?? "—" },
  { key: "zip", header: "Zip code", render: (l) => l.zipCode ?? "—" },
  { key: "country", header: "Country", render: (l) => l.country ?? "—" },
  { key: "login", header: "Last login", sortKey: "lastLoginAt", render: (l) => <span className="whitespace-nowrap text-xs">{formatDateTime(l.lastLoginAt)}</span> },
  { key: "active", header: "Last active", sortKey: "lastActiveAt", render: (l) => <span className="whitespace-nowrap text-xs">{formatDateTime(l.lastActiveAt)}</span> },
];

function LoggedInUsers() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("ACTIVE");
  const search = useDebounced(q.trim());
  const table = useServerTable("user-logins", adminApi.userLogins, { search: search || undefined, status: status === "all" ? undefined : status }, { sortKey: "lastActiveAt", dir: "desc" });
  return (
    <TableCard>
      <FilterBar active={!!q || status !== "ACTIVE"} onReset={() => { setQ(""); setStatus("ACTIVE"); }}>
        <SearchInput value={q} onChange={setQ} placeholder="Search student, IP, device or city" />
        <FilterSelect label="Filter by login status" value={status} onChange={setStatus} options={[{ value: "ACTIVE", label: "Logged in now" }, { value: "LOGGED_OUT", label: "Logged out" }, { value: "all", label: "All logins" }]} />
      </FilterBar>
      {table.loading ? <LoadingState label="Loading logged-in users" /> : table.error ? <EmptyState icon={<Users className="h-5 w-5" />} title="Could not load logged-in users" description={errorMessage(table.error)} /> : (
        <DataTable caption="Logged-in users" columns={loginColumns} rows={table.items} rowKey={(l) => l.id} sort={table.sort} empty={<EmptyState icon={<Users className="h-5 w-5" />} title="No logged-in users found" />} />
      )}
      <Pagination {...table.pg} />
    </TableCard>
  );
}

type TabKey = "website" | "users";

export function AdminVisitorsView() {
  const [tab, setTab] = useState<TabKey>("website");
  return (
    <div>
      <PageHeader
        title="Visitors"
        description={tab === "website" ? "Everyone who opened the website, grouped by IP address. Location is approximate." : "Students and the devices they log in from. Location is approximate."}
        action={<Button variant="outline" onClick={() => invalidate("admin:visitors", "admin:user-logins")}><RefreshCw className="h-4 w-4" aria-hidden /> Refresh</Button>}
      />
      <div className="mb-6"><Tabs<TabKey> label="Visitor type" value={tab} onChange={setTab} tabs={[{ value: "website", label: "Website Visitors" }, { value: "users", label: "Logged-in Users" }]} /></div>
      {tab === "website" ? <WebsiteVisitors /> : <LoggedInUsers />}
    </div>
  );
}

function WebsiteVisitors() {
  const [q, setQ] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [viewId, setViewId] = useState<string | null>(null);
  const search = useDebounced(q.trim());

  const stats = useQuery("admin:visitors:stats", adminApi.visitorStats);
  const table = useServerTable("visitors", adminApi.visitors, { search: search || undefined, from: from || undefined, to: to || undefined }, { sortKey: "lastVisitAt", dir: "desc" });
  const detail = useQuery(viewId ? `admin:visitors:detail:${viewId}` : null, () => adminApi.visitor(viewId!));
  const view = detail.data;
  const close = useCallback(() => setViewId(null), []);
  const stat = (value: number | undefined, format: (n: number) => string = String) => (value === undefined ? "—" : format(value));

  const columns: Column<ApiVisitor>[] = [
    { key: "ip", header: "IP address", render: (v) => <span className="break-all font-mono text-xs font-medium text-slate-900">{v.ipAddress}</span> },
    { key: "city", header: "City", render: (v) => v.city ?? "—" },
    { key: "state", header: "State", render: (v) => v.state ?? "—" },
    { key: "zip", header: "Zip code", render: (v) => v.zipCode ?? "—" },
    { key: "country", header: "Country", render: (v) => v.country ?? "—" },
    { key: "lastPage", header: "Last page", render: (v) => <PagePath path={v.lastPage} /> },
    { key: "visits", header: "Visits", sortKey: "visitCount", render: (v) => v.visitCount },
    { key: "views", header: "Views", sortKey: "pageViews", render: (v) => v.pageViews },
    { key: "time", header: "Time spent", sortKey: "totalDurationSeconds", render: (v) => <span className="whitespace-nowrap">{formatDuration(v.totalDurationSeconds)}</span> },
    { key: "last", header: "Last visit", sortKey: "lastVisitAt", render: (v) => <span className="whitespace-nowrap text-xs">{formatDateTime(v.lastVisitAt)}</span> },
    { key: "actions", header: "Actions", render: (v) => <Button size="sm" variant="outline" onClick={() => setViewId(v.id)}>View</Button> },
  ];

  return (
    <div>
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total visitors" value={stat(stats.data?.totalVisitors)} icon={<Users className="h-5 w-5" />} hint="Unique IP addresses" />
        <StatCard label="Active in 24 hours" value={stat(stats.data?.activeLast24h)} icon={<Activity className="h-5 w-5" />} tone="green" />
        <StatCard label="Page views" value={stat(stats.data?.pageViews)} icon={<Eye className="h-5 w-5" />} tone="purple" />
        <StatCard label="Avg. time per visit" value={stat(stats.data?.avgVisitSeconds, formatDuration)} icon={<Clock className="h-5 w-5" />} tone="amber" />
      </div>

      {!!stats.data?.topPages.length && (
        <TableCard className="mb-6">
          <CardTitle>Top pages</CardTitle>
          <DataTable caption="Top pages" columns={topPageColumns} rows={stats.data.topPages} rowKey={(p) => p.path} empty={null} />
        </TableCard>
      )}

      <TableCard>
        <FilterBar active={!!q || !!from || !!to} onReset={() => { setQ(""); setFrom(""); setTo(""); }}>
          <SearchInput value={q} onChange={setQ} placeholder="Search IP, city, state, zip or page" />
          <DateFilter label="From" value={from} onChange={setFrom} />
          <DateFilter label="To" value={to} onChange={setTo} />
        </FilterBar>
        {table.loading ? <LoadingState label="Loading visitors" /> : table.error ? <EmptyState icon={<Globe className="h-5 w-5" />} title="Could not load visitors" description={errorMessage(table.error)} /> : (
          <DataTable caption="Website visitors" columns={columns} rows={table.items} rowKey={(v) => v.id} sort={table.sort} empty={<EmptyState icon={<Globe className="h-5 w-5" />} title="No visitors found" />} />
        )}
        <Pagination {...table.pg} />
      </TableCard>

      <SideDrawer open={!!viewId} onClose={close} title="Visitor details">
        {detail.error ? <EmptyState icon={<Globe className="h-5 w-5" />} title="Could not load visitor" description={errorMessage(detail.error)} /> : !view ? <LoadingState label="Loading visitor" /> : (
          <>
            <DrawerSection title="Visitor">
              <dl className="divide-y divide-slate-100">
                <InfoRow label="IP address" value={view.ipAddress} />
                <InfoRow label="First visit" value={formatDateTime(view.firstVisitAt)} />
                <InfoRow label="Last visit" value={formatDateTime(view.lastVisitAt)} />
                <InfoRow label="Visits" value={view.visitCount} />
                <InfoRow label="Page views" value={view.pageViews} />
                <InfoRow label="Total time" value={formatDuration(view.totalDurationSeconds)} />
                <InfoRow label="Browser" value={<span className="break-words text-xs">{view.userAgent ?? "—"}</span>} />
              </dl>
            </DrawerSection>
            <DrawerSection title="Approximate location">
              <dl className="divide-y divide-slate-100">
                <InfoRow label="City" value={view.city ?? "—"} />
                <InfoRow label="State" value={view.state ?? "—"} />
                <InfoRow label="Zip code" value={view.zipCode ?? "—"} />
                <InfoRow label="Country" value={view.country ?? "—"} />
                {view.latitude !== null && view.longitude !== null && <InfoRow label="Coordinates" value={`${view.latitude}, ${view.longitude}`} />}
              </dl>
            </DrawerSection>
            <DrawerSection title="Pages visited"><VisitorPages pages={view.pages} /></DrawerSection>
          </>
        )}
      </SideDrawer>
    </div>
  );
}
