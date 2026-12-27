import type { Profile, ProfileEdit } from '@wishwish/contracts';
import { useCallback, useEffect, useState } from 'react';
import { loginWithTelegram, logout } from '../auth/api';
import { getProfile, saveProfile } from '../profile/api';
import { ApiError } from '../shared/api';
import { mini, telegram } from '../shared/telegram';

export function useSession() {
  const [user, setUser] = useState<Profile>();
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const expire = useCallback(() => {
    setUser(undefined);
    setError('Сессия истекла. Открой приложение заново.');
  }, []);

  const run = useCallback(
    async (task: () => Promise<void>) => {
      setBusy(true);
      setError('');
      try {
        await task();
      } catch (error) {
        const status = error instanceof ApiError ? error.status : 0;
        if (status === 401) expire();
        else
          setError(
            status === 400
              ? 'Проверь введённые данные.'
              : 'Не удалось выполнить запрос. Попробуй ещё раз.',
          );
      } finally {
        setBusy(false);
      }
    },
    [expire],
  );

  useEffect(() => {
    telegram?.ready();
    if (mini) telegram?.expand();
    void run(async () => {
      try {
        setUser(await (telegram?.initData ? loginWithTelegram(telegram.initData) : getProfile()));
      } catch (error) {
        if (mini || !(error instanceof ApiError) || error.status !== 401) throw error;
      }
    }).finally(() => setLoading(false));
  }, [run]);

  function save(fields: ProfileEdit, done: () => void) {
    return run(async () => {
      setUser(await saveProfile(fields));
      done();
    });
  }

  function signOut() {
    return run(async () => {
      await logout();
      setUser(undefined);
    });
  }

  return {
    user,
    loading,
    busy,
    error,
    setUser,
    expire,
    save,
    signOut,
    clearError: () => setError(''),
  };
}
