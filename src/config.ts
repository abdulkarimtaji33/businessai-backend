import 'dotenv/config';
import { z } from 'zod';

// ---------------------------------------------------------------------------
// Schema — all env vars validated at startup.
// The app fails fast if any required variable is missing or malformed.
// ---------------------------------------------------------------------------

const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),

  PORT: z.coerce.number().int().min(1).max(65535).default(4000),

  LOG_LEVEL: z
    .enum(['trace', 'debug', 'info', 'warn', 'error', 'fatal'])
    .default('info'),

  // OpenAI
  OPENAI_API_KEY: z.string().min(1, 'OPENAI_API_KEY is required'),
  OPENAI_MODEL: z.string().default('gpt-4o'),
  OPENAI_MODEL_MINI: z.string().default('gpt-4o-mini'),
  OPENAI_IMAGE_MODEL: z.string().default('gpt-image-1'),
  OPENAI_EMBEDDING_MODEL: z.string().default('text-embedding-3-small'),

  // MySQL
  MYSQL_HOST: z.string().default('localhost'),
  MYSQL_PORT: z.coerce.number().int().min(1).max(65535).default(3306),
  MYSQL_USER: z.string().default('root'),
  MYSQL_PASSWORD: z.string().default(''),
  MYSQL_DATABASE: z.string().default('business_idea_generator'),
  MYSQL_POOL_LIMIT: z.coerce.number().int().min(1).max(100).default(10),

  // Rate limiting & budget
  RATE_LIMIT_PER_HOUR: z.coerce.number().int().min(1).default(10),
  DAILY_OPENAI_BUDGET_USD: z.coerce.number().min(0).default(10),

  // Session & cookies
  SESSION_SECRET: z
    .string()
    .min(16, 'SESSION_SECRET must be at least 16 characters')
    .default('dev-secret-change-in-production!!'),
  SESSION_COOKIE_NAME: z.string().default('big_session'),
  COOKIE_DOMAIN: z.string().default('localhost'),

  // CORS
  FRONTEND_ORIGIN: z.string().url().default('http://localhost:3000'),
});

function parseEnv() {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `  ${i.path.join('.')}: ${i.message}`)
      .join('\n');
    throw new Error(`Invalid environment configuration:\n${issues}`);
  }

  return result.data;
}

/** Frozen config object — parse once at startup. */
export const config = Object.freeze(parseEnv());

export type Config = typeof config;
