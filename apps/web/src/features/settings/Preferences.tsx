import type { PublicConfig } from '../../../../../packages/contracts/controls';
import React, { createContext, useContext, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { NextIntlClientProvider } from 'next-intl';
import { vi, en } from '../../../../../packages/i18n';
import { api } from '../../../../../packages/api-client';
import type { Profile } from '../../../../../packages/contracts';
import { defaults, type Preferences } from '../../../../../packages/settings';
import { useSettings } from '../../../../../packages/settings/useSettings';
import { useStudy } from '../study/store';

function useAccount() {
  const me = useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      try {
        return await api<Profile>('me');
      } catch (e) {
        if ((e as Error).message === '401') return null;
        throw e;
      }
    },
  });
  const settings = useSettings(me.data?.username || '');
  const local = useStudy();
  const prefs = me.data
    ? (settings.data?.effective ?? defaults)
    : { ...defaults, ...local.prefs };
  const change = (patch: Partial<Preferences>) => {
    if (!me.data) return local.change(patch);
    settings.save({ ...settings.data?.values, ...patch });
  };
  const config = useQuery({
    queryKey: ['configuration'],
    queryFn: () => api<PublicConfig>('configuration'),
    refetchInterval: 30000,
    refetchOnWindowFocus: true,
  });
  const features = useQuery({
    queryKey: ['features', me.data?.username],
    enabled: !!me.data,
    queryFn: () => api<{ cards: boolean }>('features/me'),
    refetchInterval: 30000,
    refetchOnWindowFocus: true,
    gcTime: 0,
  });
  return {
    me,
    prefs,
    change,
    settings,
    config: config.data,
    cards: !!me.data && features.data?.cards === true,
  };
}
const Account = createContext<ReturnType<typeof useAccount> | null>(null);
export const usePreferences = () => useContext(Account)!;
export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const account = useAccount();
  const { language, theme, largeText, reduceMotion } = account.prefs;
  useEffect(() => {
    const root = document.documentElement;
    root.lang = language;
    root.dataset.theme = theme;
    root.dataset.large = String(largeText);
    root.dataset.motion = reduceMotion ? 'reduce' : 'normal';
  }, [language, theme, largeText, reduceMotion]);
  return (
    <Account.Provider value={account}>
      <NextIntlClientProvider
        locale={language}
        timeZone="Asia/Ho_Chi_Minh"
        messages={language === 'vi' ? vi : en}
      >
        {children}
      </NextIntlClientProvider>
    </Account.Provider>
  );
}
