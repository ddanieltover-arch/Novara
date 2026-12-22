export const SupportedCurrencies = {
  USD: 'USD',
  BRL: 'BRL',
  XAF: 'XAF',
  AED: 'AED',
  ZAR: 'ZAR',
  NGN: 'NGN',
  CAD: 'CAD',
  GBP: 'GBP',
  EUR: 'EUR',
} as const;

export type SupportedCurrency = (typeof SupportedCurrencies)[keyof typeof SupportedCurrencies];

export interface CurrencyMetadata {
  readonly code: SupportedCurrency;
  readonly name: string;
  readonly symbol: string;
  readonly minorUnits: number;
  readonly region: string;
  readonly isPrimaryMarket: boolean;
}

export const CURRENCY_REGISTRY: Readonly<Record<SupportedCurrency, CurrencyMetadata>> = {
  USD: {
    code: 'USD',
    name: 'United States Dollar',
    symbol: '$',
    minorUnits: 2,
    region: 'United States',
    isPrimaryMarket: true,
  },
  BRL: {
    code: 'BRL',
    name: 'Brazilian Real',
    symbol: 'R$',
    minorUnits: 2,
    region: 'Brazil',
    isPrimaryMarket: true,
  },
  XAF: {
    code: 'XAF',
    name: 'Central African CFA Franc',
    symbol: 'FCFA',
    minorUnits: 0,
    region: 'Cameroon / CEMAC',
    isPrimaryMarket: true,
  },
  AED: {
    code: 'AED',
    name: 'UAE Dirham',
    symbol: 'د.إ',
    minorUnits: 2,
    region: 'United Arab Emirates',
    isPrimaryMarket: false,
  },
  ZAR: {
    code: 'ZAR',
    name: 'South African Rand',
    symbol: 'R',
    minorUnits: 2,
    region: 'South Africa',
    isPrimaryMarket: false,
  },
  NGN: {
    code: 'NGN',
    name: 'Nigerian Naira',
    symbol: '₦',
    minorUnits: 2,
    region: 'Nigeria',
    isPrimaryMarket: false,
  },
  CAD: {
    code: 'CAD',
    name: 'Canadian Dollar',
    symbol: 'CA$',
    minorUnits: 2,
    region: 'Canada',
    isPrimaryMarket: false,
  },
  GBP: {
    code: 'GBP',
    name: 'British Pound Sterling',
    symbol: '£',
    minorUnits: 2,
    region: 'United Kingdom',
    isPrimaryMarket: false,
  },
  EUR: {
    code: 'EUR',
    name: 'Euro',
    symbol: '€',
    minorUnits: 2,
    region: 'European Union',
    isPrimaryMarket: false,
  },
};

export function isValidCurrency(code: unknown): code is SupportedCurrency {
  if (typeof code !== 'string') return false;
  return Object.prototype.hasOwnProperty.call(CURRENCY_REGISTRY, code.toUpperCase());
}

export function getCurrencyMetadata(currency: SupportedCurrency): CurrencyMetadata {
  const meta = CURRENCY_REGISTRY[currency];
  if (!meta) throw new Error(`Unsupported currency code: ${currency}`);
  return meta;
}
