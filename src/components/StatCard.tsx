import clsx from 'clsx';
import type { Locale } from '@/lib/types';
import { formatNumber, formatPercentChange, getTrendColorClass } from '@/lib/formatters';

interface StatCardProps {
  id: string;
  label: string;
  description?: string;
  value: number | string;
  change?: number;
  unit?: string;
  locale: Locale;
  inverseTrend?: boolean;
  icon?: React.ReactNode;
}

/**
 * Stat Card Component - Sci-Fi Style
 * Displays a KPI metric with optional percentage change
 */
export default function StatCard({
  id,
  label,
  description,
  value,
  change,
  unit,
  locale,
  inverseTrend = false,
  icon,
}: StatCardProps) {
  const isNumber = typeof value === 'number';
  const displayValue = isNumber ? formatNumber(value as number, locale, 2) : value;
  const changeDisplay = change !== undefined ? formatPercentChange(change, locale) : null;
  const trendColor = change !== undefined ? getTrendColorClass(change, inverseTrend) : '';

  return (
    <div className="stat-card corner-decoration" aria-labelledby={`stat-${id}-label`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p id={`stat-${id}-label`} className="stat-label">
            {label}
          </p>
          {description && (
            <p className="text-xs text-[rgba(255,255,255,0.3)] mt-0.5">{description}</p>
          )}
        </div>
        {icon && (
          <div className="flex-shrink-0 ml-2 text-[rgba(0,240,255,0.6)]"
               style={{ filter: 'drop-shadow(0 0 4px rgba(0,240,255,0.5))' }}>
            {icon}
          </div>
        )}
      </div>

      <div className="mt-2">
        <span className="stat-value">{displayValue}</span>
        {unit && <span className="text-sm text-[rgba(0,240,255,0.5)] ml-1 font-medium">{unit}</span>}
      </div>

      {changeDisplay && (
        <div className="mt-1 flex items-center gap-1">
          <span className={clsx('stat-change', trendColor, 'animate-pulse-neon')}>
            {changeDisplay}
          </span>
          <span className="text-xs text-[rgba(255,255,255,0.3)]">
            {locale === 'th' ? 'จาก 30 วันก่อน' : 'vs 30 days ago'}
          </span>
        </div>
      )}
    </div>
  );
}
