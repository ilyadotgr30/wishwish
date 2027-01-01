import type { EmailDelivery, NativeSession, Profile, VerifyRequest } from '@wishwish/contracts';
import { api, setSessionToken } from '../../shared/lib/api';

async function authenticate(path: string, body: object): Promise<Profile> {
  const result = await api<Profile | NativeSession>(path, { method: 'POST', body });
  if ('token' in result) {
    setSessionToken(result.token);
    return result.user;
  }
  return result;
}

export const loginWithTelegram = (initData: string) => authenticate('auth/telegram', { initData });

export const sendEmail = (email: string, link: boolean) =>
  api<EmailDelivery>('auth/email', { method: 'POST', body: { email, link } });

export const verify = (request: VerifyRequest) => authenticate('auth/verify', request);

export async function logout() {
  await api('auth/logout', { method: 'POST', body: {} });
  setSessionToken();
}
