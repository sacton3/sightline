import { z } from "zod";
import { UnitTypeSchema } from "./template";

export const PropertySchema = z.object({
  id: z.string(),
  orgId: z.string(),
  label: z.string(),
  address: z.string(),
  unitType: UnitTypeSchema,
  createdAt: z.string().datetime(),
});

export type Property = z.infer<typeof PropertySchema>;
