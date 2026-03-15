# Thai Oil Price Dashboard - Implementation Plan

## Executive Summary

This document outlines the implementation plan for the **Thai Oil Price Dashboard**, a fully static Next.js website displaying global oil prices and Thai retail fuel prices with structure breakdowns. The project follows the specifications defined in `PRD.md`.

---

## 1. Architecture Overview

```mermaid
flowchart TB
    subgraph BuildTime[BUILD TIME]
        PTT[PTT OR SOAP API]
        EIA[EIA API]
        YF[Yahoo Finance]
        EPPO[EPPO Website]
        OFFO[OFFO Fund Data]
        
        FD[fetch-data.ts]
        
        PTT --> FD
        EIA --> FD
        YF --> FD
        EPPO --> FD
        OFFO --> FD
        
        FD --> DJ[/data/*.json]
        DJ --> NB[Next.js Build]
        NB --> OUT[/out - Static Files]
    end
    
    subgraph Runtime[RUNTIME]
        VCDN[Vercel CDN]
        BR[Browser]
    end
    
    OUT --> VCDN
    VCDN --> BR
```

**Key Principle:** The browser never calls external APIs. All data is fetched at build time and served as static JSON files.

---

## 2. Technology Stack

| Layer | Technology | Version |
|-------|------------|---------|
| Framework | Next.js | 14.x |
| Language | TypeScript | 5.x |
| Charts | Recharts | 2.x |
| Styling | Tailwind CSS | 3.x |
| i18n | next-intl | 3.x |
| HTTP Client | axios | 1.x |
| XML Parser | fast-xml-parser | 4.x |
| Testing | Vitest + React Testing Library | 1.x |
| Linting | ESLint + Prettier | Latest |

---

## 3. Project Structure

```
thai-oil-dashboard/
├── README.md
├── LICENSE                          # MIT
├── vercel.json
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
├── vitest.config.ts
├── package.json
│
├── /data/                           # Build-time data
│   ├── prices.json                  # Global + Thai retail prices
│   ├── structure.json               # Price structure breakdown
│   └── fund.json                    # Oil Fund status
│
├── /scripts/
│   ├── fetch-data.ts                # Main orchestrator
│   ├── fetch-ptt.ts                 # PTT OR SOAP client
│   ├── fetch-global.ts              # Brent/WTI/MOPS fetcher
│   └── fetch-fund.ts                # OFFO fund status
│
├── /src/
│   ├── /app/
│   │   ├── layout.tsx
│   │   ├── page.tsx                 # Main dashboard
│   │   └── /about/
│   │       └── page.tsx
│   │
│   ├── /components/
│   │   ├── Layout.tsx
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   ├── StatCard.tsx
│   │   ├── StatCardRow.tsx
│   │   ├── GlobalPriceChart.tsx
│   │   ├── FuelBreakdownChart.tsx
│   │   ├── OilFundPanel.tsx
│   │   ├── CrisisAlert.tsx
│   │   ├── LanguageToggle.tsx
│   │   └── Section.tsx
│   │
│   ├── /lib/
│   │   ├── types.ts                 # TypeScript interfaces
│   │   └── formatters.ts            # Number/date utilities
│   │
│   └── /messages/
│       ├── th.json                  # Thai translations
│       └── en.json                  # English translations
│
├── /public/
│   └── favicon.svg
│
└── /.github/
    └── /workflows/
        ├── ci.yml
        └── update-data.yml
```

---

## 4. Implementation Phases

### Phase 1: Project Foundation

#### 1.1 Configuration Files

| File | Purpose |
|------|---------|
| `package.json` | Dependencies and scripts |
| `tsconfig.json` | TypeScript configuration |
| `next.config.js` | Next.js static export config |
| `tailwind.config.ts` | Tailwind CSS with custom theme |
| `vercel.json` | Vercel deployment settings |
| `vitest.config.ts` | Test configuration |
| `.eslintrc.json` | Linting rules |
| `.prettierrc` | Code formatting |

#### 1.2 Key Configuration Details

**next.config.js:**
- Enable static export with `output: export`
- Disable image optimization for static hosting
- Configure trailing slashes for clean URLs

**tailwind.config.ts:**
- Custom color palette for fuel types
- Responsive breakpoints
- Dark mode support via class strategy

---

### Phase 2: Data Layer

#### 2.1 TypeScript Interfaces

```typescript
// Core data types based on PRD schema
interface PriceMeta {
  buildDate: string;
  buildTimestamp: string;
  sources: string[];
}

interface GlobalOilEntry {
  date: string;
  brent: number;
  wti: number;
  mopsDiesel: number;
  thbUsd: number;
}

interface FuelPrice {
  id: string;
  name_th: string;
  name_en: string;
  price: number;
  unit: string;
}

interface PriceStructure {
  exRefinery: number;
  exciseTax: number;
  municipalTax: number;
  conservationFund: number;
  vat: number;
  marketingMargin: number;
  oilFundSubsidy: number;
}

interface FundData {
  meta: { date: string; source: string };
  netBalance: number;
  oilAccount: number;
  lpgAccount: number;
  dailySubsidy: {
    diesel: number;
    total: number;
  };
  alert: boolean;
}
```

