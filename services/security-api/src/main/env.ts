import "dotenv/config";
import { z } from "zod";
export const env = z
  .object({
    PORT: z.coerce.number().int().positive().default(3020),
    HOST: z.literal("127.0.0.1").default("127.0.0.1"),
    DATABASE_URL: z.string().url(),
    INTERNAL_KEY: z.string().min(32),
    JWT_SECRET: z.string().min(32),
    JWT_ISSUER: z.string().default("sigma-security-api"),
    JWT_EXPIRES_IN: z.string().default("8h"),
  })
  .parse(process.env);
