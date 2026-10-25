import { PageHeader } from "@/components/ui";
import { DomainExplorer } from "@/components/internship/domain-explorer";

export default function DomainsPage() {
  return (
    <div>
      <PageHeader title="Explore Domains" description="Browse internship domains across Engineering, Electronics, Mechanical and Management." />
      <DomainExplorer />
    </div>
  );
}
