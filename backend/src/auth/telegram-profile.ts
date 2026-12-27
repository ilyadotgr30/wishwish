import { UnauthorizedException } from '@nestjs/common';
import { validate } from '@tma.js/init-data-node';

export function telegramProfile(data: unknown, token: string) {
  try {
    if (typeof data !== 'string' || !data || data.length > 16384) throw new Error();
    const params = new URLSearchParams(data);
    if (new Set(params.keys()).size !== params.size) throw new Error();
    validate(data, token, { expiresIn: 3600 });
    const date = Number(params.get('auth_date'));
    if (!Number.isSafeInteger(date) || date > Date.now() / 1000 + 60) throw new Error();
    const user = JSON.parse(params.get('user') ?? 'null');
    if (!Number.isSafeInteger(user?.id) || typeof user.first_name !== 'string') throw new Error();
    return {
      id: user.id as number,
      name: [user.first_name, user.last_name].filter(Boolean).join(' '),
      username: typeof user.username === 'string' ? user.username : undefined,
      photoUrl:
        typeof user.photo_url === 'string' && user.photo_url.startsWith('https://')
          ? user.photo_url
          : undefined,
    };
  } catch {
    throw new UnauthorizedException();
  }
}
