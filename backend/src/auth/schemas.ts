import { z } from 'zod';

const link = z.boolean().default(false);
export const telegramRequest = z.strictObject({ initData: z.string() });
export const emailRequest = z.strictObject({
  email: z.string().trim().toLowerCase().max(254).email(),
  link,
});
export const verifyRequest = z.union([
  emailRequest.extend({ code: z.string().regex(/^\d{6}$/) }),
  z.strictObject({ code: z.string().regex(/^\d{12}$/), link }),
]);
