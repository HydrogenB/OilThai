# Product Requirements Document (PRD)
## Thai Oil Price Dashboard
**Version:** 1.0.0  
**Status:** Draft  
**Last Updated:** March 2026  
**License:** MIT (Open Source)

---

## Table of Contents

1. [Overview](#1-overview)
2. [Goals & Non-Goals](#2-goals--non-goals)
3. [Target Audience](#3-target-audience)
4. [Architecture Overview](#4-architecture-overview)
5. [Data Sources](#5-data-sources)
6. [Features & Requirements](#6-features--requirements)
7. [Page & Component Design](#7-page--component-design)
8. [Data Pipeline](#8-data-pipeline)
9. [Deployment (Vercel)](#9-deployment-vercel)
10. [Tech Stack](#10-tech-stack)
11. [Repository Structure](#11-repository-structure)
12. [Configuration & Environment](#12-configuration--environment)
13. [Contribution Guide](#13-contribution-guide)
14. [Roadmap](#14-roadmap)
15. [Out of Scope (v1)](#15-out-of-scope-v1)

---

## 1. Overview

**Thai Oil Price Dashboard** is a fully open-source, static website that displays:

- **Global oil prices** — Brent Crude, WTI, Dubai, MOPS (Singapore Platts) with 30-day historical trend
- **Thai retail fuel prices** — structure breakdown per liter for every fuel type sold in Thailand, sourced from PTT OR SOAP API and EPPO (สนพ.)

Because the site is **fully static** (data is baked in at build time), it requires **no backend server or database**. To refresh data, a maintainer runs the data-fetch script and re-deploys to Vercel.

This project is intended for:
- Citizens who want transparent fuel price breakdowns
- Journalists and researchers
- Developers who want to fork and build on top of it

---

## 2. Goals & Non-Goals

### ✅ Goals

| # | Goal |
|---|------|
| G1 | Display latest Thai retail fuel prices with full structure breakdown (ex-refinery, taxes, funds, marketing margin) |
| G2 | Display global benchmark oil prices (Brent, WTI, MOPS) with 30-day trend chart |
| G3 | Show Oil Fund (กองทุนน้ำมันเชื้อเพลิง) subsidy/collection status per liter |
| G4 | Support Thai and English language |
| G5 | Zero-cost hosting via Vercel free tier |
| G6 | Data update = re-deploy only (no live API calls from browser) |
| G7 | Fully open source under MIT license |

### ❌ Non-Goals (v1)

- No user accounts or authentication
- No live/real-time price streaming
- No price alert notifications
- No price prediction or ML forecasting
- No mobile app (web only, but responsive)

---

## 3. Target Audience

| Audience | Use Case |
|----------|----------|
| **General public (TH)** | Check today's fuel prices and understand why they are high/low |
| **Journalists / researchers** | Access structured data and charts for articles |
| **Policy analysts** | Monitor oil fund subsidy burden over time |
| **Developers** | Fork the project, add data sources, embed charts |
| **Contributors (open source)** | Add features, fix bugs, improve data scripts |

---

## 4. Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    BUILD TIME (local / CI)               │
│                                                         │
│  ┌──────────────┐    ┌───────────────┐                  │
│  │ PTT OR       │    │ World Oil API │                  │
│  │ SOAP API     │    │ (EIA / Yahoo  │                  │
│  │ GetOilPrice  │    │  Finance)     │                  │
│  └──────┬───────┘    └──────┬────────┘                  │
│         │                  │                            │
│         └────────┬─────────┘                            │
│                  ▼                                       │
│         ┌────────────────┐                              │
│         │  fetch-data.ts │  (Node script)               │
│         │  runs at build │                              │
│         └───────┬────────┘                              │
│                 │  writes                               │
│                 ▼                                       │
│         ┌────────────────┐                              │
│         │ /data/*.json   │  (committed to repo OR       │
│         │                │   generated at build)        │
│         └───────┬────────┘                              │
│                 │  imported by                          │
│                 ▼                                       │
│         ┌────────────────┐                              │
│         │  Next.js Build │  next build                  │
│         │  Static Export │  next export → /out          │
│         └───────┬────────┘                              │
└─────────────────┼───────────────────────────────────────┘
                  │
                  ▼
        ┌─────────────────┐
        │   Vercel CDN    │  serves static files
        │  (free tier)    │  globally
        └─────────────────┘
                  │
                  ▼
        ┌─────────────────┐
        │    Browser      │
        │  (no API calls) │
        └─────────────────┘
```

**Key principle:** The browser never calls any external API. All data is fetched at build time, stored as JSON, and served as static files.

---

## 5. Data Sources

### 5.1 Thai Retail Prices — PTT OR SOAP API

| Property | Value |
|----------|-------|
| Endpoint | `https://orapiweb.pttor.com/oilservice/OilPrice.asmx` |
| Protocol | SOAP 1.2 |
| Method | `GetOilPrice` |
| Namespace | `http://www.pttor.com` |
| Auth | None (public) |
| Frequency | Daily (business days) |

**Request parameters:**
```xml
<GetOilPrice xmlns="http://www.pttor.com">
  <Language>th</Language>  <!-- or "en" -->
  <DD>14</DD>
  <MM>03</MM>
  <YYYY>2026</YYYY>
</GetOilPrice>
```

**Expected fuel types in response:**
- เบนซิน 95 (Benzene 95)
- แก๊สโซฮอล์ 95 / 91 / E20 / E85 (Gasohol)
- ดีเซล B7 (Diesel B7)
- ดีเซลพรีเมียม (Premium Diesel)
- NGV

### 5.2 Thai Price Structure — EPPO (สนพ.)

| Property | Value |
|----------|-------|
| Source | สำนักงานนโยบายและแผนพลังงาน (EPPO) |
| URL | `https://www.eppo.go.th/index.php/th/petroleum/price/structure-oil-price` |
| Data | Ex-refinery price, Excise tax, Municipal tax, Oil Fund, Conservation Fund, VAT, Marketing margin |
| Method | HTML scrape or manual JSON update |

> **Note:** EPPO publishes daily PDF/HTML price structure. The data-fetch script should scrape or the maintainer updates `/data/structure.json` manually before re-deploying.

### 5.3 Global Oil Prices

| Source | Data | Method |
|--------|------|--------|
| **EIA (U.S. Energy Information Administration)** | Brent Crude, WTI — daily close | REST API (free, no key required for basic) |
| **Yahoo Finance (unofficial)** | MOPS proxy via `BZ=F`, `CL=F` | `node-yahoo-finance2` npm package |
| **Alternative: stooq.com** | Historical OHLC CSVs | HTTP CSV download, no auth |

Fetch last 30 trading days of Brent and MOPS/diesel crack spread data.

### 5.4 Oil Fund Status (กองทุนน้ำมันเชื้อเพลิง)

| Property | Value |
|----------|-------|
| Source | สำนักงานกองทุนน้ำมันเชื้อเพลิง (OFFO) |
| URL | `https://www.offo.or.th` |
| Data | Net fund balance (oil account + LPG account), daily subsidy amount |
| Method | Manual update in `/data/fund.json` (no public API available) |

---

## 6. Features & Requirements

### 6.1 Functional Requirements

#### FR-01 — Global Price Line Chart
- Display 30-day trend of **Brent Crude (USD/bbl)** and **MOPS Diesel Singapore (USD/bbl)**
- Interactive tooltip on hover showing exact value and date
- Annotate significant events (e.g., supply shocks) via `events` array in data JSON
- Show % change vs. 30 days ago in header stat card

#### FR-02 — Thai Retail Price Stacked Bar Chart
- One stacked bar per fuel type: **แก๊สโซฮอล์ 95** and **ดีเซล B7** (minimum); others optional
- Segments: เนื้อน้ำมัน, ภาษีสรรพสามิต, ภาษีเทศบาล, กองทุนอนุรักษ์ฯ, VAT, ค่าการตลาด, กองทุนน้ำมันฯ (ชดเชย)
- Reference line at actual retail price (after subsidy)
- Tooltip shows breakdown in บาท/ลิตร per segment

#### FR-03 — KPI Stat Cards (Header)
- Brent Crude latest price + % change
- MOPS Diesel SGP latest price + % change
- Oil Fund daily subsidy amount (ล้านบาท/วัน)
- THB/USD exchange rate reference

#### FR-04 — Oil Fund Status Panel
- Net fund balance (บาท)
- Oil account balance
- LPG account balance
- Daily burn rate with alert badge if negative

#### FR-05 — Language Toggle
- Thai / English toggle
- All labels, tooltips, and legend items switch language
- Persisted in `localStorage`

#### FR-06 — Last Updated Timestamp
- Show "ข้อมูล ณ วันที่ DD/MM/YYYY" sourced from build metadata
- Show disclaimer that data requires re-deploy to update

#### FR-07 — Data as JSON (Downloadable)
- `/data/prices.json` and `/data/structure.json` accessible as static files
- Users can download raw data for their own analysis

### 6.2 Non-Functional Requirements

| Requirement | Target |
|-------------|--------|
| **Performance** | Lighthouse score ≥ 90 (Performance, Accessibility) |
| **Bundle size** | < 250 KB JS gzipped |
| **Mobile responsive** | Works on 375px viewport (iPhone SE) |
| **Accessibility** | WCAG 2.1 AA — color contrast, keyboard navigation, ARIA labels on charts |
| **First Contentful Paint** | < 1.5s on 4G |
| **No CORS issues** | All data is static — zero browser API calls |
| **Build time** | < 2 minutes including data fetch |

---

## 7. Page & Component Design

### 7.1 Site Map

```
/                   → Main dashboard (single page)
/api/data.json      → Static JSON endpoint (build artifact)
/about              → About page (project info, data sources, license)
```

### 7.2 Component Tree

```
<Layout>
  ├── <Header>
  │     ├── Logo + title
  │     ├── <LanguageToggle />
  │     └── <LastUpdated buildDate="..." />
  │
  ├── <CrisisAlert />           ← conditional, driven by data flag
  │
  ├── <StatCardRow>
  │     ├── <StatCard key="brent" />
  │     ├── <StatCard key="mops" />
  │     ├── <StatCard key="fund" />
  │     └── <StatCard key="fx" />
  │
  ├── <Section title="ราคาน้ำมันโลก">
  │     └── <GlobalPriceChart data={oilHistory} events={events} />
  │
  ├── <Section title="โครงสร้างราคาน้ำมันไทย">
  │     ├── <FuelBreakdownChart fuel="gsh95" data={structure} />
  │     └── <FuelBreakdownChart fuel="diesel" data={structure} />
  │
  ├── <OilFundPanel data={fund} />
  │
  └── <Footer>
        ├── Data sources + links
        ├── Disclaimer (TH/EN)
        └── GitHub link + license badge
```

### 7.3 Data JSON Schema

#### `/data/prices.json`
```jsonc
{
  "meta": {
    "buildDate": "2026-03-14",
    "buildTimestamp": "2026-03-14T08:00:00Z",
    "sources": ["PTT OR SOAP API", "EIA", "OFFO"]
  },
  "globalOil": [
    {
      "date": "2026-03-14",        // ISO date
      "brent": 97.4,               // USD/bbl
      "wti": 93.1,                 // USD/bbl
      "mopsDiesel": 151.5,         // USD/bbl (MOPS diesel crack)
      "thbUsd": 35.2               // THB/USD reference rate
    }
    // ... 30 entries
  ],
  "events": [
    {
      "date": "2026-03-04",
      "label_th": "วิกฤตตะวันออกกลาง",
      "label_en": "Middle East Crisis",
      "type": "crisis"             // "crisis" | "policy" | "info"
    }
  ],
  "latestRetail": {
    "date": "2026-03-14",
    "source": "PTT OR",
    "fuels": [
      {
        "id": "benzene95",
        "name_th": "เบนซิน 95",
        "name_en": "Benzene 95",
        "price": 39.64,            // THB/L retail
        "unit": "THB/L"
      }
      // ...
    ]
  }
}
```

#### `/data/structure.json`
```jsonc
{
  "meta": {
    "date": "2026-03-14",
    "source": "EPPO (สนพ.)",
    "note_th": "ค่าประมาณการอ้างอิง",
    "note_en": "Estimated reference values"
  },
  "fuels": [
    {
      "id": "gsh95",
      "name_th": "แก๊สโซฮอล์ 95",
      "name_en": "Gasohol 95",
      "retailPrice": 31.05,
      "structure": {
        "exRefinery": 20.50,       // ราคาหน้าโรงกลั่น
        "exciseTax": 5.85,         // ภาษีสรรพสามิต
        "municipalTax": 0.59,      // ภาษีเทศบาล (10% of excise)
        "conservationFund": 0.005, // กองทุนอนุรักษ์พลังงาน
        "vat": 1.85,               // VAT 7%
        "marketingMargin": 3.14,   // ค่าการตลาด
        "oilFundSubsidy": -0.90    // กองทุนน้ำมันฯ (negative = subsidy)
      }
    }
    // ...
  ]
}
```

#### `/data/fund.json`
```jsonc
{
  "meta": { "date": "2026-03-14", "source": "OFFO" },
  "netBalance": -786000000,         // THB
  "oilAccount": 36949000000,        // THB
  "lpgAccount": -37735000000,       // THB
  "dailySubsidy": {
    "diesel": 1445000000,           // THB/day
    "total": 1758000000             // THB/day (all fuels)
  },
  "alert": true                     // triggers CrisisAlert component
}
```

---

## 8. Data Pipeline

### 8.1 Fetch Script (`scripts/fetch-data.ts`)

```
npm run fetch-data
  │
  ├── 1. Call PTT OR SOAP API → parse XML → write latestRetail to prices.json
  ├── 2. Fetch Brent/WTI from EIA API → append to globalOil array (last 30d)
  ├── 3. Fetch MOPS proxy from Yahoo Finance (BZ=F diesel crack)
  ├── 4. Optionally scrape EPPO HTML → update structure.json
  └── 5. Write build metadata (timestamp, checksums)
```

The script is a standalone Node/TypeScript file. It can be run:
- **Locally** by any contributor: `npm run fetch-data`
- **In Vercel Build Command**: `npm run fetch-data && next build`

### 8.2 Update Flow (Maintainer)

```
1. git clone / git pull
2. npm run fetch-data          # pulls latest prices
3. Review /data/*.json         # verify data looks correct
4. git add data/ && git commit -m "chore: update prices YYYY-MM-DD"
5. git push origin main        # triggers Vercel auto-deploy
   └── OR: vercel --prod       # manual deploy
```

> **CI Option (optional):** A GitHub Actions workflow can run `fetch-data` on a schedule (e.g., daily 08:00 ICT) and auto-commit + trigger Vercel deploy hook.

### 8.3 Vercel Deploy Hook (Optional Automation)

```
GitHub Actions (cron: '0 1 * * 1-5')  # 08:00 ICT Mon-Fri
  ├── npm run fetch-data
  ├── git commit --allow-empty -m "data: auto-update"
  └── curl -X POST $VERCEL_DEPLOY_HOOK_URL
```

---

## 9. Deployment (Vercel)

### 9.1 Vercel Configuration (`vercel.json`)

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

### 9.2 Environment Variables (Vercel Dashboard)

| Variable | Required | Description |
|----------|----------|-------------|
| `EIA_API_KEY` | Optional | EIA open data API key (free) — higher rate limits |
| `VERCEL_DEPLOY_HOOK_URL` | Optional | For GitHub Actions auto-deploy |
| `NEXT_PUBLIC_GA_ID` | Optional | Google Analytics 4 measurement ID |

### 9.3 One-Click Deploy Button

Add to `README.md`:

```markdown
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_ORG/thai-oil-dashboard)
```

---

## 10. Tech Stack

| Layer | Choice | Reason |
|-------|--------|--------|
| **Framework** | Next.js 14 (App Router, static export) | Easy Vercel deploy, great DX, SSG support |
| **Language** | TypeScript | Type safety for data schemas |
| **Charts** | Recharts | React-native, no canvas needed, accessible |
| **Styling** | Tailwind CSS | Utility-first, small bundle, easy dark mode |
| **Data fetch** | Node.js + `axios` + `fast-xml-parser` | SOAP XML parsing for PTT OR API |
| **i18n** | `next-intl` | Simple key-based translation |
| **Linting** | ESLint + Prettier | Code consistency |
| **Testing** | Vitest + React Testing Library | Unit tests for data transform functions |
| **CI/CD** | GitHub Actions + Vercel | Auto deploy on push |

### Dependency list (`package.json`)
```json
{
  "dependencies": {
    "next": "^14",
    "react": "^18",
    "recharts": "^2",
    "next-intl": "^3",
    "clsx": "^2"
  },
  "devDependencies": {
    "typescript": "^5",
    "tailwindcss": "^3",
    "axios": "^1",
    "fast-xml-parser": "^4",
    "vitest": "^1",
    "@testing-library/react": "^14",
    "eslint": "^8",
    "prettier": "^3"
  }
}
```

---

## 11. Repository Structure

```
thai-oil-dashboard/
│
├── README.md                    # Project overview, setup, deploy button
├── LICENSE                      # MIT
├── vercel.json                  # Vercel build config
├── next.config.js               # Next.js config (static export)
├── tailwind.config.ts
├── tsconfig.json
│
├── /data/                       # 📦 Build-time generated data (committed)
│   ├── prices.json              # Global oil + Thai retail prices
│   ├── structure.json           # Thai price structure breakdown
│   └── fund.json                # Oil Fund status
│
├── /scripts/
│   ├── fetch-data.ts            # Main data fetch orchestrator
│   ├── fetch-ptt.ts             # PTT OR SOAP API client
│   ├── fetch-global.ts          # Brent/WTI/MOPS fetcher
│   └── fetch-fund.ts            # OFFO fund status (manual/scrape)
│
├── /src/
│   ├── /app/
│   │   ├── layout.tsx
│   │   ├── page.tsx             # Main dashboard
│   │   └── /about/page.tsx
│   │
│   ├── /components/
│   │   ├── StatCard.tsx
│   │   ├── GlobalPriceChart.tsx
│   │   ├── FuelBreakdownChart.tsx
│   │   ├── OilFundPanel.tsx
│   │   ├── CrisisAlert.tsx
│   │   ├── LanguageToggle.tsx
│   │   └── Footer.tsx
│   │
│   ├── /lib/
│   │   ├── types.ts             # TypeScript interfaces
│   │   └── formatters.ts        # Number/date formatting utils
│   │
│   └── /messages/
│       ├── th.json              # Thai strings
│       └── en.json              # English strings
│
├── /public/
│   └── favicon.svg
│
└── /.github/
    └── /workflows/
        ├── ci.yml               # Lint + test on PR
        └── update-data.yml      # Scheduled data fetch + deploy
```

---

## 12. Configuration & Environment

### `next.config.js`
```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',          // static HTML export for Vercel
  trailingSlash: true,
  images: { unoptimized: true },
};
module.exports = nextConfig;
```

### `package.json` scripts
```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "fetch-data": "tsx scripts/fetch-data.ts",
    "fetch-and-build": "npm run fetch-data && npm run build",
    "test": "vitest",
    "lint": "eslint src --ext .ts,.tsx",
    "format": "prettier --write ."
  }
}
```

---

## 13. Contribution Guide

### How to Contribute

1. **Fork** the repository
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Make changes and add tests
4. Run `npm run lint && npm run test`
5. Submit a **Pull Request** with description

### How to Update Data (Maintainers)

```bash
git pull origin main
npm run fetch-data
# Review /data/*.json for correctness
git add data/
git commit -m "data: update prices $(date +%Y-%m-%d)"
git push origin main
# Vercel auto-deploys
```

### Adding a New Fuel Type

1. Add entry to `scripts/fetch-ptt.ts` mapper
2. Add Thai/English name in `src/messages/th.json` + `en.json`
3. Add color token in `src/components/FuelBreakdownChart.tsx`

### Adding a New Data Source

1. Create `scripts/fetch-{source}.ts`
2. Add TypeScript interface in `src/lib/types.ts`
3. Integrate into `scripts/fetch-data.ts` orchestrator
4. Document in `README.md` under Data Sources

---

## 14. Roadmap

### v1.0 — MVP (current PRD)
- [x] Global price line chart (30d)
- [x] Thai fuel structure breakdown (bar chart)
- [x] KPI stat cards
- [x] Oil fund panel
- [x] TH/EN language support
- [x] Static deploy on Vercel
- [x] PTT OR SOAP API integration
- [x] MIT open source license

### v1.1 — Data Quality
- [ ] EPPO HTML scraper (auto-update structure.json)
- [ ] OFFO fund balance scraper
- [ ] Data validation + alerting if fetch fails
- [ ] Historical data archive (> 30 days, stored as paginated JSON)

### v1.2 — UX Enhancements
- [ ] Date range picker for global price chart (7d / 30d / 90d / 1y)
- [ ] All fuel types in breakdown (E20, E85, NGV, Premium Diesel)
- [ ] Price comparison vs. neighbouring countries (Malaysia, Singapore, Vietnam)
- [ ] Share chart as image (html2canvas)

### v2.0 — Automation
- [ ] GitHub Actions scheduled data update (daily, no manual re-deploy needed)
- [ ] Slack/Line notify when oil fund subsidy exceeds threshold
- [ ] Vercel Deploy Hook integration
- [ ] Embeddable chart widget (iframe + script tag)

---

## 15. Out of Scope (v1)

| Feature | Reason |
|---------|--------|
| Live price streaming | Requires backend/WebSocket — increases complexity and cost |
| User accounts | No personalization needed for v1 |
| Price prediction / ML | Out of scope for a data display tool |
| Mobile native app | Web is sufficient; responsive design covers mobile |
| Paid API tiers | All data sources must be free/open for contributor friendliness |
| Multi-country beyond TH | Focus on Thai context first |

---

## Appendix A — PTT OR SOAP Request Example

```xml
POST https://orapiweb.pttor.com/oilservice/OilPrice.asmx
Content-Type: application/soap+xml; charset=utf-8

<?xml version="1.0" encoding="utf-8"?>
<soap12:Envelope
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xmlns:xsd="http://www.w3.org/2001/XMLSchema"
  xmlns:soap12="http://www.w3.org/2003/05/soap-envelope">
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

## Appendix B — Thai Oil Price Structure Formula

```
Retail Price = Ex-Refinery
             + Excise Tax
             + Municipal Tax        (= 10% × Excise Tax)
             + Oil Fund             (+ collect / − subsidy)
             + Conservation Fund
             + VAT                  (= 7% × subtotal before marketing)
             + Marketing Margin
             + VAT on Marketing     (= 7% × Marketing Margin)
```

## Appendix C — Glossary

| Thai | English |
|------|---------|
| ราคาหน้าโรงกลั่น | Ex-Refinery Price |
| ภาษีสรรพสามิต | Excise Tax |
| ภาษีเทศบาล | Municipal Tax |
| กองทุนน้ำมันเชื้อเพลิง | Oil Stabilization Fund |
| กองทุนเพื่อส่งเสริมการอนุรักษ์พลังงาน | Energy Conservation Fund |
| ภาษีมูลค่าเพิ่ม | Value Added Tax (VAT) |
| ค่าการตลาด | Marketing Margin |
| สนพ. | EPPO (Energy Policy and Planning Office) |
| กบน. | Energy Policy Administration Committee |
| กองทุนน้ำมันฯ | Oil Fund (OFFO) |
| ราคาขายปลีก | Retail Price |
| MOPS | Mean of Platts Singapore |
