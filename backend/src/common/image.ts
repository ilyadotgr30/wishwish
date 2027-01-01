import { BadRequestException } from '@nestjs/common';
import sharp from 'sharp';
import { z } from 'zod';

export async function encodeImage(data: string) {
  try {
    const bytes = Buffer.from(data.slice(data.indexOf(',') + 1), 'base64');
    const image = sharp(bytes, { limitInputPixels: 4096 * 4096 });
    const { format } = await image.metadata();
    if (!['jpeg', 'png', 'webp'].includes(format)) throw new Error();
    const result = await image
      .rotate()
      .resize(320, 320, { fit: 'cover' })
      .webp({ quality: 82 })
      .toBuffer();
    return new Uint8Array(result);
  } catch {
    throw new BadRequestException('Невозможно прочитать фото');
  }
}

export const imageSchema = z
  .string()
  .max(500000)
  .regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/)
  .nullable()
  .optional();
