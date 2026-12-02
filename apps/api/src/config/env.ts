import 'dotenv/config';
import { z } from 'zod';

const bool = z
  .string()
  .optional()
  .transform((v) => v === 'true' || v === '1');

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  DATABASE_SSL: bool,
  JWT_ACCESS_SECRET: z.string().min(16, 'JWT_ACCESS_SECRET must be at least 16 characters'),
  WEB_ORIGIN: z.string().default('http://localhost:3000'),
  API_URL: z.string().default('http://localhost:4000'),
  COOKIE_CROSS_SITE: bool,

  PMS_BASE_URL: z.string().default('http://localhost:4000/pms-sim/v1'),
  PMS_API_KEY: z.string().min(8).default('dev-pms-key-change-me'),
  PMS_FAULT_RATE: z.coerce.number().min(0).max(1).default(0.05),
  PMS_MAX_DELAY_MS: z.coerce.number().min(0).default(1500),

  LLM_API_KEY: z.string().optional(),
  LLM_BASE_URL: z.string().optional(),
  LLM_MODEL: z.string().default('deepseek-flash'),
  LLM_EXTRA_BODY: z
    .string()
    .optional()
    .refine((v) => {
      if (!v) return true;
      try {
        const parsed: unknown = JSON.parse(v);
        return typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed);
      } catch {
        return false;
      }
    }, 'LLM_EXTRA_BODY must be a JSON object'),
  EVAL_CALLER_MODEL: z.string().optional(),

  DEEPGRAM_API_KEY: z.string().optional(),
  CARTESIA_API_KEY: z.string().optional(),
  CARTESIA_VOICE_ID: z.string().default('db6b0ed5-d5d3-463d-ae85-518a07d3c2b4'),
  LIVEKIT_URL: z.string().optional(),
  LIVEKIT_API_KEY: z.string().optional(),
  LIVEKIT_API_SECRET: z.string().optional(),
  LIVEKIT_AGENT_NAME: z.string().default('oakwood-agent'),

  LIVEKIT_SIP_OUTBOUND_TRUNK_ID: z.string().optional(),
  TELEPHONY_PROVIDER: z.enum(['telnyx', 'twilio']).default('telnyx'),
  PHONE_NUMBER: z.string().optional(),
  PHONE_AREA_CODE: z.string().regex(/^\d{3}$/).default('512'),
  TELNYX_API_KEY: z.string().optional(),
  TWILIO_ACCOUNT_SID: z.string().optional(),
  TWILIO_AUTH_TOKEN: z.string().optional(),
  LIVEKIT_SIP_URI: z.string().optional(),

  OFFICE_PHONE: z.string().default('+15125550100'),
});

const parsed = EnvSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment variables:');
  for (const issue of parsed.error.issues) console.error(`  ${issue.path.join('.')}: ${issue.message}`);
  process.exit(1);
}

export const env = parsed.data;
export const isProd = env.NODE_ENV === 'production';
export const voiceConfigured = Boolean(env.LIVEKIT_URL && env.LIVEKIT_API_KEY && env.LIVEKIT_API_SECRET);
export const phoneConfigured = voiceConfigured && Boolean(env.LIVEKIT_SIP_OUTBOUND_TRUNK_ID && env.PHONE_NUMBER);
