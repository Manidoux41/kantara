import { z } from "zod";

export const apiErrorSchema = z.strictObject({
  error: z.strictObject({
    code: z.string().min(1).max(100),
    message: z.string().min(1).max(500),
    details: z.array(z.strictObject({
      path: z.array(z.union([z.string(), z.number()])),
      message: z.string().min(1).max(500),
    })).optional(),
  }),
  requestId: z.uuid(),
});

export function apiSuccessSchema<T extends z.ZodType>(data: T) {
  return z.strictObject({
    data,
    meta: z.record(z.string(), z.unknown()).optional(),
    requestId: z.uuid(),
  });
}

export function apiResponseSchema<T extends z.ZodType>(data: T) {
  return z.union([apiSuccessSchema(data), apiErrorSchema]);
}

export type ApiErrorResponse = z.infer<typeof apiErrorSchema>;
