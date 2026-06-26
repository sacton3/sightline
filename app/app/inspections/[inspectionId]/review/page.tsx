import { notFound } from "next/navigation";
import { getInspection, getProperty, getUser } from "@/lib/data";
import { OfficeReview } from "./OfficeReview";

export default async function ReviewPage({
  params,
}: {
  params: Promise<{ inspectionId: string }>;
}) {
  const { inspectionId } = await params;
  const inspection = await getInspection(inspectionId);
  if (!inspection) notFound();

  const [property, inspector, admin] = await Promise.all([
    getProperty(inspection.propertyId),
    inspection.inspectorId ? getUser(inspection.inspectorId) : Promise.resolve(null),
    inspection.administratorId ? getUser(inspection.administratorId) : Promise.resolve(null),
  ]);

  return (
    <OfficeReview
      inspection={inspection}
      property={property}
      inspector={inspector}
      admin={admin}
    />
  );
}