#### 2.2 Data Fetch Scripts

| Script | API/Source | Output |
|--------|------------|--------|
| `fetch-ptt.ts` | PTT OR SOAP API | Thai retail prices |
| `fetch-global.ts` | EIA + Yahoo Finance | Brent/WTI/MOPS 30-day history |
| `fetch-fund.ts` | Manual/Scrape OFFO | Oil fund balance |
| `fetch-data.ts` | Orchestrator | All JSON files |

**PTT SOAP Request Format:**
```xml
<soap12:Envelope xmlns:soap12="http://www.w3.org/2003/05/soap-envelope">
  <soap12:Body>
    <GetOilPrice xmlns="http://www.pttor.com">
      <Language>th</Language>
      <DD>14</DD>
      <MM>03</MM>
      <YYYY>2026</YYYY>
    </GetOilPrice>
  </soap12:Body>
</soap12:Envelope>
```

---

### Phase 3: UI Components

#### 3.1 Component Hierarchy

```mermaid
graph TD
    Layout --> Header
    Layout --> CrisisAlert
    Layout --> Main
    Layout --> Footer
    
    Header --> Logo
    Header --> LanguageToggle
    Header --> LastUpdated
    
    Main --> StatCardRow
    Main --> GlobalPriceSection
    Main --> FuelBreakdownSection
    Main --> OilFundPanel
    
    StatCardRow --> StatCard1[Brent StatCard]
    StatCardRow --> StatCard2[MOPS StatCard]
    StatCardRow --> StatCard3[Fund StatCard]
    StatCardRow --> StatCard4[FX StatCard]
    
    GlobalPriceSection --> GlobalPriceChart
    FuelBreakdownSection --> FuelBreakdownChart1[Gasohol 95]
    FuelBreakdownSection --> FuelBreakdownChart2[Diesel B7]
```

#### 3.2 Component Specifications

| Component | Props | Features |
|-----------|-------|----------|
| `StatCard` | `id, label, value, change, unit, locale` | % change indicator, color coding |
| `GlobalPriceChart` | `data, events, locale` | Recharts LineChart, tooltips, event markers |
| `FuelBreakdownChart` | `fuel, structure, locale` | Recharts stacked BarChart, segment labels |
| `OilFundPanel` | `data, locale` | Balance cards, burn rate, alert badge |
| `CrisisAlert` | `message, type` | Conditional banner, dismissible |
| `LanguageToggle` | None | TH/EN toggle, persisted to localStorage |

---

### Phase 4: Internationalization

#### 4.1 Translation Keys Structure

```json
{
  "common": {
    "lastUpdated": "ข้อมูล ณ วันที่ {date}",
    "disclaimer": "ข้อมูลต้องการการปรับปรุงใหม่เพื่ออัพเดท"
  },
  "stats": {
    "brent": "เบรนท์ ครูด",
    "mops": "MOPS ดีเซล",
    "fund": "กองทุนน้ำมันฯ",
    "fx": "อัตราแลกเปลี่ยน"
  },
  "chart": {
    "globalTitle": "ราคาน้ำมันโลก",
    "structureTitle": "โครงสร้างราคาน้ำมันไทย"
  },
  "structure": {
    "exRefinery": "ราคาหน้าโรงกลั่น",
    "exciseTax": "ภาษีสรรพสามิต",
    "municipalTax": "ภาษีเทศบาล",
    "conservationFund": "กองทุนอนุรักษ์พลังงาน",
    "vat": "ภาษีมูลค่าเพิ่ม",
    "marketingMargin": "ค่าการตลาด",
    "oilFund": "กองทุนน้ำมันเชื้อเพลิง"
  }
}
```

---

### Phase 5: Charts Implementation

#### 5.1 Global Price Chart

- **Type:** LineChart with multiple series
- **Data:** 30-day history of Brent and MOPS Diesel
- **Features:**
  - Interactive tooltip with date and values
  - Event markers for crisis/policy annotations
  - Responsive container
  - Legend with toggle

#### 5.2 Fuel Breakdown Chart

- **Type:** Stacked BarChart
- **Segments:**
  1. Ex-Refinery Price
  2. Excise Tax
  3. Municipal Tax
  4. Conservation Fund
  5. Oil Fund Subsidy/Collection
  6. VAT
  7. Marketing Margin

- **Color Palette:**
  ```typescript
  const segmentColors = {
    exRefinery: '#3B82F6',      // blue
    exciseTax: '#EF4444',        // red
    municipalTax: '#F97316',     // orange
    conservationFund: '#22C55E', // green
    oilFund: '#A855F7',          // purple
    vat: '#EAB308',              // yellow
    marketingMargin: '#6B7280'   // gray
  };
  ```

---

### Phase 6: Deployment Configuration

