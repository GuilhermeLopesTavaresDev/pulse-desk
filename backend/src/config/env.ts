import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(3002),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z
    .string()
    .min(1)
    .default('postgres://pulse_user:pulse_password@localhost:5434/pulse_desk'),
  JWT_SECRET: z
    .string()
    .min(16)
    .default('pulse-desk-dev-jwt-secret-change-in-prod'),
  CORS_ORIGIN: z.string().min(1).default('http://localhost:5173'),
  LOG_LEVEL: z
    .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])
    .default('info'),
  SLA_WEBHOOK_URL: z.string().optional().default(''),
  SLA_POLL_INTERVAL_MS: z.coerce.number().int().min(5000).default(60000),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  process.stderr.write(
    `Invalid environment configuration: ${JSON.stringify(parsed.error.flatten().fieldErrors)}\n`,
  );
  process.exit(1);
}

export const env = parsed.data;
export type Env = typeof env;
