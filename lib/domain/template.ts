import { z } from "zod";
import { ConditionRatingSchema } from "./condition";

export const InspectionTypeSchema = z.enum(["move-out", "move-in", "periodic"]);
export type InspectionType = z.infer<typeof InspectionTypeSchema>;

export const UnitTypeSchema = z.enum(["apartment", "house", "condo", "commercial", "studio"]);
export type UnitType = z.infer<typeof UnitTypeSchema>;

export const RepairOptionSchema = z.object({
  id: z.string(),
  name: z.string(),
  cost: z.number().nonnegative(),
  noCharge: z.boolean().optional(), // wear-and-tear no-charge option
});

export type RepairOption = z.infer<typeof RepairOptionSchema>;

// The canonical wear-&-tear no-charge option — always available, always selectable
export const WEAR_AND_TEAR: RepairOption = {
  id: "wear-and-tear",
  name: "Wear & tear — no charge",
  cost: 0,
  noCharge: true,
};

export const TemplateItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  abbrev: z.string().max(4), // used in ID generation e.g. "CT" for countertop
  applicableRatings: z.array(ConditionRatingSchema).default(["good", "fair", "poor", "damaged"]),
  repairOptions: z.array(RepairOptionSchema),
  sortOrder: z.number(),
});

export type TemplateItem = z.infer<typeof TemplateItemSchema>;

export const TemplateRoomSchema = z.object({
  id: z.string(),
  name: z.string(),
  abbrev: z.string().max(4), // used in ID generation e.g. "KIT" for kitchen
  items: z.array(TemplateItemSchema),
  sortOrder: z.number(),
});

export type TemplateRoom = z.infer<typeof TemplateRoomSchema>;

export const TemplateSchema = z.object({
  id: z.string(),
  orgId: z.string(),
  name: z.string(),
  inspectionType: InspectionTypeSchema,
  unitType: UnitTypeSchema,
  rooms: z.array(TemplateRoomSchema),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Template = z.infer<typeof TemplateSchema>;
