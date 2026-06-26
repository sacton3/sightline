import { z } from "zod";

export const OrganizationSchema = z.object({
  id: z.string(),
  name: z.string(),
  ownerUserId: z.string(),
  createdAt: z.string().datetime(),
});

export type Organization = z.infer<typeof OrganizationSchema>;

export const TeamSchema = z.object({
  id: z.string(),
  orgId: z.string(),
  name: z.string(),
  memberUserIds: z.array(z.string()),
});

export type Team = z.infer<typeof TeamSchema>;
// TODO(open-question): Can work be assigned to a Team directly (polymorphic assignee),
// or only to individual Users? The Inspection model currently uses userId slots only.
