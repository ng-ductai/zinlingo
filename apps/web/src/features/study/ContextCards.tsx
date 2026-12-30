import { usePreferences } from '../settings/Preferences';
import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../../../packages/api-client';
import {
  prompt,
  type Deck,
  type ContextCard,
} from '../../../../../packages/contracts/context';
import { context } from '../../../../../packages/i18n/context';
import { Button } from '../../../../../packages/ui';

type Props = { user: string; lang: keyof typeof context };
type Source = { edition: string; segment: number; word: string };
const key = (user: string) => ['context-cards', user];
export function Lookup({
  user,
  lang,
  source,
  meaning,
  example,
}: { source: Source; meaning: string; example: string } & Props) {
  const { cards } = usePreferences();
  const client = useQueryClient(),
    t = context[lang];
  const save = useMutation({
    mutationFn: () => api<ContextCard>('notebook/words', source),
    onSuccess: () => client.invalidateQueries({ queryKey: key(user) }),
  });
  return (
    <details>
      <summary style={{ cursor: 'pointer' }}>{t.lookup}</summary>
      <p lang="en">{example}</p>
      <p lang="vi">{meaning}</p>
      {!user || save.error?.message === '401' ? (
        <small>{t.login}</small>
      ) : !cards ? null : save.isSuccess ? (
        <small role="status">{t.saved}</small>
      ) : (
        <Button disabled={save.isPending} onClick={() => save.mutate()}>
          {t.add}
        </Button>
      )}
      {save.isError && save.error.message !== '401' && (
        <small role="alert">{t.error}</small>
      )}
    </details>
  );
}
function useDeck(user: string) {
  const queryKey = key(user);
  const client = useQueryClient();
  const deck = useQuery({
    queryKey,
    queryFn: () => api<Deck>('cards/due'),
    retry: false,
    refetchInterval: 30000,
  });
  const grade = useMutation({
    mutationFn: (body: { cardId: string; revision: number; rating: number }) =>
      api<{ due: string }>('cards/review', body),
    onSuccess: () => client.invalidateQueries({ queryKey }),
    onError: (e) => {
      if (e.message === '409') return client.invalidateQueries({ queryKey });
    },
  });
  return { deck, grade };
}
export function ContextCards({ user, lang }: Props) {
  const { deck, grade } = useDeck(user),
    t = context[lang];
  const { prefs, settings } = usePreferences();
  const locked = settings.data?.locked.includes('reverse');
  const [direction, setReverse] = useState<boolean>(),
    [open, flip] = useState('');
  const reverse = locked ? prefs.reverse : (direction ?? prefs.reverse);
  const card = deck.data?.cards[0],
    next = deck.data?.next;
  const token = card && card.id + '-' + card.revision + '-' + reverse;
  const error = deck.error || grade.error;
  return (
    <section className="box stack" aria-label={t.title}>
      <div className="row spread">
        <h2>{t.title}</h2>
        <select
          aria-label={t.direction}
          disabled={grade.isPending || locked}
          value={reverse ? 'vi' : 'en'}
          onChange={(e) => {
            setReverse(e.target.value === 'vi');
            flip('');
          }}
        >
          <option value="en">EN → VI</option>
          <option value="vi">VI → EN</option>
        </select>
      </div>
      {error && (
        <div role="alert">
          {error.message === '401'
            ? t.login
            : error.message === '403'
              ? t.quota
              : t.error}
          <Button
            onClick={() => {
              grade.reset();
              flip('');
              void deck.refetch();
            }}
          >
            {t.retry}
          </Button>
        </div>
      )}
      {deck.isPending
        ? t.loading
        : !error &&
          (card && token ? (
            <div key={token} aria-live="polite">
              <h3 className="big" lang={reverse ? 'vi' : 'en'}>
                {prompt(card, reverse)}
              </h3>
              {open !== token ? (
                <Button primary onClick={() => flip(token)}>
                  {t.flip}
                </Button>
              ) : (
                <>
                  <strong lang={reverse ? 'en' : 'vi'}>{prompt(card, !reverse)}</strong>
                  <p lang="en">{card.example}</p>
                  <div className="row">
                    {t.grades.map((label, rating) => (
                      <Button
                        key={rating}
                        primary={rating === 2}
                        disabled={grade.isPending}
                        onClick={() =>
                          grade.mutate({
                            cardId: card.id,
                            revision: card.revision,
                            rating,
                          })
                        }
                      >
                        {label}
                      </Button>
                    ))}
                  </div>
                </>
              )}
            </div>
          ) : (
            <p role="status">
              {next ? t.next + ' · ' + new Date(next).toLocaleString(lang) : t.empty}
            </p>
          ))}
    </section>
  );
}
