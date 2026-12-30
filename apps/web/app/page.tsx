'use client';
import { Study } from '../src/features/study/Study';
import { PreferencesProvider } from '../src/features/settings/Preferences';
import { Logo } from '../../../packages/ui';

import { useState, useEffect } from 'react';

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
  const [ready, set] = useState(false);
  useEffect(() => set(true), []);
  if (!ready)
    return (
      <main>
        <Logo />
      </main>
    );
  return (
    <QueryClientProvider client={client}>
      <PreferencesProvider>
        <Study />
      </PreferencesProvider>
    </QueryClientProvider>
  );
}
