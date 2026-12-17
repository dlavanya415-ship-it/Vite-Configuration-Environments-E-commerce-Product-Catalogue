import type { CatalogCurrency } from '@config/appConfig';

const CURRENCY_FORMATTERS = new Map<CatalogCurrency, Intl.NumberFormat>();

export function formatCurrency(amount: number, currency: CatalogCurrency = 'USD'): string {
  let formatter = CURRENCY_FORMATTERS.get(currency);
  if (!formatter) {
    formatter = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
    CURRENCY_FORMATTERS.set(currency, formatter);
  }
  return formatter.format(amount);
}

export function formatTimingMs(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) {
    return '0.0 ms';
  }
  return `${ms.toFixed(ms < 10 ? 2 : 1)} ms`;
}
