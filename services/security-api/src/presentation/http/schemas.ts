import { z } from "zod";
export const idSchema = z.coerce.number().int().positive().max(2147483647);
const password = z
  .string()
  .min(8)
  .max(72)
  .refine((p) => Buffer.byteLength(p, "utf8") <= 72);
export const createCredentialSchema = z
  .object({
    administrationUserId: z.number().int().positive().max(2147483647),
    usuario: z.string().trim().min(3).max(80),
    password,
  })
  .strict();
export const changePasswordSchema = z.object({ password }).strict();
 