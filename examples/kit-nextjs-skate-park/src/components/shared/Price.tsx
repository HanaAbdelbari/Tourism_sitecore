'use client';

import { JSX, useSyncExternalStore } from 'react';
import { useLocale } from 'next-intl';

export type Currency = 'USD' | 'EUR' | 'EGP';

export const readCurrency = (): { currency: Currency; rate: number } => {
  try {
    const currency = (localStorage.getItem('currency') as Currency) || 'USD';
    const rate = Number(localStorage.getItem('eurRate')) || 0;
    return { currency, rate };
  } catch {
    return { currency: 'USD', rate: 0 };
  }
};

const subscribe = (onChange: () => void) => {
  window.addEventListener('currency-change', onChange);
  return () => window.removeEventListener('currency-change', onChange);
};

/** The chosen currency and EUR rate. The server render always uses USD. */
export const useCurrency = (): { currency: Currency; rate: number } => ({
  currency: useSyncExternalStore(subscribe, () => readCurrency().currency, () => 'USD' as Currency),
  rate: useSyncExternalStore(subscribe, () => readCurrency().rate, () => 0),
});

export const Price = ({ usd, egp }: { usd?: number; egp?: number }): JSX.Element | null => {
  const locale = useLocale();
  const state = useCurrency();

  if (!usd && !egp) return null;

  let currency: Currency = state.currency;
  let amount = usd;
  if (currency === 'EGP' && egp) amount = egp;
  else if (currency === 'EUR' && usd && state.rate) amount = usd * state.rate;
  else currency = 'USD';

  if (!amount) return null;

  return (
    <bdi>
      {new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
        maximumFractionDigits: 0,
      }).format(amount)}
    </bdi>
  );
};
