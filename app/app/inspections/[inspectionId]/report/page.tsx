import { notFound } from "next/navigation";
import { getInspection, getProperty, getUser, getReportByInspection } from "@/lib/data";
import { ReportDocument } from "./ReportDocument";

export default async function ReportPage({
  params,
}: {
  params: Promise<{ inspectionId: string }>;
}) {
  const { inspectionId } = await params;
  const inspection = await getInspection(inspectionId);
  if (!inspection) notFound();

  const [property, inspector, admin, report] = await Promise.all([
    getProperty(inspection.propertyId),
    inspection.inspectorId ? getUser(inspection.inspectorId) : Promise.resolve(null),
    inspection.administratorId ? getUser(inspection.administratorId) : Promise.resolve(null),
    getReportByInspection(inspectionId),
  ]);

  return (
    <ReportDocument
      inspection={inspection}
      property={property}
      inspector={inspector}
      admin={admin}
      report={report}
    />
  );
}
