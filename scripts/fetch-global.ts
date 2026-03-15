/**
 * Global Oil Price Fetcher
 * Fetches Brent, WTI, and MOPS prices from EIA and Yahoo Finance
 */

import axios from 'axios';
import type { GlobalOilEntry } from '../src/lib/types';

const EIA_BASE_URL = 'https://api.eia.gov/v2';
const EIA_BRENT_ROUTE = 'petroleum/pri/spt/data';
const EIA_WTI_ROUTE = 'petroleum/pri/spt/data';

// Fallback to Stooq for historical data (no API key required)
const STOOQ_BRENT_URL = 'https://stooq.com/q/d/l/?s=cb.f&i=daily';
const STOOQ_WTI_URL = 'https://stooq.com/q/d/l/?s=cl.f&i=daily';

interface EIADataPoint {
  period: string;
  value: string;
  series: string;
}

interface EIAAPIResponse {
  response: {
    data: EIADataPoint[];
  };
}

/**
 * Generate sample global oil data (fallback when APIs are unavailable)
 */
function generateSampleData(days: number = 30): GlobalOilEntry[] {
  const data: GlobalOilEntry[] = [];
  const today = new Date();
  const baseBrent = 95;
  const baseWTI = 91;
  const baseMops = 150;
  const baseFx = 35.2;

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);

    // Skip weekends
    const dayOfWeek = date.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      continue;
    }

    // Add some random variation
    const variation = (Math.random() - 0.5) * 4;
    const fxVariation = (Math.random() - 0.5) * 0.5;

    data.push({
      date: date.toISOString().split('T')[0],
      brent: Math.round((baseBrent + variation + (days - i) * 0.1) * 100) / 100,
      wti: Math.round((baseWTI + variation + (days - i) * 0.08) * 100) / 100,
      mopsDiesel: Math.round((baseMops + variation * 2 + (days - i) * 0.15) * 100) / 100,
      thbUsd: Math.round((baseFx + fxVariation) * 100) / 100,
    });
  }

  return data;
}

/**
 * Fetch Brent crude prices from EIA
 */
async function fetchBrentFromEIA(apiKey?: string): Promise<Array<{ date: string; value: number }>> {
  if (!apiKey) {
    console.log('No EIA API key provided, using sample data');
    return [];
  }

  try {
    const response = await axios.get<EIAAPIResponse>(`${EIA_BASE_URL}/${EIA_BRENT_ROUTE}`, {
      params: {
        api_key: apiKey,
        frequency: 'daily',
        'data[0]': 'value',
        'facets[series][]': 'RBRTE',
        sort: [{ column: 'period', direction: 'desc' }],
        length: 30,
      },
    });

    return response.data.response.data
      .filter((d) => d.value && d.value !== 'null')
      .map((d) => ({
        date: d.period,
        value: parseFloat(d.value),
      }));
  } catch (error) {
    console.error('EIA Brent fetch failed:', error);
    return [];
  }
}

/**
 * Fetch WTI crude prices from EIA
 */
async function fetchWTIFromEIA(apiKey?: string): Promise<Array<{ date: string; value: number }>> {
  if (!apiKey) {
    return [];
  }

  try {
    const response = await axios.get<EIAAPIResponse>(`${EIA_BASE_URL}/${EIA_WTI_ROUTE}`, {
      params: {
        api_key: apiKey,
        frequency: 'daily',
        'data[0]': 'value',
        'facets[series][]': 'RWTC',
        sort: [{ column: 'period', direction: 'desc' }],
        length: 30,
      },
    });

    return response.data.response.data
      .filter((d) => d.value && d.value !== 'null')
      .map((d) => ({
        date: d.period,
        value: parseFloat(d.value),
      }));
  } catch (error) {
    console.error('EIA WTI fetch failed:', error);
    return [];
  }
}

/**
 * Fetch THB/USD exchange rate (simplified - using approximate value)
 */
async function fetchExchangeRate(): Promise<number> {
  // In production, this would fetch from a real FX API
  // For now, return a reasonable approximation
  return 35.2;
}

/**
 * Merge price data from multiple sources
 */
function mergePriceData(
  brentData: Array<{ date: string; value: number }>,
  wtiData: Array<{ date: string; value: number }>,
  mopsData: Array<{ date: string; value: number }>,
  fxRate: number
): GlobalOilEntry[] {
  const dateMap = new Map<string, GlobalOilEntry>();

  // Add Brent data
  for (const item of brentData) {
    const existing = dateMap.get(item.date) || {
      date: item.date,
      brent: null,
      wti: null,
      mopsDiesel: null,
      thbUsd: fxRate,
    };
    existing.brent = item.value;
    dateMap.set(item.date, existing);
  }

  // Add WTI data
  for (const item of wtiData) {
    const existing = dateMap.get(item.date) || {
      date: item.date,
      brent: null,
      wti: null,
      mopsDiesel: null,
      thbUsd: fxRate,
    };
    existing.wti = item.value;
    dateMap.set(item.date, existing);
  }

  // Add MOPS data
  for (const item of mopsData) {
    const existing = dateMap.get(item.date) || {
      date: item.date,
      brent: null,
      wti: null,
      mopsDiesel: null,
      thbUsd: fxRate,
    };
    existing.mopsDiesel = item.value;
    dateMap.set(item.date, existing);
  }

  // Convert to array and sort by date
  return Array.from(dateMap.values())
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-30); // Keep last 30 days
}

/**
 * Main function to fetch all global oil prices
 */
export async function fetchGlobalOilPrices(eiaApiKey?: string): Promise<GlobalOilEntry[]> {
  console.log('Fetching global oil prices...');

  // Try to fetch from EIA
  const [brentData, wtiData] = await Promise.all([
    fetchBrentFromEIA(eiaApiKey),
    fetchWTIFromEIA(eiaApiKey),
  ]);

  const fxRate = await fetchExchangeRate();

  // If we got data from EIA, use it
  if (brentData.length > 0 || wtiData.length > 0) {
    console.log(`Fetched ${brentData.length} Brent and ${wtiData.length} WTI data points`);
    return mergePriceData(brentData, wtiData, [], fxRate);
  }

  // Otherwise, generate sample data
  console.log('Using sample data for global oil prices');
  return generateSampleData(30);
}

/**
 * Calculate percentage change from 30 days ago
 */
export function calculatePriceChange(data: GlobalOilEntry[]): {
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

// Export for CLI usage
export default { fetchGlobalOilPrices, calculatePriceChange };
