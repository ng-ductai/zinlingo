'use client';
import { Study } from '../src/features/study/Study';
import { useStudy } from '../src/features/study/store';
import { Logo } from '../../../packages/ui';
import { vi, en } from '../../../packages/i18n';
import { useState, useEffect } from 'react';
import { NextIntlClientProvider } from 'next-intl';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
export default function Home() {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: false, refetchOnWindowFocus: false },
        },
      })
  );
  const { language, theme } = useStudy((s) => s.prefs);
  const [ready, set] = useState(false);
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dataset.theme = theme;
    set(true);
  }, [language, theme]);
  if (!ready)
    return (
      <main>
        <Logo />
      </main>
    );
  return (
    <QueryClientProvider client={client}>
      <NextIntlClientProvider
        locale={language}
        timeZone="Asia/Ho_Chi_Minh"
        messages={language === 'vi' ? vi : en}
      >
        <Study />
      </NextIntlClientProvider>
    </QueryClientProvider>
  );
}
