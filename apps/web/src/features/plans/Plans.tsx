import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { Button } from '../../../../../packages/ui';
import { api } from '../../../../../packages/api-client';
import type { Catalog, Membership, Purchase } from '../../../../../packages/contracts';
export function Plans({ user, login }: { user: string; login: () => void }) {
  const t = useTranslations(),
    locale = useLocale();
  const money = (n: number) =>
    new Intl.NumberFormat(locale === 'vi' ? 'vi-VN' : 'en-US', {
      style: 'currency',
      currency: 'VND',
    }).format(n);
  const [months, set] = useState(1);
  const catalog = useQuery({
    queryKey: ['plans'],
    queryFn: () => api<Catalog>('billing/plans'),
  });
  const account = useQuery({
    queryKey: ['membership', user],
    enabled: !!user,
    refetchInterval: 15000,
    queryFn: () => api<Membership>('billing/me'),
  });
  const order = useMutation({
    mutationFn: (planCode: string) =>
      api<Purchase>('billing/orders', { planCode, months }),
    onSuccess: () => account.refetch(),
  });
  if (catalog.isError || account.isError) return <aside>{t('error')}</aside>;
  if (!catalog.data || (user && !account.data)) return <p>{t('loading')}</p>;
  const { sandbox, plans } = catalog.data,
    me = account.data;
  return (
    <section>
      <div className="row spread">
        <p>{t(sandbox ? 'sandbox' : 'preview')}</p>
        <div className="row">
          {[1, 12].map((n) => (
            <Button
              key={n}
              className={months === n ? 'active' : ''}
              aria-pressed={months === n}
              onClick={() => set(n)}
            >
              {t(n === 1 ? 'monthly' : 'yearly')}
            </Button>
          ))}
        </div>
      </div>
      <div className="offers">
        {plans.map((p) => {
          const current = (me?.code || 'free') === p.code;
          const pending = me?.orders.some(
            (o) =>
              o.state === 'PENDING' &&
              o.planCode === p.code &&
              o.months === months &&
              Date.parse(o.createdAt) > Date.now() - 1800000
          );
          return (
            <div key={p.code} className={'box offer ' + (current ? 'chosen' : '')}>
              <small>{current ? t('current') : p.code.toUpperCase()}</small>
              <h2>{p.title}</h2>
              <strong>{money(months === 1 ? p.monthly : p.yearly)}</strong>
              <p>{t(months === 1 ? 'monthly' : 'yearly')}</p>
              <ul>
                {[
                  ['flash', p.reviewLimit],
                  ['speak', p.speakLimit],
                ].map(([key, n]) => (
                  <li key={key}>
                    {t(String(key))} · {n ?? t('unlimited')} / {t('day')}
                  </li>
                ))}
                <li>
                  {t('bonus')} · {p.credits * months}
                </li>
              </ul>
              <Button
                primary={!current}
                disabled={
                  current ||
                  p.code === 'free' ||
                  !!me?.endsAt ||
                  !!pending ||
                  order.isPending ||
                  !sandbox
                }
                onClick={() => (user ? order.mutate(p.code) : login())}
              >
                {t(
                  current
                    ? 'current'
                    : pending
                    ? 'PENDING'
                    : !sandbox
                    ? 'previewBtn'
                    : me?.endsAt || p.code === 'free'
                    ? 'inactive'
                    : user
                    ? 'testOrder'
                    : 'login'
                )}
              </Button>
            </div>
          );
        })}
      </div>
      <p>{t('periodNote')}</p>
      {order.isError && <aside role="alert">{t('error')}</aside>}
      {order.isSuccess && <aside role="status">{t('created')}</aside>}
      {me && (
        <>
          <h2>{t('usage')}</h2>
          <div className="box row spread">
            <b>
              {me.code.toUpperCase()}{' '}
              {me.endsAt &&
                ' · ' + t('until') + ' ' + new Date(me.endsAt).toLocaleDateString(locale)}
            </b>
            {['review', 'speak'].map((k) => (
              <span key={k}>
                {t(k === 'review' ? 'flash' : k)} ·{' '}
                {me.usage.find((u) => u.feature === k)?.used || 0}
              </span>
            ))}
            <span>
              {t('bonus')} · {me.credits}
            </span>
          </div>
          <h2>{t('orders')}</h2>
          <div className="stack">
            {me.orders.map((o) => (
              <div className="box row spread" key={o.id}>
                <b>
                  {o.planCode.toUpperCase()} · {t(o.months === 1 ? 'monthly' : 'yearly')}
                </b>
                <span>{money(o.amount)}</span>
                <small>{new Date(o.createdAt).toLocaleString(locale)}</small>
                <b>
                  {t(
                    o.state === 'PENDING' &&
                      Date.parse(o.createdAt) + 1800000 < Date.now()
                      ? 'expired'
                      : o.state
                  )}
                </b>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
