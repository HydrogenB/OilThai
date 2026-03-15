'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import type { FuelStructure, Locale } from '@/lib/types';
import { formatNumber } from '@/lib/formatters';

interface FuelBreakdownChartProps {
  fuel: FuelStructure;
  locale: Locale;
  messages: {
    exRefinery: string;
    exciseTax: string;
    municipalTax: string;
    conservationFund: string;
    vat: string;
    marketingMargin: string;
    oilFund: string;
    retailPrice: string;
    thbPerLiter: string;
  };
}

// Sci-Fi Color palette for price structure segments with glow effects
const SEGMENT_COLORS: Record<string, { color: string; glow: string }> = {
  exRefinery: { color: '#00f0ff', glow: 'rgba(0,240,255,0.5)' }, // cyan
  exciseTax: { color: '#ff3366', glow: 'rgba(255,51,102,0.5)' }, // red
  municipalTax: { color: '#ff8c00', glow: 'rgba(255,140,0,0.5)' }, // orange
  conservationFund: { color: '#00ff88', glow: 'rgba(0,255,136,0.5)' }, // green
  oilFund: { color: '#bf00ff', glow: 'rgba(191,0,255,0.5)' }, // purple
  vat: { color: '#ffdd00', glow: 'rgba(255,221,0,0.5)' }, // yellow
  marketingMargin: { color: '#888888', glow: 'rgba(136,136,136,0.5)' }, // gray
};

/**
 * Transform fuel structure data for stacked bar chart
 */
function transformStructureData(structure: FuelStructure['structure'], messages: FuelBreakdownChartProps['messages']) {
  return [
    {
      name: 'exRefinery',
      label: messages.exRefinery,
      value: structure.exRefinery,
      fill: SEGMENT_COLORS.exRefinery.color,
      glow: SEGMENT_COLORS.exRefinery.glow,
    },
    {
      name: 'exciseTax',
      label: messages.exciseTax,
      value: structure.exciseTax,
      fill: SEGMENT_COLORS.exciseTax.color,
      glow: SEGMENT_COLORS.exciseTax.glow,
    },
    {
      name: 'municipalTax',
      label: messages.municipalTax,
      value: structure.municipalTax,
      fill: SEGMENT_COLORS.municipalTax.color,
      glow: SEGMENT_COLORS.municipalTax.glow,
    },
    {
      name: 'conservationFund',
      label: messages.conservationFund,
      value: structure.conservationFund,
      fill: SEGMENT_COLORS.conservationFund.color,
      glow: SEGMENT_COLORS.conservationFund.glow,
    },
    {
      name: 'oilFund',
      label: messages.oilFund,
      value: structure.oilFundSubsidy,
      fill: SEGMENT_COLORS.oilFund.color,
      glow: SEGMENT_COLORS.oilFund.glow,
    },
    {
      name: 'vat',
      label: messages.vat,
      value: structure.vat,
      fill: SEGMENT_COLORS.vat.color,
      glow: SEGMENT_COLORS.vat.glow,
    },
    {
      name: 'marketingMargin',
      label: messages.marketingMargin,
      value: structure.marketingMargin,
      fill: SEGMENT_COLORS.marketingMargin.color,
      glow: SEGMENT_COLORS.marketingMargin.glow,
    },
  ];
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: {
      name: string;
      label: string;
      value: number;
      fill: string;
    };
  }>;
}

/**
 * Custom Tooltip Component for the chart - Sci-Fi Style
 */
function CustomTooltip({ active, payload }: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const data = payload[0].payload;

  return (
    <div className="chart-tooltip">
      <p className="font-medium text-white mb-1">{data.label}</p>
      <p className="text-sm font-mono" style={{ color: data.fill, textShadow: `0 0 8px ${data.fill}` }}>
        {formatNumber(data.value, 'th', 2)} บาท/ลิตร
      </p>
    </div>
  );
}

/**
 * Fuel Breakdown Chart Component - Sci-Fi Style
 * Displays stacked bar chart showing price structure breakdown
 */
export default function FuelBreakdownChart({
  fuel,
  locale,
  messages,
}: FuelBreakdownChartProps) {
  const chartData = transformStructureData(fuel.structure, messages);
  const fuelName = locale === 'th' ? fuel.name_th : fuel.name_en;

  // Calculate total from structure (should equal retail price)
  const calculatedTotal = Object.values(fuel.structure).reduce((sum, val) => sum + val, 0);

  return (
    <div className="card corner-decoration">
      <div className="mb-3">
        <h3 className="text-base font-semibold text-white tracking-wide"
            style={{ 
              textShadow: '0 0 10px rgba(0,240,255,0.3)',
              fontFamily: "'Orbitron', sans-serif"
            }}>
          <span className="text-[var(--neon-blue)]">⬡</span> {fuelName}
        </h3>
        <p className="text-sm text-[rgba(255,255,255,0.5)] mt-1">
          {messages.retailPrice}:{' '}
          <span className="font-mono text-[var(--neon-green)]"
                style={{ textShadow: '0 0 8px rgba(0,255,136,0.5)' }}>
            {formatNumber(fuel.retailPrice, locale, 2)}
          </span>{' '}
          {messages.thbPerLiter}
        </p>
      </div>

      <div className="h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 5, right: 30, left: 80, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,240,255,0.1)" horizontal={true} vertical={false} />
            <XAxis
              type="number"
              tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.5)' }}
              tickLine={{ stroke: 'rgba(0,240,255,0.2)' }}
              axisLine={{ stroke: 'rgba(0,240,255,0.2)' }}
              tickFormatter={(value) => `${value.toFixed(1)}`}
            />
            <YAxis
              type="category"
              dataKey="label"
              tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.6)' }}
              tickLine={false}
              axisLine={false}
              width={75}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="value" radius={[0, 4, 4, 0]}>
              {chartData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.fill}
                  style={{ filter: `drop-shadow(0 0 4px ${entry.glow})` }}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Summary */}
      <div className="mt-3 pt-3 border-t border-[rgba(0,240,255,0.1)]">
        <div className="flex justify-between text-sm">
          <span className="text-[rgba(255,255,255,0.5)]">
            {locale === 'th' ? 'ผลรวมโครงสร้าง' : 'Structure Total'}
          </span>
          <span className="font-mono text-[var(--neon-blue)]"
                style={{ textShadow: '0 0 8px rgba(0,240,255,0.5)' }}>
            {formatNumber(calculatedTotal, locale, 2)} THB/L
          </span>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-1">
        {chartData.map((item) => (
          <div key={item.name} className="flex items-center gap-1.5 text-xs">
            <span
              className="w-2 h-2 rounded-sm flex-shrink-0"
              style={{ 
                backgroundColor: item.fill,
                boxShadow: `0 0 6px ${item.glow}`
              }}
            />
            <span className="text-[rgba(255,255,255,0.5)] truncate">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
