import { z } from "zod";
import { InspectionTypeSchema } from "./template";

// Report type is derived 1:1 from inspection type
export const ReportTypeSchema = z.enum(["chargeback", "photo-documentation", "move-in-baseline"]);
export type ReportType = z.infer<typeof ReportTypeSchema>;

export function reportTypeFromInspectionType(
  inspectionType: z.infer<typeof InspectionTypeSchema>
): ReportType {
  switch (inspectionType) {
    case "move-out":  return "chargeback";
    case "move-in":   return "move-in-baseline";
    case "periodic":  return "photo-documentation";
  }
}

export const ReportStatusSchema = z.enum(["draft", "sent"]);
export type ReportStatus = z.infer<typeof ReportStatusSchema>;

export const ReportSchema = z.object({
  id: z.string(),
  inspectionId: z.string(),
  orgId: z.string(),
  type: ReportTypeSchema,
  status: ReportStatusSchema,
  generatedAt: z.string().datetime(),
  sentAt: z.string().datetime().optional(),
  // TODO(backend): add tenant signature capture, PDF export URL
});

export type Report = z.infer<typeof ReportSchema>;
