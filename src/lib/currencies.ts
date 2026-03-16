/* ─── Currency Utilities ─────────────────────────────── */

export interface CurrencyInfo {
  code: string;
  symbol: string;
  name: string;
}

export const CURRENCIES: CurrencyInfo[] = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'PKR', symbol: 'Rs', name: 'Pakistani Rupee' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
  { code: 'KRW', symbol: '₩', name: 'South Korean Won' },
  { code: 'BRL', symbol: 'R$', name: 'Brazilian Real' },
  { code: 'MXN', symbol: 'MX$', name: 'Mexican Peso' },
  { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc' },
  { code: 'SEK', symbol: 'kr', name: 'Swedish Krona' },
  { code: 'AED', symbol: 'AED', name: 'UAE Dirham' },
  { code: 'SAR', symbol: 'SAR', name: 'Saudi Riyal' },
];

export function getCurrencySymbol(code: string): string {
  return CURRENCIES.find(c => c.code === code)?.symbol || code;
}

export function formatCurrency(amount: number, currencyCode: string): string {
  const noDecimals = ['JPY', 'KRW'].includes(currencyCode);
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: noDecimals ? 0 : 2,
      maximumFractionDigits: noDecimals ? 0 : 2,
    }).format(amount);
  } catch {
    const sym = getCurrencySymbol(currencyCode);
    return `${sym}${noDecimals ? Math.round(amount) : amount.toFixed(2)}`;
  }
}

export function formatWithFrequency(
  amount: number, currency: string, frequency: string,
  normalizedMonthly?: number | null
): string {
  const formatted = formatCurrency(amount, currency);
  const suffix = frequency === 'monthly' ? '/mo'
    : frequency === 'yearly' ? '/yr'
    : frequency === 'weekly' ? '/wk' : '';

  let result = `${formatted}${suffix}`;

  if (frequency === 'yearly' && amount > 0 && normalizedMonthly != null) {
    result += ` (${formatCurrency(normalizedMonthly, currency)}/mo)`;
  }

  return result;
}

export function detectPrimaryCurrency(
  currencies: string[]
): string {
  const counts = new Map<string, number>();
  for (const c of currencies) {
    counts.set(c, (counts.get(c) ?? 0) + 1);
  }
  let best = 'USD';
  let bestCount = 0;
  for (const [code, count] of counts) {
    if (count > bestCount) { best = code; bestCount = count; }
  }
  return best;
}
