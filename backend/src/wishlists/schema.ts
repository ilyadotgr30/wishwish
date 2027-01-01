import { z } from 'zod';
import { imageSchema } from '../common/image';

const ids = z
  .array(z.uuid())
  .max(200)
  .refine((a) => new Set(a).size === a.length);
export const listSchema = z
  .strictObject({
    title: z.string().trim().min(1).max(80),
    description: z.string().trim().max(500),
    event: z.iso.date().nullable(),
    emoji: z.string().trim().min(1).max(32),
    color: z.string().regex(/^#[0-9a-f]{6}$/i),
    photo: imageSchema,
    pinned: z.boolean(),
    visibility: z.enum(['PUBLIC', 'PRIVATE', 'LINK', 'FRIENDS']),
    contactIds: ids,
  })
  .refine((v) => v.visibility === 'FRIENDS' || !v.contactIds.length);
export const wishSchema = z.strictObject({
  title: z.string().trim().min(1).max(100),
  url: z
    .string()
    .max(2048)
    .pipe(z.url({ protocol: /^https?$/ }))
    .nullable(),
  photo: imageSchema,
  listIds: ids.min(1),
});
