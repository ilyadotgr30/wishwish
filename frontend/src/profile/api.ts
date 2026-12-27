import type { Profile, ProfileEdit } from '@wishwish/contracts';
import { api } from '../shared/api';

export const getProfile = () => api<Profile>('me');
export const saveProfile = (fields: ProfileEdit) =>
  api<Profile>('me', { method: 'PATCH', body: fields });
