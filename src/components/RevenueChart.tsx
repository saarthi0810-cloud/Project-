/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Calendar, Clock, BarChart3, TrendingUp, Info } from 'lucide-react';
import { AnalysisResults } from '../data/mockData';

interface RevenueChartProps {
  metrics: AnalysisResults;
  currency: string;
}

export default function RevenueChart({ metrics, currency }: RevenueChartProps) {
  const [chartMode, setChartMode] = useState<'revenue' | 'orders'>('revenue');
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null);
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);
  const [hoveredHour, setHoveredHour] = useState<number | null>(null);

  const months = metrics.monthlySales;
  const days = metrics.dayOfWeekSales;
  const hours = metrics.hourlySales;

  // 1. Calculations for Monthly Trend SVG
  const monthlyMaxRevenue = Math.max(...months.map(m => m.revenue)) || 1;
  const monthlyMaxOrders = Math.max(...months.map(m => m.ordersCount)) || 1;
  
  const width = 640;
  const height = 220;
  const paddingLeft = 50;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 40;
  
  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const getMonthX = (index: number) => {
    return paddingLeft + (index / (months.length - 1)) * chartWidth;
  };

  const getMonthY = (value: number) => {
    const max = chartMode === 'revenue' ? monthlyMaxRevenue : monthlyMaxOrders;
    return paddingTop + chartHeight - (value / max) * chartHeight;
  };

  // Generate SVG path for Monthly Trend line
  const generateLinePath = () => {
    if (months.length === 0) return '';
    return months.map((m, idx) => {
      const x = getMonthX(idx);
      const y = getMonthY(chartMode === 'revenue' ? m.revenue : m.ordersCount);
      return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');
  };

  // Generate Area SVG path
  const generateAreaPath = () => {
    if (months.length === 0) return '';
    const linePath = generateLinePath();
    const startX = getMonthX(0);
    const endX = getMonthX(months.length - 1);
    const bottomY = paddingTop + chartHeight;
    return `${linePath} L ${endX} ${bottomY} L ${startX} ${bottomY} Z`;
  };

  // 2. Weekly Bar Chart Calculations
  const maxDayVal = Math.max(...days.map(d => chartMode === 'revenue' ? d.revenue : d.ordersCount)) || 1;
  const dayBarWidth = 32;
  const dayBarGap = 16;
  const dayChartWidth = (dayBarWidth + dayBarGap) * days.length + 30;

  // 3. Hourly line chart helper
  const maxHourVal = Math.max(...hours.map(h => chartMode === 'revenue' ? h.revenue : h.ordersCount)) || 1;

  // Formatting helper
  const formatYAxisLabel = (val: number) => {
    if (chartMode === 'orders') return val.toString();
    if (val >= 1000) return `${currency}${(val / 1000).toFixed(0)}k`;
    return `${currency}${val}`;
  };

  const getPeakSeasonExplanation = () => {
    const highestMonth = [...months].sort((a, b) => b.revenue - a.revenue)[0];
    const lowestMonth = [...months].sort((a, b) => a.revenue - b.revenue)[0];
    
    if (!highestMonth || !lowestMonth) return '';
    
    return `Sales activity peaks dramatically in **${highestMonth.monthLabel}** (${currency}${highestMonth.revenue.toLocaleString()} in sales), driven heavily by seasonal shopping surges, while the slowest month is typically **${lowestMonth.monthLabel}** (${currency}${lowestMonth.revenue.toLocaleString()}). This highlights a strong seasonal purchasing cadence.`;
  };

  const getWeeklyPatternExplanation = () => {
    const sortedDays = [...days].sort((a, b) => b.revenue - a.revenue);
    const peakDay = sortedDays[0]?.dayName;
    const quietDay = sortedDays[sortedDays.length - 1]?.dayName;

    return `Weekly purchasing peaks on **${peakDay}** and experiences a calm period on **${quietDay}**. Focusing advertising outreach or flash promotions on active buying days can amplify click rates and conversion efficiency.`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="revenue-analysis-section">
      {/* 1. Main Monthly Sales Trend */}
      <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between" id="monthly-trend-card">
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-600">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 font-display">Monthly Revenue & Volume Trend</h3>
                <p className="text-xs text-slate-500">Chronological distribution over the past 12 months</p>
              </div>
            </div>

            {/* Selector Toggles */}
            <div className="flex bg-slate-100 p-1 rounded-lg self-start text-xs font-medium font-display">
              <button
                onClick={() => setChartMode('revenue')}
                className={`px-3 py-1.5 rounded-md transition-colors ${
                  chartMode === 'revenue'
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Revenue
              </button>
              <button
                onClick={() => setChartMode('orders')}
                className={`px-3 py-1.5 rounded-md transition-colors ${
                  chartMode === 'orders'
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Order Volume
              </button>
            </div>
          </div>

          {/* Sparkline/Area Chart Canvas */}
          <div className="mt-6 relative h-[240px] w-full" id="monthly-trend-canvas">
            <svg className="w-full h-[220px]" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid meet">
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
                const y = paddingTop + ratio * chartHeight;
                const max = chartMode === 'revenue' ? monthlyMaxRevenue : monthlyMaxOrders;
                const gridVal = max * (1 - ratio);
                return (
                  <g key={idx}>
                    <line
                      x1={paddingLeft}
                      y1={y}
                      x2={width - paddingRight}
                      y2={y}
                      stroke="#f1f5f9"
                      strokeWidth="1"
                    />
                    <text
                      x={paddingLeft - 8}
                      y={y + 4}
                      fill="#94a3b8"
                      className="text-[9px] font-mono text-right"
                      textAnchor="end"
                    >
                      {formatYAxisLabel(Math.round(gridVal))}
                    </text>
                  </g>
                );
              })}

              {/* Area Under Curve */}
              <path
                d={generateAreaPath()}
                fill="url(#chartGradient)"
              />

              {/* Main Line */}
              <path
                d={generateLinePath()}
                fill="none"
                stroke="#4f46e5"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Interaction Points and Bars */}
              {months.map((m, idx) => {
                const x = getMonthX(idx);
                const val = chartMode === 'revenue' ? m.revenue : m.ordersCount;
                const y = getMonthY(val);
                const isHovered = hoveredMonth === idx;

                return (
                  <g key={idx}>
                    {/* Invisible vertical bar for easy hover targeting */}
                    <rect
                      x={x - 18}
                      y={paddingTop}
                      width="36"
                      height={chartHeight}
                      fill="transparent"
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredMonth(idx)}
                      onMouseLeave={() => setHoveredMonth(null)}
                    />
                    
                    {/* Grid indicator line on hover */}
                    {isHovered && (
                      <line
                        x1={x}
                        y1={paddingTop}
                        x2={x}
                        y2={paddingTop + chartHeight}
                        stroke="#818cf8"
                        strokeWidth="1"
                        strokeDasharray="4 4"
                      />
                    )}

                    {/* Data dot */}
                    <circle
                      cx={x}
                      cy={y}
                      r={isHovered ? 6 : 4}
                      fill={isHovered ? '#4f46e5' : '#ffffff'}
                      stroke="#4f46e5"
                      strokeWidth={isHovered ? 2.5 : 1.75}
                      className="transition-all duration-150"
                    />

                    {/* X-Axis labels (alternate labels for mobile room if needed, but display-font fits) */}
                    {idx % 2 === 0 && (
                      <text
                        x={x}
                        y={height - 18}
                        fill="#64748b"
                        className="text-[10px] font-display font-medium"
                        textAnchor="middle"
                      >
                        {m.monthLabel.split(' ')[0]}
                      </text>
                    )}
                    {idx % 2 !== 0 && (
                      <text
                        x={x}
                        y={height - 6}
                        fill="#94a3b8"
                        className="text-[9px] font-display"
                        textAnchor="middle"
                      >
                        {m.monthLabel.split(' ')[0]}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>

            {/* Custom Interactive HTML Tooltip */}
            {hoveredMonth !== null && (
              <div
                className="absolute z-20 bg-slate-950/95 backdrop-blur-xs text-white rounded-lg p-2.5 shadow-lg border border-slate-800 text-[11px] font-sans w-40 pointer-events-none transition-all duration-100"
                style={{
                  left: `${Math.min(getMonthX(hoveredMonth) - 20, width - 170)}px`,
                  top: `${Math.max(getMonthY(chartMode === 'revenue' ? months[hoveredMonth].revenue : months[hoveredMonth].ordersCount) - 75, 10)}px`
                }}
              >
                <div className="font-semibold text-slate-300 border-b border-slate-800 pb-1 mb-1 font-display">
                  {months[hoveredMonth].monthLabel}
                </div>
                <div className="flex justify-between gap-2 mt-0.5 font-mono">
                  <span className="text-slate-400">Gross Rev:</span>
                  <span className="text-emerald-400 font-semibold">{currency}{months[hoveredMonth].revenue.toLocaleString()}</span>
                </div>
                <div className="flex justify-between gap-2 mt-0.5 font-mono">
                  <span className="text-slate-400">Net Rev:</span>
                  <span className="text-indigo-400">{currency}{months[hoveredMonth].netRevenue.toLocaleString()}</span>
                </div>
                <div className="flex justify-between gap-2 mt-0.5 font-mono">
                  <span className="text-slate-400">Orders:</span>
                  <span className="text-blue-400">{months[hoveredMonth].ordersCount}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Beginner Analyst Interpretation */}
        <div className="mt-4 bg-slate-50 border border-slate-100 rounded-lg p-3.5 flex gap-2.5 text-xs text-slate-600 leading-relaxed">
          <Info className="w-4.5 h-4.5 text-indigo-500 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-slate-800 font-display">Analyst Insight:</span>{' '}
            <span dangerouslySetInnerHTML={{ __html: getPeakSeasonExplanation() }}></span>
          </div>
        </div>
      </div>

      {/* 2. Weekly & Daily sales pattern */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between" id="weekly-trends-card">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-teal-50 border border-teal-100 text-teal-600">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 font-display">Day of Week Performance</h3>
              <p className="text-xs text-slate-500">Order distributions across weekdays</p>
            </div>
          </div>

          <div className="mt-8 relative flex justify-center items-end h-[180px]" id="weekly-chart-container">
            {/* Custom Bar Chart */}
            <div className="flex items-end justify-between w-full h-[150px] px-2 border-b border-slate-100">
              {days.map((day, idx) => {
                const val = chartMode === 'revenue' ? day.revenue : day.ordersCount;
                const pct = (val / maxDayVal) * 100;
                const isHovered = hoveredDay === idx;

                return (
                  <div
                    key={day.dayName}
                    className="flex flex-col items-center flex-1 group cursor-pointer"
                    onMouseEnter={() => setHoveredDay(idx)}
                    onMouseLeave={() => setHoveredDay(null)}
                  >
                    {/* Bar value on top */}
                    <span className={`text-[9px] font-mono transition-opacity duration-150 mb-1 ${
                      isHovered ? 'opacity-100 text-indigo-600 font-semibold' : 'opacity-0 group-hover:opacity-100 text-slate-500'
                    }`}>
                      {chartMode === 'revenue' ? `${currency}${Math.round(val / 1000)}k` : val}
                    </span>

                    {/* Styled rounded bar */}
                    <div className="w-7 bg-slate-100 rounded-t-md relative overflow-hidden" style={{ height: `${Math.max(4, pct * 1.1)}px` }}>
                      <div
                        className={`absolute inset-0 rounded-t-md transition-all duration-300 ${
                          isHovered ? 'bg-indigo-600' : 'bg-indigo-400 group-hover:bg-indigo-500'
                        }`}
                      />
                    </div>

                    {/* Short Day name */}
                    <span className="text-[10px] font-display font-medium text-slate-500 mt-2">
                      {day.dayName.substring(0, 3)}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Float Tooltip */}
            {hoveredDay !== null && (
              <div
                className="absolute z-20 bg-slate-950/95 backdrop-blur-xs text-white rounded-lg p-2 shadow-lg border border-slate-800 text-[11px] font-sans w-36 pointer-events-none"
                style={{
                  bottom: '65px'
                }}
              >
                <div className="font-semibold text-slate-200 border-b border-slate-800 pb-0.5 mb-1 font-display">
                  {days[hoveredDay].dayName}
                </div>
                <div className="flex justify-between gap-1 font-mono">
                  <span className="text-slate-400">Revenue:</span>
                  <span className="text-indigo-400 font-semibold">{currency}{days[hoveredDay].revenue.toLocaleString()}</span>
                </div>
                <div className="flex justify-between gap-1 font-mono">
                  <span className="text-slate-400">Orders:</span>
                  <span className="text-blue-400">{days[hoveredDay].ordersCount}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Short explanation for weekly trends */}
        <div className="mt-4 bg-slate-50 border border-slate-100 rounded-lg p-3 text-xs text-slate-600 leading-relaxed">
          <span className="font-semibold text-slate-800 font-display">Weekly Pattern:</span>{' '}
          {getWeeklyPatternExplanation()}
        </div>
      </div>
    </div>
  );
}
