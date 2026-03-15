'use client';

import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import type { GlobalOilEntry, ThaiRetailEntry, PriceEvent, Locale } from '@/lib/types';
import { formatDateShort } from '@/lib/formatters';

interface CombinedPriceChartProps {
  globalData: GlobalOilEntry[];
  thaiData?: ThaiRetailEntry[];
  events: PriceEvent[];
  locale: Locale;
  messages: {
    date: string;
    price: string;
    brent: string;
    wti: string;
    mops: string;
    usdPerBbl: string;
    thbPerLiter: string;
    gasohol95: string;
    dieselB7: string;
    globalPrices: string;
    thaiPrices: string;
  };
}

interface ChartDataPoint {
  date: string;
  rawDate: string;
  // Global prices (USD/bbl)
  brent: number | null;
  wti: number | null;
  mopsDiesel: number | null;
  // Thai retail prices (THB/L)
  gasohol95: number | null;
  dieselB7: number | null;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    color: string;
    dataKey: string;
  }>;
  label?: string;
}

// Sci-Fi Neon Color palette with glow effects
const COLORS = {
  brent: '#00f0ff', // Cyan
  wti: '#00ff88', // Green
  mops: '#ffdd00', // Yellow
  gasohol95: '#bf00ff', // Purple
  dieselB7: '#ff3366', // Red
};

/**
 * Custom Tooltip Component for the combined chart - Sci-Fi Style
 */
