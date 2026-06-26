import { z } from "zod";

export const ConditionRatingSchema = z.enum(["good", "fair", "poor", "damaged"]);
export type ConditionRating = z.infer<typeof ConditionRatingSchema>;

export const ConditionSchema = z.object({
  id: ConditionRatingSchema,
  label: z.string(),
  color: z.string(),
  tint: z.string(),
  action: z.string(),
});

export type Condition = z.infer<typeof ConditionSchema>;

// TODO(open-question): Should ConditionSet be scoped per-template or per-org?
// Currently scoped per-org; each org could override the canonical set.
export const ConditionSetSchema = z.object({
  id: z.string(),
  orgId: z.string(),
  conditions: z.array(ConditionSchema),
});

export type ConditionSet = z.infer<typeof ConditionSetSchema>;

// Canonical condition definitions (token colors referenced here; components use CSS variables)
export const CANONICAL_CONDITIONS: Condition[] = [
  { id: "good",    label: "Good",    color: "#1f9d55", tint: "#e7f4ec", action: "No action" },
  { id: "fair",    label: "Fair",    color: "#c98a00", tint: "#fbf1d6", action: "Monitor"   },
  { id: "poor",    label: "Poor",    color: "#e2680f", tint: "#fbe7d6", action: "Repair"    },
  { id: "damaged", label: "Damaged", color: "#d02c2c", tint: "#f7dede", action: "Replace"   },
];

export function getCondition(rating: ConditionRating): Condition {
  return CANONICAL_CONDITIONS.find((c) => c.id === rating)!;
}
