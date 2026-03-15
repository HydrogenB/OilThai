# Combined Dual-Axis Chart Implementation Plan

## Overview

Combine Global Oil Prices and Thai Retail Prices into a single chart with dual Y-axes for easier comparative analysis.

## Current State Analysis

### Existing Components

1. **GlobalPriceChart.tsx** - Line chart showing 30-day trend of:
   - Brent Crude (USD/bbl): ~$90-100 range
   - WTI (USD/bbl): ~$88-98 range
   - MOPS Diesel (USD/bbl): ~$148-155 range

2. **FuelBreakdownChart.tsx** - Bar chart showing current Thai price structure:
   - Ex-refinery cost, taxes, funds, margin (THB/L): ~28-40 range

### Data Sources

- `data/prices.json` - Global oil prices (30-day time series)
- `data/structure.json` - Thai price structure (snapshot only)

## Architecture

```mermaid
graph TD
    A[Data Sources] --> B[Extended prices.json]
    A --> C[PTT SOAP API]
    C --> D[fetch-ptt.ts Script]
    D --> B
    B --> E[CombinedPriceChart Component]
    E --> F[Left Y-Axis: Global Prices USD/bbl]
    E --> G[Right Y-Axis: Thai Retail THB/L]
    E --> H[Shared X-Axis: Date]
    E --> I[Professional Legend and Tooltips]
```

## Data Structure Changes

### 1. New Type: ThaiRetailEntry

```typescript
// Add to src/lib/types.ts
export interface ThaiRetailEntry {
  date: string; // ISO date YYYY-MM-DD
  gasohol95: number; // THB/L
  dieselB7: number; // THB/L
}
```

### 2. Extended PricesJson

```typescript
export interface PricesJson {
  meta: BuildMeta;
  globalOil: GlobalOilEntry[];
  events: PriceEvent[];
  latestRetail: LatestRetail;
  thaiRetailHistory?: ThaiRetailEntry[]; // NEW: 30-day history
}
```

## Component Design

### CombinedPriceChart.tsx

```mermaid
graph LR
    subgraph Chart Structure
        A[ResponsiveContainer] --> B[ComposedChart]
        B --> C[XAxis - Date]
        B --> D[YAxis Left - USD/bbl]
        B --> E[YAxis Right - THB/L]
        B --> F[CartesianGrid]
        B --> G[Tooltip]
        B --> H[Legend]
        B --> I[Line - Brent]
        B --> J[Line - WTI]
        B --> K[Line - MOPS]
        B --> L[Line - Gasohol95]
        B --> M[Line - DieselB7]
    end
```

### Key Features

1. **Dual Y-Axes**
   - Left axis: Global oil prices (USD/bbl) - Blue theme
   - Right axis: Thai retail prices (THB/L) - Orange/Red theme

2. **Line Series**
   - Brent Crude (blue solid)
   - WTI (green solid)
   - MOPS Diesel (amber solid)
   - Gasohol 95 (purple dashed)
   - Diesel B7 (red dashed)

3. **Professional Styling**
   - Clear chart title
   - Descriptive axis labels with units
   - Interactive legend with toggle capability
   - Rich tooltips showing all values
   - Event markers for key dates

4. **Responsive Design**
   - Adapts to container width
   - Mobile-friendly touch interactions

## Implementation Steps

### Phase 1: Data Layer

1. **Extend type definitions** in `src/lib/types.ts`
   - Add ThaiRetailEntry interface
   - Update PricesJson interface

2. **Update fetch-ptt.ts script**
   - Add function to fetch historical data for 30 days
   - Store results in prices.json under thaiRetailHistory

3. **Populate sample data**
   - Add 30-day historical Thai retail prices to prices.json

### Phase 2: Component Layer

4. **Create CombinedPriceChart.tsx**
   - Use Recharts ComposedChart with dual Y-axes
   - Implement custom tooltip showing both USD and THB values
   - Add professional legend with clear labels

5. **Update i18n messages**
   - Add new chart labels to th.json and en.json
   - Include axis labels, legend items, tooltips

### Phase 3: Integration

6. **Update page.tsx**
   - Replace separate GlobalPriceChart with CombinedPriceChart
   - Pass both globalOil and thaiRetailHistory data

7. **Add CSS styling**
   - Professional chart container styling
   - Responsive adjustments

### Phase 4: Testing

8. **Verify rendering**
   - Test dual axis scaling
   - Verify tooltip functionality
   - Check legend interactions
   - Test responsive behavior

## Color Scheme

| Series | Color | Hex Code | Style |
|--------|-------|----------|-------|
| Brent | Blue | #3B82F6 | Solid |
| WTI | Green | #10B981 | Solid |
| MOPS | Amber | #F59E0B | Solid |
| Gasohol 95 | Purple | #8B5CF6 | Dashed |
| Diesel B7 | Red | #EF4444 | Dashed |

## Sample Chart Configuration

```tsx
<ComposedChart data={combinedData}>
  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
  
  {/* Left Y-Axis: Global Prices */}
  <YAxis
    yAxisId="left"
    domain={[80, 160]}
    tick={{ fontSize: 12, fill: '#6B7280' }}
    label={{ value: 'USD/บาร์เรล', angle: -90, position: 'insideLeft' }}
  />
  
  {/* Right Y-Axis: Thai Prices */}
  <YAxis
    yAxisId="right"
    orientation="right"
    domain={[25, 40]}
    tick={{ fontSize: 12, fill: '#6B7280' }}
    label={{ value: 'บาท/ลิตร', angle: 90, position: 'insideRight' }}
  />
  
  <XAxis dataKey="date" />
  <Tooltip content={<CustomTooltip />} />
  <Legend />
  
  {/* Global Price Lines */}
  <Line yAxisId="left" dataKey="brent" stroke="#3B82F6" />
  <Line yAxisId="left" dataKey="wti" stroke="#10B981" />
  <Line yAxisId="left" dataKey="mopsDiesel" stroke="#F59E0B" />
  
  {/* Thai Price Lines */}
  <Line yAxisId="right" dataKey="gasohol95" stroke="#8B5CF6" strokeDasharray="5 5" />
  <Line yAxisId="right" dataKey="dieselB7" stroke="#EF4444" strokeDasharray="5 5" />
</ComposedChart>
```

## Files to Modify

1. `src/lib/types.ts` - Add ThaiRetailEntry type
2. `data/prices.json` - Add thaiRetailHistory array
3. `scripts/fetch-ptt.ts` - Add historical fetch function
4. `src/components/CombinedPriceChart.tsx` - New component
5. `src/app/page.tsx` - Use new chart component
6. `src/messages/th.json` - Add Thai labels
7. `src/messages/en.json` - Add English labels
8. `src/app/globals.css` - Add chart styling (if needed)

## Success Criteria

- [ ] Single chart displays both global and Thai price data
- [ ] Dual Y-axes with appropriate scales
- [ ] Clear legend identifying all series
- [ ] Professional tooltips with formatted values
- [ ] Responsive design works on mobile
- [ ] i18n support for Thai and English
- [ ] No performance degradation
