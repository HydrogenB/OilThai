import Header from '@/components/Header';
import Footer from '@/components/Footer';
import StatCard from '@/components/StatCard';
import CombinedPriceChart from '@/components/CombinedPriceChart';
import FuelBreakdownChart from '@/components/FuelBreakdownChart';
import OilFundPanel from '@/components/OilFundPanel';
import CrisisAlert from '@/components/CrisisAlert';
import { calculatePriceChanges, formatNumber } from '@/lib/formatters';
import type { PricesJson, StructureJson, FundData, Locale } from '@/lib/types';

// Import data (static import for build time)
import pricesData from '../../data/prices.json';
import structureData from '../../data/structure.json';
import fundData from '../../data/fund.json';
import thMessages from '../messages/th.json';
import enMessages from '../messages/en.json';

// Default locale for static export
const DEFAULT_LOCALE: Locale = 'th';

export default function HomePage() {
  const locale = DEFAULT_LOCALE;
  const messages = locale === 'th' ? thMessages : enMessages;

  // Type cast imported data
  const prices = pricesData as PricesJson;
  const structure = structureData as StructureJson;
  const fund = fundData as FundData;

  // Calculate price changes
  const priceChanges = calculatePriceChanges(prices.globalOil);
  const latestOil = prices.globalOil[prices.globalOil.length - 1];

  // Get main fuel types for breakdown charts
  const gasohol95 = structure.fuels.find((f) => f.id === 'gasohol95');
  const dieselB7 = structure.fuels.find((f) => f.id === 'dieselB7');

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <Header
        locale={locale}
        messages={{
          header: messages.header,
          common: messages.common,
        }}
        buildDate={prices.meta.buildDate}
      />

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-3 sm:px-4 lg:px-6 py-4">
        {/* Crisis Alert (conditional) */}
        {fund.alert && (
          <CrisisAlert
            message_th={messages.fund.alertMessage}
            message_en={messages.fund.alertMessage}
            type="warning"
            locale={locale}
          />
        )}

        {/* Stat Cards Row */}
        <section className="mb-6" aria-label="Key Statistics">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <StatCard
              id="brent"
              label={messages.stats.brent}
              description={messages.stats.brentDesc}
              value={latestOil?.brent ?? 0}
              change={priceChanges.brentChange}
              unit="USD/bbl"
              locale={locale}
            />
            <StatCard
              id="mops"
              label={messages.stats.mops}
              description={messages.stats.mopsDesc}
              value={latestOil?.mopsDiesel ?? 0}
              change={priceChanges.mopsChange}
              unit="USD/bbl"
              locale={locale}
            />
            <StatCard
              id="fund"
              label={messages.stats.fund}
              description={messages.stats.fundDesc}
              value={fund.dailySubsidy.total / 1e6}
              unit={locale === 'th' ? 'ล้านบาท/วัน' : 'M THB/day'}
              locale={locale}
              inverseTrend
            />
            <StatCard
              id="fx"
              label={messages.stats.fx}
              description={messages.stats.fxDesc}
              value={latestOil?.thbUsd ?? 35}
              unit="THB/USD"
              locale={locale}
            />
          </div>
        </section>

        {/* Combined Price Chart - Global & Thai */}
        <section className="mb-6" aria-label={messages.chart.combinedTitle}>
          <CombinedPriceChart
            globalData={prices.globalOil}
            thaiData={prices.thaiRetailHistory}
            events={prices.events}
            locale={locale}
            messages={messages.chart}
          />
        </section>

        {/* Thai Price Structure */}
        <section className="mb-6" aria-label={messages.chart.structureTitle}>
          <h2 className="section-title">{messages.chart.structureTitle}</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {gasohol95 && (
              <FuelBreakdownChart
                fuel={gasohol95}
                locale={locale}
                messages={{
                  exRefinery: messages.structure.exRefinery,
                  exciseTax: messages.structure.exciseTax,
                  municipalTax: messages.structure.municipalTax,
                  conservationFund: messages.structure.conservationFund,
                  vat: messages.structure.vat,
                  marketingMargin: messages.structure.marketingMargin,
                  oilFund: messages.structure.oilFund,
                  retailPrice: messages.structure.retailPrice,
                  thbPerLiter: messages.chart.thbPerLiter,
                }}
              />
            )}
            {dieselB7 && (
              <FuelBreakdownChart
                fuel={dieselB7}
                locale={locale}
                messages={{
                  exRefinery: messages.structure.exRefinery,
                  exciseTax: messages.structure.exciseTax,
                  municipalTax: messages.structure.municipalTax,
                  conservationFund: messages.structure.conservationFund,
                  vat: messages.structure.vat,
                  marketingMargin: messages.structure.marketingMargin,
                  oilFund: messages.structure.oilFund,
                  retailPrice: messages.structure.retailPrice,
                  thbPerLiter: messages.chart.thbPerLiter,
                }}
              />
            )}
          </div>
        </section>

        {/* Oil Fund Panel */}
        <section className="mb-6" aria-label={messages.fund.title}>
          <OilFundPanel
            data={fund}
            locale={locale}
            messages={{
              title: messages.fund.title,
              netBalance: messages.fund.netBalance,
              oilAccount: messages.fund.oilAccount,
              lpgAccount: messages.fund.lpgAccount,
              dailySubsidy: messages.fund.dailySubsidy,
              diesel: messages.fund.diesel,
              total: messages.fund.total,
              millionPerDay: messages.fund.millionPerDay,
              baht: messages.fund.baht,
            }}
          />
        </section>

        {/* Latest Retail Prices Table */}
        <section className="mb-6">
          <h2 className="section-title">
            {locale === 'th' ? 'ราคาน้ำมันขายปลีกล่าสุด' : 'Latest Retail Prices'}
          </h2>
          <div className="card overflow-x-auto corner-decoration">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[rgba(0,240,255,0.2)]">
                  <th className="text-left py-2 px-3 font-medium text-[rgba(0,240,255,0.7)] uppercase tracking-wider text-xs">
                    {locale === 'th' ? 'ประเภทน้ำมัน' : 'Fuel Type'}
                  </th>
                  <th className="text-right py-2 px-3 font-medium text-[rgba(0,240,255,0.7)] uppercase tracking-wider text-xs">
                    {locale === 'th' ? 'ราคา (บาท/ลิตร)' : 'Price (THB/L)'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {prices.latestRetail.fuels.map((fuel, index) => (
                  <tr 
                    key={fuel.id} 
                    className="border-b border-[rgba(0,240,255,0.1)] hover:bg-[rgba(0,240,255,0.05)] transition-colors"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <td className="py-2 px-3">
                      <span className="font-medium text-[rgba(255,255,255,0.9)]">
                        {locale === 'th' ? fuel.name_th : fuel.name_en}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-right">
                      <span className="font-mono text-[var(--neon-green)]"
                            style={{ textShadow: '0 0 8px rgba(0,255,136,0.5)' }}>
                        {formatNumber(fuel.price, locale, 2)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-xs text-[rgba(255,255,255,0.3)] mt-3 px-3">
              <span className="text-[var(--neon-blue)]">⬡</span>{' '}
              {locale === 'th' 
                ? `แหล่งข้อมูล: ${prices.latestRetail.source} • วันที่: ${prices.latestRetail.date}`
                : `Source: ${prices.latestRetail.source} • Date: ${prices.latestRetail.date}`}
            </p>
          </div>
        </section>
      </main>

      {/* Footer */}
      <Footer locale={locale} messages={{ footer: messages.footer }} />
    </div>
  );
}
