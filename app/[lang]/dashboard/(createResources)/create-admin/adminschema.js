import { z } from "zod";

export const adminSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.string().min(1, "Role is required"),
  status: z.union([z.literal(1), z.literal(0)]).default(1),
});

// For edit: password is optional (only if changing)
export const adminEditSchema = adminSchema.partial({
  password: true,
}).extend({
  password: z.string().min(8).optional().or(z.literal("")),
});