function CustomTooltip({ active, payload, label, messages }: ChartTooltipProps & { messages: CombinedPriceChartProps['messages'] }) {
  if (!active || !payload || !label) {
    return null;
  }

  // Separate global and Thai prices
  const globalPrices = payload.filter((p) => ['brent', 'wti', 'mopsDiesel'].includes(p.dataKey));
  const thaiPrices = payload.filter((p) => ['gasohol95', 'dieselB7'].includes(p.dataKey));

  return (
    <div className="chart-tooltip" style={{ minWidth: '220px' }}>
      <p className="font-semibold text-white mb-3 pb-2 border-b border-[rgba(0,240,255,0.2)]"
         style={{ textShadow: '0 0 10px rgba(0,240,255,0.3)' }}>
        {label}
      </p>
      
      {globalPrices.length > 0 && (
        <div className="mb-2">
          <p className="text-xs font-medium text-[rgba(0,240,255,0.7)] mb-1 uppercase tracking-wider">
            {messages.globalPrices} ({messages.usdPerBbl})
          </p>
          {globalPrices.map((entry, index) => (
            <p key={index} className="flex items-center justify-between gap-4 text-sm py-0.5">
              <span className="flex items-center gap-2">
                <span
                  className="w-3 h-0.5 rounded"
                  style={{ 
                    backgroundColor: entry.color,
                    boxShadow: `0 0 6px ${entry.color}`
                  }}
                />
                <span className="text-[rgba(255,255,255,0.6)]">{entry.name}:</span>
              </span>
              <span className="font-mono font-medium" style={{ color: entry.color, textShadow: `0 0 8px ${entry.color}` }}>
                ${entry.value.toFixed(2)}
              </span>
            </p>
          ))}
        </div>
      )}
      
      {thaiPrices.length > 0 && (
        <div>
          <p className="text-xs font-medium text-[rgba(191,0,255,0.7)] mb-1 uppercase tracking-wider">
            {messages.thaiPrices} ({messages.thbPerLiter})
          </p>
          {thaiPrices.map((entry, index) => (
            <p key={index} className="flex items-center justify-between gap-4 text-sm py-0.5">
              <span className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-sm"
                  style={{ 
                    backgroundColor: entry.color,
                    boxShadow: `0 0 6px ${entry.color}`
                  }}
                />
                <span className="text-[rgba(255,255,255,0.6)]">{entry.name}:</span>
              </span>
              <span className="font-mono font-medium" style={{ color: entry.color, textShadow: `0 0 8px ${entry.color}` }}>
                ฿{entry.value.toFixed(2)}
              </span>
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Combined Price Chart Component - Sci-Fi Style
 * Displays global oil prices (Line) and Thai retail prices (Bar) with dual Y-axes
 */
export default function CombinedPriceChart({
  globalData,
  thaiData,
  events,
  locale,
  messages,
}: CombinedPriceChartProps) {
  // Merge global and Thai data by date
  const chartData: ChartDataPoint[] = globalData.map((globalEntry) => {
    const thaiEntry = thaiData?.find((t) => t.date === globalEntry.date);
    return {
      date: formatDateShort(globalEntry.date, locale),
      rawDate: globalEntry.date,
      brent: globalEntry.brent,
      wti: globalEntry.wti,
      mopsDiesel: globalEntry.mopsDiesel,
      gasohol95: thaiEntry?.gasohol95 ?? null,
      dieselB7: thaiEntry?.dieselB7 ?? null,
    };
  });

  // Calculate Y-axis domains with tighter bounds to show variations
  const allGlobalPrices = globalData.flatMap((d) => [d.brent, d.wti, d.mopsDiesel].filter((v): v is number => v !== null));
  const globalDataMin = allGlobalPrices.length > 0 ? Math.min(...allGlobalPrices) : 0;
  const globalDataMax = allGlobalPrices.length > 0 ? Math.max(...allGlobalPrices) : 100;
  const globalRange = globalDataMax - globalDataMin;
  // Use 5% padding on each side for tighter zoom
  const globalMin = globalDataMin - (globalRange * 0.05);
  const globalMax = globalDataMax + (globalRange * 0.05);

  const allThaiPrices = thaiData?.flatMap((d) => [d.gasohol95, d.dieselB7].filter((v): v is number => v !== null)) ?? [];
  const thaiDataMin = allThaiPrices.length > 0 ? Math.min(...allThaiPrices) : 20;
  const thaiDataMax = allThaiPrices.length > 0 ? Math.max(...allThaiPrices) : 40;
  const thaiRange = thaiDataMax - thaiDataMin;
  // Use 5% padding on each side for tighter zoom
  const thaiMin = thaiDataMin - (thaiRange * 0.05);
  const thaiMax = thaiDataMax + (thaiRange * 0.05);

  // Get event dates for vertical lines
  const eventDates = events.map((e) => formatDateShort(e.date, locale));

  // Custom legend formatter
  const legendFormatter = (value: string, entry: { type?: string }) => {
    const isLine = ['brent', 'wti', 'mops'].some(key => value.toLowerCase().includes(key));
    return (
      <span className="text-sm font-medium text-[rgba(255,255,255,0.7)]">
        {value}
        {isLine && <span className="ml-1 text-xs text-[rgba(0,240,255,0.5)]">(Line)</span>}
        {!isLine && <span className="ml-1 text-xs text-[rgba(191,0,255,0.5)]">(Bar)</span>}
      </span>
    );
  };

  return (
    <div className="card corner-decoration">
      {/* Chart Title */}
      <div className="px-3 pt-3 pb-2">
        <h3 className="text-base font-semibold text-white tracking-wide"
            style={{ 
              textShadow: '0 0 15px rgba(0,240,255,0.3)',
              fontFamily: "'Orbitron', sans-serif"
            }}>
          <span className="text-[var(--neon-blue)]">⬡</span>{' '}
          {locale === 'th' ? 'กราฟเปรียบเทียบราคาน้ำมันโลกและราคาขายปลีกไทย' : 'Global Oil Prices vs Thai Retail Prices'}
        </h3>
        <p className="text-xs text-[rgba(255,255,255,0.4)] mt-1">
          <span className="text-[var(--neon-blue)]">━━</span>{' '}
          {locale === 'th' 
            ? 'เส้น: ราคาน้ำมันโลก (USD/บาร์เรล)'
            : 'Lines: Global prices (USD/bbl)'}
          {' | '}
          <span className="text-[var(--neon-purple)]">▮▮</span>{' '}
          {locale === 'th' 
            ? 'แท่ง: ราคาขายปลีกไทย (บาท/ลิตร)'
            : 'Bars: Thai retail prices (THB/L)'}
        </p>
      </div>

      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartData}
            margin={{ top: 20, right: 70, left: 20, bottom: 60 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,240,255,0.1)" />
            
            {/* X-Axis: Date */}
            <XAxis
              dataKey="date"
              tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.5)' }}
              tickLine={{ stroke: 'rgba(0,240,255,0.2)' }}
              axisLine={{ stroke: 'rgba(0,240,255,0.2)' }}
              angle={-45}
              textAnchor="end"
              height={80}
              interval="preserveStartEnd"
            />
            
            {/* Left Y-Axis: Global Prices (USD/bbl) */}
            <YAxis
              yAxisId="left"
              domain={[globalMin, globalMax]}
              tick={{ fontSize: 10, fill: COLORS.brent }}
              tickLine={{ stroke: COLORS.brent }}
              axisLine={{ stroke: COLORS.brent, strokeWidth: 1 }}
              tickFormatter={(value) => `$${value.toFixed(0)}`}
              label={{
                value: messages.usdPerBbl,
                angle: -90,
                position: 'insideLeft',
                style: { fill: COLORS.brent, fontSize: 10, fontWeight: 500 },
                offset: 5,
              }}
            />
            
            {/* Right Y-Axis: Thai Prices (THB/L) */}
            <YAxis
              yAxisId="right"
              orientation="right"
              domain={[thaiMin, thaiMax]}
              tick={{ fontSize: 10, fill: COLORS.dieselB7 }}
              tickLine={{ stroke: COLORS.dieselB7 }}
              axisLine={{ stroke: COLORS.dieselB7, strokeWidth: 1 }}
              tickFormatter={(value) => `฿${value.toFixed(0)}`}
              label={{
                value: messages.thbPerLiter,
                angle: 90,
                position: 'insideRight',
                style: { fill: COLORS.dieselB7, fontSize: 10, fontWeight: 500 },
                offset: 5,
              }}
            />
            
            <Tooltip content={<CustomTooltip messages={messages} />} />
            
            <Legend
              wrapperStyle={{ fontSize: '11px', paddingTop: '15px' }}
              iconType="circle"
              formatter={legendFormatter}
            />
            
            {/* Event Vertical Lines */}
            {events.map((event, index) => {
              const eventDate = formatDateShort(event.date, locale);
              return (
                <ReferenceLine
                  key={index}
                  x={eventDate}
                  yAxisId="left"
                  stroke="#ff3366"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  label={{
                    value: locale === 'th' ? event.label_th : event.label_en,
                    position: 'top',
                    fill: '#ff3366',
                    fontSize: 9,
                    fontWeight: 500,
                    angle: -45,
                    offset: 10,
                  }}
                />
              );
            })}
            
            {/* Thai Price Bars (Right Axis) */}
            <Bar
              yAxisId="right"
              dataKey="gasohol95"
              name={messages.gasohol95}
              fill={COLORS.gasohol95}
              fillOpacity={0.7}
              barSize={10}
            />
            <Bar
              yAxisId="right"
              dataKey="dieselB7"
              name={messages.dieselB7}
              fill={COLORS.dieselB7}
              fillOpacity={0.7}
              barSize={10}
            />
            
            {/* Global Price Lines (Left Axis) */}
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="brent"
              name={messages.brent}
              stroke={COLORS.brent}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 2, stroke: '#0a0a0f', fill: COLORS.brent }}
            />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="wti"
              name={messages.wti}
              stroke={COLORS.wti}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 2, stroke: '#0a0a0f', fill: COLORS.wti }}
            />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="mopsDiesel"
              name={messages.mops}
              stroke={COLORS.mops}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 2, stroke: '#0a0a0f', fill: COLORS.mops }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Event Legend */}
      {events.length > 0 && (
        <div className="mt-3 pt-3 border-t border-[rgba(0,240,255,0.1)] px-3 pb-3">
          <h4 className="text-xs font-medium text-[rgba(255,255,255,0.5)] mb-2 uppercase tracking-wider">
            <span className="text-[var(--neon-red)]">⬡</span>{' '}
            {locale === 'th' ? 'เหตุการณ์สำคัญ' : 'Key Events'}
          </h4>
          <div className="space-y-1">
            {events.map((event, index) => (
              <div key={index} className="flex items-center gap-2 text-xs">
                <span className="w-4 h-0.5" style={{ 
                  backgroundColor: 'var(--neon-red)',
                  borderStyle: 'dashed',
                  boxShadow: '0 0 6px rgba(255,51,102,0.5)'
                }} />
                <span className="text-[rgba(255,255,255,0.4)]">{formatDateShort(event.date, locale)}</span>
                <span className="text-[rgba(255,255,255,0.7)] font-medium">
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
