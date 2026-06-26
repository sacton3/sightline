import { z } from "zod";
import { ConditionRatingSchema } from "./condition";
import { InspectionTypeSchema, TemplateSchema } from "./template";

export const DeployModeSchema = z.enum(["on-site", "workflow"]);
export type DeployMode = z.infer<typeof DeployModeSchema>;

export const InspectionStatusSchema = z.enum(["in-progress", "field-complete", "official"]);
export type InspectionStatus = z.infer<typeof InspectionStatusSchema>;

export const InspectionItemSchema = z.object({
  id: z.string(),
  // References into the snapshotted template — never re-fetched from live template
  templateRoomId: z.string(),
  templateItemId: z.string(),
  itemCode: z.string(), // e.g. "KIT-CT-01"

  condition: ConditionRatingSchema.nullable(), // null = not yet rated
  selectedRepairId: z.string().nullable(),     // null = unfinished; "wear-and-tear" = deliberate no charge
  costFrozen: z.number().nullable(),            // snapshot of repair cost at selection time

  note: z.string().optional(),
  photos: z.array(z.string()),                  // TODO(backend): replace with photo asset refs
});

export type InspectionItem = z.infer<typeof InspectionItemSchema>;

export const InspectionSchema = z.object({
  id: z.string(),
  orgId: z.string(),
  propertyId: z.string(),

  inspectionType: InspectionTypeSchema,
  deployMode: DeployModeSchema,
  status: InspectionStatusSchema,

  // Two assignable user slots — one user may fill both (solo) or each can be different
  inspectorId: z.string().nullable(),
  administratorId: z.string().nullable(),
  // TODO(open-question): Should these accept team IDs as well (polymorphic assignee)?

  // Frozen snapshot of the template at inspection creation time.
  // Template edits after creation never affect this inspection.
  templateSnapshot: TemplateSchema,

  items: z.array(InspectionItemSchema),

  scheduledDate: z.string().date().optional(),
  completedAt: z.string().datetime().optional(),
  createdAt: z.string().datetime(),
});

export type Inspection = z.infer<typeof InspectionSchema>;
