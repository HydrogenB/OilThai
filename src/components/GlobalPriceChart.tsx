'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceDot,
} from 'recharts';
import type { GlobalOilEntry, PriceEvent, Locale } from '@/lib/types';
import { formatDateShort } from '@/lib/formatters';

interface GlobalPriceChartProps {
  data: GlobalOilEntry[];
  events: PriceEvent[];
  locale: Locale;
  messages: {
    date: string;
    price: string;
    brent: string;
    wti: string;
    mops: string;
    usdPerBbl: string;
  };
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    color: string;
  }>;
  label?: string;
}

/**
 * Custom Tooltip Component for the chart
 */
function CustomTooltip({ active, payload, label }: ChartTooltipProps) {
  if (!active || !payload || !label) {
    return null;
  }

  return (
    <div className="chart-tooltip">
      <p className="font-medium text-gray-900 mb-2">{label}</p>
      {payload.map((entry, index) => (
        <p key={index} className="flex items-center gap-2">
          <span
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-gray-600">{entry.name}:</span>
          <span className="font-medium text-gray-900">
            ${entry.value.toFixed(2)}
          </span>
        </p>
      ))}
    </div>
  );
}

/**
 * Global Price Chart Component
 * Displays 30-day trend of Brent, WTI, and MOPS prices
 */
export default function GlobalPriceChart({
  data,
  events,
  locale,
  messages,
}: GlobalPriceChartProps) {
  // Transform data for chart
  const chartData = data.map((entry) => ({
    date: formatDateShort(entry.date, locale),
    rawDate: entry.date,
    brent: entry.brent,
    wti: entry.wti,
    mopsDiesel: entry.mopsDiesel,
  }));

  // Find event positions for markers
  const eventMarkers = events
    .map((event) => {
      const dataPoint = chartData.find((d) => d.rawDate === event.date);
      if (!dataPoint) return null;
      return {
        ...event,
        x: dataPoint.date,
        y: dataPoint.brent,
      };
    })
    .filter(Boolean);

  // Calculate Y-axis domain with padding
  const allPrices = data.flatMap((d) => [d.brent, d.wti, d.mopsDiesel].filter((v): v is number => v !== null));
  const minPrice = allPrices.length > 0 ? Math.min(...allPrices) * 0.95 : 0;
  const maxPrice = allPrices.length > 0 ? Math.max(...allPrices) * 1.05 : 100;

  return (
    <div className="card">
      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 12, fill: '#6B7280' }}
              tickLine={{ stroke: '#E5E7EB' }}
              axisLine={{ stroke: '#E5E7EB' }}
            />
            <YAxis
              domain={[minPrice, maxPrice]}
              tick={{ fontSize: 12, fill: '#6B7280' }}
              tickLine={{ stroke: '#E5E7EB' }}
              axisLine={{ stroke: '#E5E7EB' }}
              tickFormatter={(value) => `$${value.toFixed(0)}`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: '14px' }}
              iconType="circle"
            />
            <Line
              type="monotone"
              dataKey="brent"
              name={messages.brent}
              stroke="#3B82F6"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey="wti"
              name={messages.wti}
              stroke="#10B981"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey="mopsDiesel"
              name={messages.mops}
              stroke="#F59E0B"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 6 }}
            />
            {/* Event markers */}
            {eventMarkers.map((marker, index) => (
              <ReferenceDot
                key={index}
                x={marker?.x}
                y={marker?.y || 0}
                r={8}
                fill="#EF4444"
                stroke="#fff"
                strokeWidth={2}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Event Legend */}
      {events.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <h4 className="text-sm font-medium text-gray-700 mb-2">
            {locale === 'th' ? 'เหตุการณ์สำคัญ' : 'Key Events'}
          </h4>
          <div className="space-y-1">
            {events.map((event, index) => (
              <div key={index} className="flex items-center gap-2 text-sm">
                <span className="w-2 h-2 rounded-full bg-red-500" />
                <span className="text-gray-600">{formatDateShort(event.date, locale)}</span>
                <span className="text-gray-900">
                  {locale === 'th' ? event.label_th : event.label_en}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
