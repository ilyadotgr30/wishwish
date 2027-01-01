import type { Profile, ProfileEdit, PublicProfile } from '@wishwish/contracts';
import { api } from '../../shared/lib/api';

export const getProfile = () => api<Profile>('me');
export const saveProfile = (fields: ProfileEdit) =>
  api<Profile>('me', { method: 'PATCH', body: fields });

export const getPublicProfile = (id: string) =>
  api<PublicProfile>(`profiles/${encodeURIComponent(id)}`);
