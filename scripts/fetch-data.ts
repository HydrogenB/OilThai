/**
 * Main Data Fetch Orchestrator
 * Runs all data fetch scripts and writes to /data/*.json files
 * 
 * Usage: npm run fetch-data
 */

import fs from 'fs';
import path from 'path';
import { fetchPTTPricesWithFallback } from './fetch-ptt';
import { fetchGlobalOilPrices, calculatePriceChange } from './fetch-global';
import { fetchFundStatus } from './fetch-fund';
import type { PricesJson, StructureJson, FundData, PriceEvent } from '../src/lib/types';

// Configuration
const DATA_DIR = path.join(process.cwd(), 'data');
const PRICES_FILE = path.join(DATA_DIR, 'prices.json');
const STRUCTURE_FILE = path.join(DATA_DIR, 'structure.json');
const FUND_FILE = path.join(DATA_DIR, 'fund.json');

// Sample events (in production, these would be fetched from a news API or manually updated)
const SAMPLE_EVENTS: PriceEvent[] = [];

/**
 * Ensure data directory exists
 */
function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    console.log(`Created data directory: ${DATA_DIR}`);
  }
}

/**
 * Read existing JSON file or return null
 */
function readExistingFile<T>(filePath: string): T | null {
  try {
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(content) as T;
    }
  } catch (error) {
    console.warn(`Could not read ${filePath}:`, error);
  }
  return null;
}

/**
 * Write JSON file with pretty formatting
 */
function writeJsonFile<T>(filePath: string, data: T): void {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  console.log(`✓ Wrote ${filePath}`);
}

/**
 * Build prices.json from fetched data
 */
async function buildPricesJson(eiaApiKey?: string): Promise<PricesJson> {
  console.log('\n📊 Building prices.json...');

  // Fetch all data in parallel
  const [pttPrices, globalOil] = await Promise.all([
    fetchPTTPricesWithFallback(),
    fetchGlobalOilPrices(eiaApiKey),
  ]);

  // Get existing structure to preserve events
  const existingPrices = readExistingFile<PricesJson>(PRICES_FILE);
  const events = existingPrices?.events || SAMPLE_EVENTS;

  // Build the prices JSON
  const pricesJson: PricesJson = {
    meta: {
      buildDate: new Date().toISOString().split('T')[0],
      buildTimestamp: new Date().toISOString(),
      sources: ['PTT OR SOAP API', 'EIA', 'Yahoo Finance'],
    },
    globalOil,
    events,
    latestRetail: pttPrices || {
      date: new Date().toISOString().split('T')[0],
      source: 'Sample Data',
      fuels: [],
    },
  };

  // Log summary
  console.log(`  - Global oil data points: ${globalOil.length}`);
  console.log(`  - Thai retail fuels: ${pricesJson.latestRetail.fuels.length}`);
  console.log(`  - Events: ${events.length}`);

  // Calculate and log price changes
  const changes = calculatePriceChange(globalOil);
  console.log(`  - Brent change: ${changes.brentChange.toFixed(2)}%`);
  console.log(`  - WTI change: ${changes.wtiChange.toFixed(2)}%`);
  console.log(`  - MOPS change: ${changes.mopsChange.toFixed(2)}%`);

  return pricesJson;
}

/**
 * Build structure.json
 * Note: EPPO structure data is typically updated manually
 */
async function buildStructureJson(): Promise<StructureJson> {
  console.log('\n📈 Building structure.json...');

  // Read existing structure to preserve manual data
  const existingStructure = readExistingFile<StructureJson>(STRUCTURE_FILE);

  if (existingStructure) {
    console.log('  - Using existing structure data (update manually if needed)');
    return {
      ...existingStructure,
      meta: {
        ...existingStructure.meta,
        date: new Date().toISOString().split('T')[0],
      },
    };
  }

  // Return minimal structure if no existing data
  console.log('  - No existing structure data, creating minimal structure');
  return {
    meta: {
      date: new Date().toISOString().split('T')[0],
      source: 'EPPO (สนพ.)',
      note_th: 'ค่าประมาณการอ้างอิง - กรุณาอัพเดทด้วยตนเอง',
      note_en: 'Estimated reference values - please update manually',
    },
    fuels: [],
  };
}

/**
 * Build fund.json
 */
async function buildFundJson(): Promise<FundData> {
  console.log('\n💰 Building fund.json...');

  const fundData = await fetchFundStatus();

  console.log(`  - Net balance: ${fundData.netBalance.toLocaleString()} THB`);
  console.log(`  - Daily subsidy: ${fundData.dailySubsidy.total.toLocaleString()} THB/day`);
  console.log(`  - Alert status: ${fundData.alert ? '⚠️ ACTIVE' : '✓ Normal'}`);

  return fundData;
}

/**
 * Main orchestrator function
 */
async function main(): Promise<void> {
  console.log('🚀 Starting data fetch...');
  console.log(`📅 Build time: ${new Date().toISOString()}`);

  // Ensure data directory exists
  ensureDataDir();

  // Get EIA API key from environment
  const eiaApiKey = process.env.EIA_API_KEY;

  // Build all data files
  const [pricesJson, structureJson, fundJson] = await Promise.all([
    buildPricesJson(eiaApiKey),
    buildStructureJson(),
    buildFundJson(),
  ]);

  // Write all files
  console.log('\n💾 Writing data files...');
  writeJsonFile(PRICES_FILE, pricesJson);
  writeJsonFile(STRUCTURE_FILE, structureJson);
  writeJsonFile(FUND_FILE, fundJson);

  console.log('\n✅ Data fetch complete!');
  console.log('\n📝 Next steps:');
  console.log('   1. Review the generated files in /data/');
  console.log('   2. Update structure.json manually if needed (EPPO data)');
  console.log('   3. Run `npm run build` to build the static site');
  console.log('   4. Deploy to Vercel with `vercel --prod`');
}

// Run the script
main().catch((error) => {
  console.error('❌ Data fetch failed:', error);
  process.exit(1);
});

export { main as fetchData };
