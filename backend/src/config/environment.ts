import { z } from 'zod';

const schema = z.object({
  S3_BUCKET: z.string().min(1),
  S3_REGION: z.string().min(1),
  S3_ACCESS_KEY: z.string().min(1),
  S3_SECRET_KEY: z.string().min(1),
  S3_ENDPOINT: z.url().refine((value) => {
    const url = new URL(value);
    return (
      url.protocol === 'https:' ||
      (url.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(url.hostname))
    );
  }),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  HOST: z.string().min(1).default('127.0.0.1'),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  OTP_SECRET: z.string().min(32),
  SMTP_URL: z.url({ protocol: /^smtps?$/ }).optional(),
  MAIL_FROM: z.string().optional(),
  BOT_TOKEN: z.string().optional(),
  LOCAL_BOT: z.enum(['true', 'false']).default('false'),
  WISH_DEV_TUNNEL: z.enum(['0', '1']).default('0'),
  MINI_APP_URL: z.union([z.url({ protocol: /^https$/ }), z.literal('')]).optional(),
});

export function loadEnvironment() {
  const result = schema.safeParse(process.env);
  if (!result.success) {
    const fields = result.error.issues.map((issue) => issue.path.join('.'));
    throw new Error(`Проверь переменные окружения: ${fields.join(', ')}`);
  }
  return result.data;
}

export type Environment = ReturnType<typeof loadEnvironment>;
