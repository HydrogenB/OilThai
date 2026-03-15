// ============================================
// Thai Oil Price Dashboard - Formatting Utilities
// ============================================

import type { Locale } from './types';

// ============ Number Formatters ============

/**
 * Format a number as currency (THB or USD)
 */
export function formatCurrency(
  value: number,
  locale: Locale,
  currency: 'THB' | 'USD' = 'THB'
): string {
  const localeCode = locale === 'th' ? 'th-TH' : 'en-US';
  
  return new Intl.NumberFormat(localeCode, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/**
 * Format a number with thousand separators
 */
export function formatNumber(
  value: number,
  locale: Locale,
  decimals: number = 2
): string {
  const localeCode = locale === 'th' ? 'th-TH' : 'en-US';
  
  return new Intl.NumberFormat(localeCode, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/**
 * Format a large number in millions/billions
 */
export function formatLargeNumber(
  value: number,
  locale: Locale
): string {
  const absValue = Math.abs(value);
  const localeCode = locale === 'th' ? 'th-TH' : 'en-US';
  
  const million = locale === 'th' ? 'ล้าน' : 'M';
  const billion = locale === 'th' ? 'พันล้าน' : 'B';
  
  if (absValue >= 1e9) {
    return `${new Intl.NumberFormat(localeCode, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value / 1e9)} ${billion}`;
  }
  
  if (absValue >= 1e6) {
    return `${new Intl.NumberFormat(localeCode, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value / 1e6)} ${million}`;
  }
  
  return formatNumber(value, locale, 0);
}

/**
 * Format percentage change
 */
export function formatPercentChange(
  value: number,
  locale: Locale
): string {
  const localeCode = locale === 'th' ? 'th-TH' : 'en-US';
  const sign = value >= 0 ? '+' : '';
  
  return `${sign}${new Intl.NumberFormat(localeCode, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value)}%`;
}

/**
 * Format price per liter
 */
export function formatPricePerLiter(
  value: number,
  locale: Locale
): string {
  const localeCode = locale === 'th' ? 'th-TH' : 'en-US';
  const unit = locale === 'th' ? 'บาท/ลิตร' : 'THB/L';
  
  return `${new Intl.NumberFormat(localeCode, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)} ${unit}`;
}

/**
 * Format price per barrel (USD)
 */
export function formatPricePerBarrel(
  value: number,
  locale: Locale
): string {
  const localeCode = locale === 'th' ? 'th-TH' : 'en-US';
  const unit = locale === 'th' ? 'ดอลลาร์/บาร์เรล' : 'USD/bbl';
  
  return `${new Intl.NumberFormat(localeCode, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)} ${unit}`;
}

// ============ Date Formatters ============

/**
 * Format date as DD/MM/YYYY
 */
export function formatDate(
  date: string | Date,
  locale: Locale
): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const localeCode = locale === 'th' ? 'th-TH' : 'en-US';
  
  return new Intl.DateTimeFormat(localeCode, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(d);
}

/**
 * Format date with full month name
 */
export function formatDateLong(
  date: string | Date,
  locale: Locale
): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const localeCode = locale === 'th' ? 'th-TH' : 'en-US';
  
  return new Intl.DateTimeFormat(localeCode, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(d);
}

/**
 * Format date for chart axis
 */
export function formatDateShort(
  date: string | Date,
  locale: Locale
): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const localeCode = locale === 'th' ? 'th-TH' : 'en-US';
  
  return new Intl.DateTimeFormat(localeCode, {
    day: 'numeric',
    month: 'short',
  }).format(d);
}

/**
 * Format timestamp for "last updated" display
 */
export function formatLastUpdated(
  timestamp: string | Date,
  locale: Locale
): string {
  const d = typeof timestamp === 'string' ? new Date(timestamp) : timestamp;
  const localeCode = locale === 'th' ? 'th-TH' : 'en-US';
  
  return new Intl.DateTimeFormat(localeCode, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

// ============ Utility Functions ============

/**
 * Calculate percentage change between two values
 */
export function calculatePercentChange(
  current: number,
  previous: number
): number {
  if (previous === 0) return 0;
  return ((current - previous) / previous) * 100;
 }

/**
 * Calculate price changes from an array of global oil data
 */
export function calculatePriceChanges(
  data: Array<{
    date: string;
    brent: number | null;
    wti: number | null;
    mopsDiesel: number | null;
    thbUsd: number;
  }>
): {
  brentChange: number;
  wtiChange: number;
  mopsChange: number;
} {
  if (data.length < 2) {
    return { brentChange: 0, wtiChange: 0, mopsChange: 0 };
  }

  const first = data[0];
  const last = data[data.length - 1];

  const calcChange = (current: number | null, previous: number | null): number => {
    if (!current || !previous || previous === 0) return 0;
    return ((current - previous) / previous) * 100;
  };

  return {
    brentChange: calcChange(last.brent, first.brent),
    wtiChange: calcChange(last.wti, first.wti),
    mopsChange: calcChange(last.mopsDiesel, first.mopsDiesel),
  };
}

/**
 * Get trend direction from percentage change
 */
export function getTrendDirection(
  change: number
): 'up' | 'down' | 'neutral' {
  if (change > 0.5) return 'up';
  if (change < -0.5) return 'down';
  return 'neutral';
}

/**
 * Get color class for trend
 */
export function getTrendColorClass(
  change: number,
  inverse: boolean = false
): string {
  const isPositive = change > 0;
  const effectivePositive = inverse ? !isPositive : isPositive;
  
  if (Math.abs(change) < 0.5) return 'text-gray-500';
  return effectivePositive ? 'text-green-600' : 'text-red-600';
}

/**
 * Format exchange rate
 */
export function formatExchangeRate(
  value: number,
  locale: Locale
): string {
  const localeCode = locale === 'th' ? 'th-TH' : 'en-US';
  
  return `${new Intl.NumberFormat(localeCode, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)} THB/USD`;
}

/**
 * Truncate text with ellipsis
 */
export function truncateText(
  text: string,
  maxLength: number
): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 3)}...`;
}

/**
 * Generate a unique ID
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

// ============ Chart Data Transformations ============

/**
 * Transform oil data for Recharts
 */
export function transformOilDataForChart(
  data: Array<{
    date: string;
    brent: number | null;
    wti: number | null;
    mopsDiesel: number | null;
  }>
): Array<{
  date: string;
  brent: number;
  wti: number;
  mopsDiesel: number;
}> {
  return data
    .filter((d) => d.brent !== null || d.wti !== null || d.mopsDiesel !== null)
    .map((d) => ({
      date: d.date,
      brent: d.brent ?? 0,
      wti: d.wti ?? 0,
      mopsDiesel: d.mopsDiesel ?? 0,
    }));
}

/**
 * Transform fuel structure for stacked bar chart
 */
export function transformStructureForChart(
  structure: {
    exRefinery: number;
    exciseTax: number;
    municipalTax: number;
    conservationFund: number;
    vat: number;
    marketingMargin: number;
    oilFundSubsidy: number;
  },
  labels: Record<string, string>
): Array<{ name: string; value: number; fill: string }> {
  return [
    {
      name: labels.exRefinery,
      value: structure.exRefinery,
      fill: '#3B82F6',
    },
    {
      name: labels.exciseTax,
      value: structure.exciseTax,
      fill: '#EF4444',
    },
    {
      name: labels.municipalTax,
      value: structure.municipalTax,
      fill: '#F97316',
    },
    {
      name: labels.conservationFund,
      value: structure.conservationFund,
      fill: '#22C55E',
    },
    {
      name: labels.oilFund,
      value: structure.oilFundSubsidy,
      fill: '#A855F7',
    },
    {
      name: labels.vat,
      value: structure.vat,
      fill: '#EAB308',
    },
    {
      name: labels.marketingMargin,
      value: structure.marketingMargin,
      fill: '#6B7280',
    },
  ];
}
