import Link from "next/link";
import { getInspectionsByOrg, getCurrentOrg, getProperty, getUser } from "@/lib/data";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { formatDateShort } from "@/lib/format";
import type { InspectionStatus, DeployMode } from "@/lib/domain";

export default async function InspectionsPage() {
  const org = await getCurrentOrg();
  const inspections = await getInspectionsByOrg(org.id);

  const enriched = await Promise.all(
    inspections.map(async (insp) => ({
      inspection: insp,
      property: await getProperty(insp.propertyId),
      inspector: insp.inspectorId ? await getUser(insp.inspectorId) : null,
      admin: insp.administratorId ? await getUser(insp.administratorId) : null,
    }))
  );

  return (
    <div className="max-w-5xl mx-auto px-8 py-10">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Inspections</h1>
          <p className="text-sm text-ink-500 mt-1">
            Manage field inspections and review reports.
          </p>
        </div>
        <Button variant="primary" disabled>
          + New Inspection
          {/* TODO(backend): inspection creation flow */}
        </Button>
      </div>

      <Card padding="none">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-surface rounded-t-card">
              <th className="text-left text-xs font-semibold text-ink-500 px-5 py-3">Property</th>
              <th className="text-left text-xs font-semibold text-ink-500 px-5 py-3">Type</th>
              <th className="text-left text-xs font-semibold text-ink-500 px-5 py-3">Status</th>
              <th className="text-left text-xs font-semibold text-ink-500 px-5 py-3">Mode</th>
              <th className="text-left text-xs font-semibold text-ink-500 px-5 py-3">Inspector</th>
              <th className="text-left text-xs font-semibold text-ink-500 px-5 py-3">Admin</th>
              <th className="text-left text-xs font-semibold text-ink-500 px-5 py-3">Date</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody>
            {enriched.map(({ inspection, property, inspector, admin }, idx) => (
              <tr
                key={inspection.id}
                className={idx < enriched.length - 1 ? "border-b border-border" : ""}
              >
                <td className="px-5 py-4">
                  <div className="text-sm font-medium text-ink-900">{property?.label ?? "—"}</div>
                  <div className="text-xs text-ink-500 truncate max-w-[180px]">{property?.address}</div>
                </td>
                <td className="px-5 py-4 text-sm text-ink-700 capitalize">{inspection.inspectionType}</td>
                <td className="px-5 py-4">
                  <Badge variant={inspection.status as InspectionStatus} />
                </td>
                <td className="px-5 py-4">
                  <Badge variant={inspection.deployMode as DeployMode} />
                </td>
                <td className="px-5 py-4 text-sm text-ink-700">{inspector?.name ?? "—"}</td>
                <td className="px-5 py-4 text-sm text-ink-700">{admin?.name ?? "—"}</td>
                <td className="px-5 py-4 font-mono text-xs text-ink-500">
                  {inspection.scheduledDate ? formatDateShort(inspection.scheduledDate) : "—"}
                </td>
                <td className="px-5 py-4 text-right whitespace-nowrap">
                  <div className="flex items-center gap-3 justify-end">
                    <Link
                      href={`/app/inspections/${inspection.id}/review`}
                      className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
                    >
                      Review
                    </Link>
                    <Link
                      href={`/app/inspections/${inspection.id}/report`}
                      className="text-xs font-medium text-ink-500 hover:text-ink-700"
                    >
                      Report
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
