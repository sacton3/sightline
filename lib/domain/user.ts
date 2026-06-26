import { z } from "zod";

export const UserSchema = z.object({
  id: z.string(),
  orgId: z.string(),
  name: z.string(),
  email: z.string().email(),
  initials: z.string().max(3),
  avatarColor: z.string().optional(),
});

export type User = z.infer<typeof UserSchema>;
