// ============================================
// Thai Oil Price Dashboard - Type Definitions
// ============================================

// ============ Meta Types ============

export interface BuildMeta {
  buildDate: string; // ISO date string "YYYY-MM-DD"
  buildTimestamp: string; // ISO timestamp
  sources: string[];
}

export interface DataMeta {
  date: string;
  source: string;
  note_th?: string;
  note_en?: string;
}

// ============ Global Oil Price Types ============

export interface GlobalOilEntry {
  date: string; // ISO date "YYYY-MM-DD"
  brent: number | null; // USD/bbl
  wti: number | null; // USD/bbl
  mopsDiesel: number | null; // USD/bbl (MOPS diesel crack)
  thbUsd: number; // THB/USD reference rate
}

export interface PriceEvent {
  date: string;
  label_th: string;
  label_en: string;
  type: 'crisis' | 'policy' | 'info';
}

// ============ Thai Retail Price History Types ============

export interface ThaiRetailEntry {
  date: string; // ISO date "YYYY-MM-DD"
  gasohol95: number; // THB/L retail price
  dieselB7: number; // THB/L retail price
}

// ============ Thai Retail Price Types ============

export interface FuelPrice {
  id: string;
  name_th: string;
  name_en: string;
  price: number; // THB/L retail
  unit: string;
}

export interface LatestRetail {
  date: string;
  source: string;
  fuels: FuelPrice[];
}

// ============ Price Structure Types ============

export interface PriceStructure {
  exRefinery: number; // ราคาหน้าโรงกลั่น
  exciseTax: number; // ภาษีสรรพสามิต
  municipalTax: number; // ภาษีเทศบาล (10% of excise)
  conservationFund: number; // กองทุนอนุรักษ์พลังงาน
  vat: number; // VAT 7%
  marketingMargin: number; // ค่าการตลาด
  oilFundSubsidy: number; // กองทุนน้ำมันฯ (negative = subsidy)
}

export interface FuelStructure {
  id: string;
  name_th: string;
  name_en: string;
  retailPrice: number;
  structure: PriceStructure;
}

// ============ Oil Fund Types ============

export interface DailySubsidy {
  diesel: number; // THB/day
  total: number; // THB/day (all fuels)
}

export interface FundData {
  meta: DataMeta;
  netBalance: number; // THB
  oilAccount: number; // THB
  lpgAccount: number; // THB
  dailySubsidy: DailySubsidy;
  alert: boolean; // triggers CrisisAlert component
}

// ============ Data File Types ============

export interface PricesJson {
  meta: BuildMeta;
  globalOil: GlobalOilEntry[];
  events: PriceEvent[];
  latestRetail: LatestRetail;
  thaiRetailHistory?: ThaiRetailEntry[]; // 30-day Thai retail price history
}

export interface StructureJson {
  meta: DataMeta;
  fuels: FuelStructure[];
}

// ============ Component Props Types ============

export interface StatCardProps {
  id: string;
  label: string;
  value: number | string;
  change?: number; // percentage change
  unit?: string;
  locale: 'th' | 'en';
  trend?: 'up' | 'down' | 'neutral';
}

export interface GlobalPriceChartProps {
  data: GlobalOilEntry[];
  events: PriceEvent[];
  locale: 'th' | 'en';
}

export interface FuelBreakdownChartProps {
  fuel: FuelStructure;
  locale: 'th' | 'en';
}

export interface OilFundPanelProps {
  data: FundData;
  locale: 'th' | 'en';
}

export interface CrisisAlertProps {
  message_th: string;
  message_en: string;
  type: 'crisis' | 'policy' | 'warning';
  locale: 'th' | 'en';
  onDismiss?: () => void;
}

// ============ i18n Types ============

export type Locale = 'th' | 'en';

export interface Messages {
  common: {
    lastUpdated: string;
    disclaimer: string;
    loading: string;
    error: string;
  };
  nav: {
    home: string;
    about: string;
  };
  stats: {
    brent: string;
    mops: string;
    fund: string;
    fx: string;
    changeUp: string;
    changeDown: string;
  };
  chart: {
    globalTitle: string;
    structureTitle: string;
    date: string;
    price: string;
    brent: string;
    wti: string;
    mops: string;
  };
  structure: {
    exRefinery: string;
    exciseTax: string;
    municipalTax: string;
    conservationFund: string;
    vat: string;
    marketingMargin: string;
    oilFund: string;
    retailPrice: string;
  };
  fund: {
    title: string;
    netBalance: string;
    oilAccount: string;
    lpgAccount: string;
    dailySubsidy: string;
    diesel: string;
    total: string;
    alertTitle: string;
    alertMessage: string;
  };
  about: {
    title: string;
    description: string;
    dataSources: string;
    license: string;
  };
  footer: {
    disclaimer: string;
    sources: string;
    github: string;
  };
}

// ============ Utility Types ============

export type SegmentKey = keyof PriceStructure;

export interface ChartDataPoint {
  date: string;
  brent: number;
  wti: number;
  mopsDiesel: number;
}

export interface StackedBarData {
  name: string;
  value: number;
  fill: string;
}

// ============ API Response Types (for fetch scripts) ============

export interface PTTOilPriceResponse {
  xmlns?: string;
  OilPrice: Array<{
    OilType: string;
    Price: string;
    Unit: string;
    Date: string;
  }>;
}

export interface EIAResponse {
  response: {
    data: Array<{
      period: string;
      value: string;
    }>;
  };
}

export interface YahooFinanceResponse {
  chart: {
    result: Array<{
      meta: {
        regularMarketPrice: number;
      };
      timestamp: number[];
      indicators: {
        quote: Array<{
          close: number[];
        }>;
      };
    }>;
  };
}
