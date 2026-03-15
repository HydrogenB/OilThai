import clsx from 'clsx';
import type { FundData, Locale } from '@/lib/types';
import { formatLargeNumber } from '@/lib/formatters';

interface OilFundPanelProps {
  data: FundData;
  locale: Locale;
  messages: {
    title: string;
    netBalance: string;
    oilAccount: string;
    lpgAccount: string;
    dailySubsidy: string;
    diesel: string;
    total: string;
    millionPerDay: string;
    baht: string;
  };
}

interface BalanceCardProps {
  label: string;
  value: number;
  locale: Locale;
  highlight?: boolean;
  negative?: boolean;
}

/**
 * Balance Card Component - Sci-Fi Style
 * Displays a single balance metric
 */
function BalanceCard({ label, value, locale, highlight, negative }: BalanceCardProps) {
  const isNegative = value < 0;
  const absValue = Math.abs(value);

  return (
    <div
      className={clsx(
        'p-3 rounded-lg border relative overflow-hidden transition-all duration-300',
        highlight
          ? 'border-[rgba(0,240,255,0.4)] bg-[rgba(0,240,255,0.1)]'
          : 'border-[rgba(255,255,255,0.1)] bg-[rgba(255,255,255,0.03)]'
      )}
      style={highlight ? { boxShadow: '0 0 20px rgba(0,240,255,0.2)' } : {}}
    >
      {highlight && (
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[var(--neon-blue)] to-transparent" />
      )}
      <p className="text-xs text-[rgba(255,255,255,0.5)] mb-1 uppercase tracking-wider">{label}</p>
      <p
        className={clsx(
          'text-xl font-bold font-mono',
          isNegative ? 'text-[var(--neon-red)]' : 'text-[var(--neon-green)]'
        )}
        style={{ textShadow: isNegative ? '0 0 10px rgba(255,51,102,0.5)' : '0 0 10px rgba(0,255,136,0.5)' }}
      >
        {isNegative ? '-' : '+'}
        {formatLargeNumber(absValue, locale)}
      </p>
    </div>
  );
}

/**
 * Oil Fund Panel Component - Sci-Fi Style
 * Displays Oil Stabilization Fund status including balances and daily subsidy
 */
export default function OilFundPanel({ data, locale, messages }: OilFundPanelProps) {
  const isNetNegative = data.netBalance < 0;

  return (
    <div className="card corner-decoration">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-white tracking-wide"
            style={{ 
              textShadow: '0 0 15px rgba(0,240,255,0.3)',
              fontFamily: "'Orbitron', sans-serif"
            }}>
          <span className="text-[var(--neon-blue)]">⬡</span> {messages.title}
        </h2>
        {data.alert && (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium animate-pulse"
                style={{
                  background: 'rgba(255,51,102,0.2)',
                  border: '1px solid rgba(255,51,102,0.4)',
                  color: 'var(--neon-red)',
                  boxShadow: '0 0 10px rgba(255,51,102,0.3)'
                }}>
            ⚠️ {locale === 'th' ? 'แจ้งเตือน' : 'Alert'}
          </span>
        )}
      </div>

      {/* Balance Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        <BalanceCard
          label={messages.netBalance}
          value={data.netBalance}
          locale={locale}
          highlight
          negative={isNetNegative}
        />
        <BalanceCard
          label={messages.oilAccount}
          value={data.oilAccount}
          locale={locale}
        />
        <BalanceCard
          label={messages.lpgAccount}
          value={data.lpgAccount}
          locale={locale}
        />
      </div>

      {/* Daily Subsidy Section */}
      <div className="border-t border-[rgba(0,240,255,0.1)] pt-4">
        <h3 className="text-sm font-medium text-[rgba(255,255,255,0.7)] mb-3 uppercase tracking-wider">
          {messages.dailySubsidy}
        </h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg p-3 relative overflow-hidden"
               style={{
                 background: 'linear-gradient(135deg, rgba(255,140,0,0.15) 0%, rgba(255,140,0,0.05) 100%)',
                 border: '1px solid rgba(255,140,0,0.3)'
               }}>
            <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-gradient-to-b from-[var(--neon-orange)] to-transparent" />
            <p className="text-xs text-[rgba(255,255,255,0.5)] mb-1">{messages.diesel}</p>
            <p className="text-lg font-bold text-[var(--neon-orange)] font-mono"
               style={{ textShadow: '0 0 10px rgba(255,140,0,0.5)' }}>
              {formatLargeNumber(data.dailySubsidy.diesel, locale)}
            </p>
            <p className="text-xs text-[rgba(255,255,255,0.3)] mt-1">{messages.millionPerDay}</p>
          </div>
          <div className="rounded-lg p-3 relative overflow-hidden"
               style={{
                 background: 'linear-gradient(135deg, rgba(255,51,102,0.15) 0%, rgba(255,51,102,0.05) 100%)',
                 border: '1px solid rgba(255,51,102,0.3)'
               }}>
            <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-gradient-to-b from-[var(--neon-red)] to-transparent" />
            <p className="text-xs text-[rgba(255,255,255,0.5)] mb-1">{messages.total}</p>
            <p className="text-lg font-bold text-[var(--neon-red)] font-mono"
               style={{ textShadow: '0 0 10px rgba(255,51,102,0.5)' }}>
              {formatLargeNumber(data.dailySubsidy.total, locale)}
            </p>
            <p className="text-xs text-[rgba(255,255,255,0.3)] mt-1">{messages.millionPerDay}</p>
          </div>
        </div>
      </div>

      {/* Alert Message */}
      {data.alert && (
        <div className="mt-4 p-3 rounded-lg relative overflow-hidden"
             style={{
               background: 'linear-gradient(135deg, rgba(255,140,0,0.1) 0%, rgba(255,51,102,0.05) 100%)',
               border: '1px solid rgba(255,140,0,0.3)'
             }}>
          <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-gradient-to-b from-[var(--neon-orange)] to-transparent" />
          <p className="text-sm text-[var(--neon-orange)] pl-2">
            {locale === 'th'
              ? '⚠️ กองทุนน้ำมันเชื้อเพลิงมียอดคงเหลือติดลบ อาจส่งผลต่อการปรับราคาน้ำมันในอนาคต'
              : '⚠️ The Oil Stabilization Fund has a negative balance, which may affect future fuel price adjustments.'}
          </p>
        </div>
      )}

      {/* Data Source */}
      <div className="mt-4 pt-3 border-t border-[rgba(0,240,255,0.1)]">
        <p className="text-xs text-[rgba(255,255,255,0.3)]">
          <span className="text-[var(--neon-blue)]">⬡</span>{' '}
          {locale === 'th' ? 'แหล่งข้อมูล: ' : 'Source: '}
          {data.meta.source} • {data.meta.date}
        </p>
      </div>
    </div>
  );
}