#### 6.1 Vercel Settings

```json
{
  "buildCommand": "npm run fetch-data && next build",
  "outputDirectory": ".next",
  "framework": "nextjs",
  "headers": [
    {
      "source": "/data/(.*)",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=3600" },
        { "key": "Access-Control-Allow-Origin", "value": "*" }
      ]
    }
  ]
}
```

#### 6.2 GitHub Actions Workflows

**ci.yml:**
- Trigger: Pull requests
- Steps: Lint, Test, Build

**update-data.yml:**
- Trigger: Scheduled daily at 08:00 ICT
- Steps: Fetch data, Commit changes, Trigger Vercel deploy

---

## 5. Non-Functional Requirements Checklist

| Requirement | Target | Implementation |
|-------------|--------|----------------|
| Lighthouse Performance | ≥ 90 | Static export, optimized images, code splitting |
| Bundle Size | < 250 KB gzipped | Tree shaking, dynamic imports |
| Mobile Responsive | 375px+ | Tailwind responsive utilities |
| Accessibility | WCAG 2.1 AA | ARIA labels, keyboard navigation, contrast |
| FCP | < 1.5s on 4G | Static HTML, minimal JS |
| Build Time | < 2 minutes | Efficient data fetch, cached builds |

---

## 6. Testing Strategy

### 6.1 Unit Tests

| Test File | Coverage |
|-----------|----------|
| `formatters.test.ts` | Number/date formatting functions |
| `types.test.ts` | Type guards and validators |
| `StatCard.test.tsx` | Component rendering, prop handling |
| `GlobalPriceChart.test.tsx` | Chart data transformation |

### 6.2 Integration Tests

- Data fetch script end-to-end
- Build process verification
- i18n key coverage

---

## 7. File Creation Order

The implementation should proceed in this order:

1. **Foundation Files**
   - `package.json`
   - `tsconfig.json`
   - `next.config.js`
   - `tailwind.config.ts`
   - `vercel.json`
   - `.eslintrc.json`
   - `.prettierrc`
   - `vitest.config.ts`

2. **Type Definitions**
   - `src/lib/types.ts`
   - `src/lib/formatters.ts`

3. **Sample Data Files**
   - `data/prices.json`
   - `data/structure.json`
   - `data/fund.json`

4. **Data Fetch Scripts**
   - `scripts/fetch-ptt.ts`
   - `scripts/fetch-global.ts`
   - `scripts/fetch-fund.ts`
   - `scripts/fetch-data.ts`

5. **i18n Files**
   - `src/messages/th.json`
   - `src/messages/en.json`

6. **Core Components**
   - `src/components/Layout.tsx`
   - `src/components/Header.tsx`
   - `src/components/Footer.tsx`
   - `src/components/Section.tsx`

7. **Feature Components**
   - `src/components/StatCard.tsx`
   - `src/components/StatCardRow.tsx`
   - `src/components/GlobalPriceChart.tsx`
   - `src/components/FuelBreakdownChart.tsx`
   - `src/components/OilFundPanel.tsx`
   - `src/components/CrisisAlert.tsx`
   - `src/components/LanguageToggle.tsx`

8. **Pages**
   - `src/app/layout.tsx`
   - `src/app/page.tsx`
   - `src/app/about/page.tsx`

9. **CI/CD**
   - `.github/workflows/ci.yml`
   - `.github/workflows/update-data.yml`

10. **Documentation**
    - `README.md`
    - `LICENSE`
    - `public/favicon.svg`

---

## 8. Acceptance Criteria

### Functional Requirements

- [ ] FR-01: Global price line chart displays 30-day Brent/MOPS trends
- [ ] FR-02: Thai retail price stacked bar chart shows structure breakdown
- [ ] FR-03: KPI stat cards display latest prices with % change
- [ ] FR-04: Oil Fund status panel shows balance and burn rate
- [ ] FR-05: Language toggle switches TH/EN and persists preference
- [ ] FR-06: Last updated timestamp displays build date
- [ ] FR-07: JSON data files are downloadable

### Non-Functional Requirements

- [ ] Lighthouse score ≥ 90
- [ ] Bundle size < 250 KB gzipped
- [ ] Mobile responsive at 375px
- [ ] WCAG 2.1 AA compliant
- [ ] FCP < 1.5s on 4G
- [ ] Zero browser API calls
- [ ] Build time < 2 minutes

---

## 9. Risk Mitigation

| Risk | Mitigation |
|------|------------|
| PTT API changes | Version lock API response parser, add validation |
| EIA rate limits | Add optional API key support, implement retry logic |
| EPPO site structure changes | Make scraper defensive, fallback to manual JSON |
| Vercel build timeout | Optimize fetch scripts, add caching |
| Missing translations | Add translation key validator in CI |

---

## 10. Next Steps

1. Review this implementation plan
2. Approve or request modifications
3. Switch to Code mode to begin implementation
4. Follow the file creation order in Section 7

---

*This plan is based on PRD.md v1.0.0 specifications.*
