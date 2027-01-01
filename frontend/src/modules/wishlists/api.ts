import type {
  FriendProfile,
  Library,
  ListInput,
  Person,
  SharedList,
  SocialAction,
  WishInput,
} from '@wishwish/contracts';
import { api } from '../../shared/lib/api';

export const library = () => api<Library>('library');
export const publicLists = (id: string) =>
  api<SharedList[]>(`profiles/${encodeURIComponent(id)}/lists`);
export const openList = (id: string) => api<SharedList>(`shared/${encodeURIComponent(id)}`);
export const remove = (kind: 'lists' | 'wishes' | 'contacts', id: string) =>
  api(`${kind}/${id}`, { method: 'DELETE', body: {} });
function save(kind: string, body: object, id?: string) {
  return api<{ id: string }>(id ? `${kind}/${id}` : kind, { method: id ? 'PATCH' : 'POST', body });
}
export const saveList = (body: ListInput, id?: string) => save('lists', body, id);
export const saveWish = (body: WishInput, id?: string) => save('wishes', body, id);

export const searchFriend = (query: string) =>
  api<{ person: Person | null; ambiguous?: boolean }>('contacts/search', {
    method: 'POST',
    body: { query },
  });
export const social = (code: string, action: SocialAction) =>
  api(`social/${encodeURIComponent(code)}`, { method: 'POST', body: { action } });
export const unread = () => api<number>('notifications');
export const markRead = (ids: string[]) =>
  api('notifications/read', { method: 'POST', body: { ids } });

export const getFriend = (id: string) => api<FriendProfile>(`friends/${encodeURIComponent(id)}`);
