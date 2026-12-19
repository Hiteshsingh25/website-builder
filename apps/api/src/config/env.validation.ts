import { z } from 'zod';

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  API_PORT: z.coerce.number().int().positive().default(4000),
  WEB_APP_URL: z.string().optional().default('http://localhost:3000'),
  API_BASE_URL: z.string().optional().default(''),
  MONGODB_URI: z
    .string()
    .min(1, 'MONGODB_URI is required')
    .refine(
      (uri) => uri.startsWith('mongodb://') || uri.startsWith('mongodb+srv://'),
      'MONGODB_URI must be a valid MongoDB connection string',
    ),
  JWT_ACCESS_SECRET: z.string().min(16, 'JWT_ACCESS_SECRET must be at least 16 characters'),
  JWT_REFRESH_SECRET: z.string().min(16, 'JWT_REFRESH_SECRET must be at least 16 characters'),
  ACCESS_TOKEN_TTL: z.string().default('15m'),
  REFRESH_TOKEN_TTL: z.string().default('7d'),
  STORAGE_DRIVER: z.enum(['local', 's3', 'vercel-blob']).default('local'),
  LOCAL_UPLOAD_DIR: z.string().default('./storage/uploads'),
  BLOB_READ_WRITE_TOKEN: z.string().optional(),
  MAX_IMAGE_UPLOAD_MB: z.coerce.number().positive().default(15),
  MAX_VIDEO_UPLOAD_MB: z.coerce.number().positive().default(100),
  CORS_ORIGINS: z.string().default('http://localhost:3000'),
});

export type EnvConfig = z.infer<typeof envSchema>;

/**
 * Validates server-only environment variables at API startup.
 */
export function validateEnv(config: Record<string, unknown>): EnvConfig {
  const parsed = envSchema.safeParse(config);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
  }
  return parsed.data;
}
