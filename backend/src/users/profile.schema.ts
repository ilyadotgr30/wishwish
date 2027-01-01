import { z } from 'zod';
import { imageSchema } from '../common/image';

const birthdaySchema = z
  .strictObject({
    day: z.number().int().min(1).max(31),
    month: z.number().int().min(1).max(12),
    year: z.number().int().min(1).max(9999).optional(),
  })
  .refine(({ day, month, year }) => {
    // A leap year keeps 29 February valid when the year is private.
    const date = new Date(0);
    date.setUTCFullYear(year ?? 2000, month - 1, day);
    return date.getUTCMonth() === month - 1 && (!year || date.getTime() <= Date.now());
  });

export const profileEditSchema = z
  .strictObject({
    name: z.string().trim().min(1).max(60).optional(),
    bio: z.string().trim().max(300).optional(),
    birthday: birthdaySchema.nullable().optional(),
    isPublic: z.boolean().optional(),
    avatar: imageSchema,
  })
  .refine((data) => Object.keys(data).length > 0);
