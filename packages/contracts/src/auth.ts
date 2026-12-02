import { z } from "zod";

export const accountLoginSchema = z.union([
  z.string().trim().toLowerCase().regex(/^[a-z0-9][a-z0-9._-]{3,49}$/),
  z.email().max(254).transform((value) => value.toLowerCase()),
]);

export const passwordSchema = z.string().min(12).max(128);

export const loginRequestSchema = z.strictObject({
  action: z.literal("login"),
  login: accountLoginSchema,
  password: z.string().min(1).max(128),
});

export const changePasswordRequestSchema = z.strictObject({
  action: z.literal("changePassword"),
  currentPassword: z.string().min(1).max(128),
  password: passwordSchema,
});

export const publicAccountSchema = z.strictObject({
  id: z.uuid(),
  login: accountLoginSchema,
  name: z.string().trim().min(1).max(200),
  role: z.enum(["ADMIN", "AGENT"]),
  agentId: z.uuid().nullable(),
  active: z.boolean(),
  mustChangePassword: z.boolean(),
});

export const authAccountResponseSchema = z.strictObject({
  account: publicAccountSchema,
});

export type LoginRequest = z.infer<typeof loginRequestSchema>;
export type ChangePasswordRequest = z.infer<typeof changePasswordRequestSchema>;
export type PublicAccount = z.infer<typeof publicAccountSchema>;
