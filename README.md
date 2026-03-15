# Thai Oil Price Dashboard 🛢️

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_ORG/thai-oil-dashboard)
[![MIT License](https://img.shields.io/badge/License-MIT-green.svg)](https://choosealicense.com/licenses/mit/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg)](https://www.typescriptlang.org/)

A fully open-source, static website that displays **global oil prices** (Brent Crude, WTI, MOPS) with 30-day historical trends and **Thai retail fuel prices** with complete structure breakdowns.

![Dashboard Preview](./docs/screenshot.png)

## ✨ Features

- 📊 **Global Oil Prices** — 30-day trend charts for Brent, WTI, and MOPS Diesel
- 💰 **Thai Fuel Price Structure** — Complete breakdown per liter (ex-refinery, taxes, funds, marketing margin)
- 🏦 **Oil Fund Status** — Track the Oil Stabilization Fund balance and daily subsidy
- 🌐 **Bilingual** — Full Thai and English language support
- ⚡ **Static Site** — Zero-cost hosting on Vercel free tier
- 📦 **Downloadable Data** — Access raw JSON data for your own analysis

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_ORG/thai-oil-dashboard.git
cd thai-oil-dashboard

# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the dashboard.

### Building for Production

```bash
# Fetch latest data and build
npm run fetch-and-build

# Or just build with existing data
npm run build
```

## 📁 Project Structure

```
thai-oil-dashboard/
├── data/                    # Build-time generated data
│   ├── prices.json          # Global oil + Thai retail prices
│   ├── structure.json       # Price structure breakdown
│   └── fund.json            # Oil Fund status
├── scripts/
│   ├── fetch-data.ts        # Main data fetch orchestrator
│   ├── fetch-ptt.ts         # PTT OR SOAP API client
│   ├── fetch-global.ts      # Brent/WTI/MOPS fetcher
│   └── fetch-fund.ts        # OFFO fund status
├── src/
│   ├── app/                 # Next.js App Router pages
│   ├── components/          # React components
│   ├── lib/                 # Utilities and types
│   └── messages/            # i18n translations
├── public/                  # Static assets
└── .github/workflows/       # CI/CD pipelines
```

## 🔧 Configuration

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `EIA_API_KEY` | No | EIA API key for higher rate limits |
| `VERCEL_DEPLOY_HOOK_URL` | No | Vercel deploy hook for auto-updates |

### Data Sources

| Source | Data | Type |
|--------|------|------|
| [PTT OR SOAP API](https://orapiweb.pttor.com) | Thai retail prices | SOAP API |
| [EIA](https://www.eia.gov) | Brent, WTI prices | REST API |
| [EPPO](https://www.eppo.go.th) | Price structure | Manual/Scrape |
| [OFFO](https://www.offo.or.th) | Oil fund status | Manual |

## 📊 Data JSON Schema

### `/data/prices.json`

```json
{
  "meta": {
    "buildDate": "2026-03-14",
    "buildTimestamp": "2026-03-14T08:00:00Z",
    "sources": ["PTT OR SOAP API", "EIA", "Yahoo Finance"]
  },
  "globalOil": [
    {
      "date": "2026-03-14",
      "brent": 97.4,
      "wti": 93.1,
      "mopsDiesel": 151.5,
      "thbUsd": 35.2
    }
  ],
  "latestRetail": {
    "date": "2026-03-14",
    "source": "PTT OR",
    "fuels": [
      {
        "id": "gasohol95",
        "name_th": "แก๊สโซฮอล์ 95",
        "name_en": "Gasohol 95",
        "price": 31.05,
        "unit": "THB/L"
      }
    ]
  }
}
```

### `/data/structure.json`

```json
{
  "meta": {
    "date": "2026-03-14",
    "source": "EPPO (สนพ.)"
  },
  "fuels": [
    {
      "id": "gasohol95",
      "name_th": "แก๊สโซฮอล์ 95",
      "name_en": "Gasohol 95",
      "retailPrice": 31.05,
      "structure": {
        "exRefinery": 20.50,
        "exciseTax": 5.85,
        "municipalTax": 0.59,
        "conservationFund": 0.005,
        "vat": 1.85,
        "marketingMargin": 3.14,
        "oilFundSubsidy": -0.88
      }
    }
  ]
}
```

### `/data/fund.json`

```json
{
  "meta": {
    "date": "2026-03-14",
    "source": "OFFO"
  },
  "netBalance": -786000000,
  "oilAccount": 36949000000,
  "lpgAccount": -37735000000,
  "dailySubsidy": {
    "diesel": 1445000000,
    "total": 1758000000
  },
  "alert": true
}
```

## 🔄 Updating Data

### Manual Update

```bash
# Fetch latest prices
npm run fetch-data

# Review changes
git diff data/

# Commit and deploy
git add data/
git commit -m "data: update prices $(date +%Y-%m-%d)"
git push origin main
```

### Automated Updates (GitHub Actions)

The project includes a GitHub Actions workflow that automatically:
1. Fetches latest data at 08:00 ICT (Mon-Fri)
2. Commits changes if data has changed
3. Triggers Vercel deployment

To enable this:
1. Set `EIA_API_KEY` in repository secrets
2. Set `VERCEL_DEPLOY_HOOK_URL` in repository secrets
3. Enable GitHub Actions

## 🧪 Testing

```bash
# Run tests
npm run test

# Run tests with coverage
npm run test:coverage
```

## 📝 Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run fetch-data` | Fetch latest oil prices |
| `npm run fetch-and-build` | Fetch data and build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript type check |
| `npm run test` | Run Vitest tests |

## 🛠️ Tech Stack

- **Framework**: [Next.js 14](https://nextjs.org/) (App Router, Static Export)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Charts**: [Recharts](https://recharts.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **i18n**: [next-intl](https://next-intl-docs.vercel.app/)
- **Testing**: [Vitest](https://vitest.dev/) + [React Testing Library](https://testing-library.com/react)
- **Deployment**: [Vercel](https://vercel.com/)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feat/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feat/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [PTT Oil and Retail Business](https://www.pttor.com) for the SOAP API
- [U.S. Energy Information Administration](https://www.eia.gov) for global oil price data
- [Energy Policy and Planning Office (EPPO)](https://www.eppo.go.th) for price structure data
- [Oil Stabilization Fund Office (OFFO)](https://www.offo.or.th) for fund status

---

Made with ❤️ for Thai citizens
