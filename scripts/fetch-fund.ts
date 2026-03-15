/**
 * Oil Fund Status Fetcher
 * Fetches Oil Stabilization Fund (กองทุนน้ำมันเชื้อเพลิง) status from OFFO
 * 
 * Note: OFFO does not provide a public API, so this module provides
 * a structure for manual updates or web scraping.
 */

import type { FundData } from '../src/lib/types';

/**
 * Default sample fund data
 * In production, this would be fetched from OFFO or manually updated
 */
const DEFAULT_FUND_DATA: FundData = {
  meta: {
    date: new Date().toISOString().split('T')[0],
    source: 'OFFO (สำนักงานกองทุนน้ำมันเชื้อเพลิง)',
  },
  netBalance: -786000000,
  oilAccount: 36949000000,
  lpgAccount: -37735000000,
  dailySubsidy: {
    diesel: 1445000000,
    total: 1758000000,
  },
  alert: true,
};

/**
 * Fetch Oil Fund status
 * 
 * Since OFFO doesn't provide a public API, this function:
 * 1. Returns sample data by default
 * 2. Can be extended to scrape the OFFO website
 * 3. Can read from a manually updated JSON file
 */
export async function fetchFundStatus(): Promise<FundData> {
  console.log('Fetching Oil Fund status...');

  // In production, you would:
  // 1. Scrape https://www.offo.or.th for the latest data
  // 2. Or read from a manually updated file
  // 3. Or integrate with an internal API if available

  // For now, return sample data with updated date
  return {
    ...DEFAULT_FUND_DATA,
    meta: {
      date: new Date().toISOString().split('T')[0],
      source: 'OFFO (สำนักงานกองทุนน้ำมันเชื้อเพลิง)',
    },
  };
}

/**
 * Calculate if fund is in alert state
 */
export function calculateAlertStatus(fundData: FundData): boolean {
  // Alert if net balance is negative
  return fundData.netBalance < 0;
}

/**
 * Format fund balance for display
 */
export function formatFundBalance(balance: number): string {
  const absBalance = Math.abs(balance);
  const sign = balance < 0 ? '-' : '';
  
  if (absBalance >= 1e9) {
    return `${sign}${(absBalance / 1e9).toFixed(2)}B`;
  }
  if (absBalance >= 1e6) {
    return `${sign}${(absBalance / 1e6).toFixed(2)}M`;
  }
  return `${sign}${absBalance.toLocaleString()}`;
}

/**
 * Update fund data with manual values
 * Use this when you have manual data entry
 */
export function createFundData(
  netBalance: number,
  oilAccount: number,
  lpgAccount: number,
  dieselSubsidy: number,
  totalSubsidy: number
): FundData {
  return {
    meta: {
      date: new Date().toISOString().split('T')[0],
      source: 'OFFO (สำนักงานกองทุนน้ำมันเชื้อเพลิง)',
    },
    netBalance,
    oilAccount,
    lpgAccount,
    dailySubsidy: {
      diesel: dieselSubsidy,
      total: totalSubsidy,
    },
    alert: netBalance < 0,
  };
}

// Export for CLI usage
export default { fetchFundStatus, calculateAlertStatus, formatFundBalance, createFundData };
