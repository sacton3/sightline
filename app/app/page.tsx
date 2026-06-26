import Link from "next/link";
import { getInspectionsByOrg, getCurrentOrg, getProperty, getUser } from "@/lib/data";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { InspectionStatus, DeployMode } from "@/lib/domain";
import { formatDateShort } from "@/lib/format";

export default async function DashboardPage() {
  const org = await getCurrentOrg();
  const inspections = await getInspectionsByOrg(org.id);

  // Enrich with property names
  const enriched = await Promise.all(
    inspections.map(async (insp) => ({
      inspection: insp,
      property: await getProperty(insp.propertyId),
      inspector: insp.inspectorId ? await getUser(insp.inspectorId) : null,
    }))
  );

  const recent = enriched.slice(0, 5);

  return (
    <div className="max-w-4xl mx-auto px-8 py-10">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Dashboard</h1>
          <p className="text-sm text-ink-500 mt-1">{org.name}</p>
        </div>
        <Button variant="primary" size="lg" disabled>
          + New Inspection
          {/* TODO(backend): wire up inspection creation flow */}
        </Button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <StatCard
          label="Total Inspections"
          value={String(inspections.length)}
        />
        <StatCard
          label="Field Complete"
          value={String(inspections.filter((i) => i.status === "field-complete").length)}
        />
        <StatCard
          label="Official Reports"
          value={String(inspections.filter((i) => i.status === "official").length)}
        />
      </div>

      {/* Recent inspections */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-ink-900">Recent Inspections</h2>
          <Link href="/app/inspections" className="text-sm text-indigo-600 font-medium hover:text-indigo-700">
            View all →
          </Link>
        </div>

        <Card padding="none">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-xs font-semibold text-ink-500 px-5 py-3">Property</th>
                <th className="text-left text-xs font-semibold text-ink-500 px-5 py-3">Type</th>
                <th className="text-left text-xs font-semibold text-ink-500 px-5 py-3">Status</th>
                <th className="text-left text-xs font-semibold text-ink-500 px-5 py-3">Mode</th>
                <th className="text-left text-xs font-semibold text-ink-500 px-5 py-3">Date</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {recent.map(({ inspection, property }, idx) => (
                <tr
                  key={inspection.id}
                  className={idx < recent.length - 1 ? "border-b border-border" : ""}
                >
                  <td className="px-5 py-4">
                    <div className="text-sm font-medium text-ink-900">{property?.label ?? "—"}</div>
                    <div className="text-xs text-ink-500 mt-0.5 truncate max-w-[200px]">{property?.address}</div>
                  </td>
                  <td className="px-5 py-4 text-sm text-ink-700 capitalize">{inspection.inspectionType}</td>
                  <td className="px-5 py-4">
                    <Badge variant={inspection.status as InspectionStatus} />
                  </td>
                  <td className="px-5 py-4">
                    <Badge variant={inspection.deployMode as DeployMode} />
                  </td>
                  <td className="px-5 py-4 font-mono text-xs text-ink-500">
                    {inspection.scheduledDate ? formatDateShort(inspection.scheduledDate) : "—"}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Link
                      href={`/app/inspections/${inspection.id}/review`}
                      className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
                    >
                      Review →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <div className="font-mono text-3xl font-semibold text-ink-900">{value}</div>
      <div className="text-sm text-ink-500 mt-1">{label}</div>
    </Card>
  );
}
