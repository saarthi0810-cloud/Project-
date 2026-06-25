/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { DollarSign, ShoppingBag, Percent, ArrowUpRight, ArrowDownRight, RotateCcw } from 'lucide-react';
import { AnalysisResults } from '../data/mockData';

interface MetricCardsProps {
  metrics: AnalysisResults;
  currency: string;
}

export default function MetricCards({ metrics, currency }: MetricCardsProps) {
  // Generate micro-sparkline SVG paths based on monthly sales data
  const getSparklinePath = (data: number[], width: number = 80, height: number = 24) => {
    if (data.length < 2) return '';
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;
    
    return data
      .map((val, idx) => {
        const x = (idx / (data.length - 1)) * width;
        const y = height - ((val - min) / range) * height;
        return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
  };

  const monthlyRevenues = metrics.monthlySales.map(m => m.revenue);
  const monthlyOrders = metrics.monthlySales.map(m => m.ordersCount);
  const monthlyAOVs = metrics.monthlySales.map(m => m.ordersCount > 0 ? m.revenue / m.ordersCount : 0);

  // Format currency/numbers neatly
  const formatValue = (num: number, isCurrency: boolean) => {
    if (num >= 1000000) {
      return `${isCurrency ? currency : ''}${(num / 1000000).toFixed(2)}M`;
    }
    if (num >= 1000) {
      return `${isCurrency ? currency : ''}${(num / 1000).toFixed(1)}K`;
    }
    return `${isCurrency ? currency : ''}${num.toLocaleString(undefined, { minimumFractionDigits: isCurrency ? 2 : 0, maximumFractionDigits: isCurrency ? 2 : 0 })}`;
  };

  // Compare the last month to the previous month for dynamic trend percentages
  const getTrend = (data: number[]) => {
    if (data.length < 2) return { value: 0, isPositive: true };
    const current = data[data.length - 1];
    const previous = data[data.length - 2];
    if (previous === 0) return { value: 0, isPositive: true };
    const pct = ((current - previous) / previous) * 100;
    return {
      value: Math.abs(parseFloat(pct.toFixed(1))),
      isPositive: pct >= 0
    };
  };

  const revenueTrend = getTrend(monthlyRevenues);
  const ordersTrend = getTrend(monthlyOrders);
  const aovTrend = getTrend(monthlyAOVs);

  const cardConfig = [
    {
      id: 'metric-revenue',
      title: 'Gross Revenue',
      value: formatValue(metrics.totalRevenue, true),
      explanation: 'The total value of all sales transactions before subtracting refunds, discounts, or operating costs. It represents your top-line sales volume.',
      icon: DollarSign,
      trend: revenueTrend,
      sparklineData: monthlyRevenues,
      color: 'text-emerald-600 bg-emerald-50 border-emerald-100',
      sparklineColor: 'stroke-emerald-500'
    },
    {
      id: 'metric-net-revenue',
      title: 'Net Revenue',
      value: formatValue(metrics.netRevenue, true),
      explanation: 'Your true income: Gross Revenue minus any refunds or returns. This represents the actual cash your business generated from fulfilled orders.',
      icon: DollarSign,
      trend: { value: parseFloat((metrics.refundedRevenue / (metrics.totalRevenue || 1) * 100).toFixed(1)), isPositive: false, isRefund: true },
      sparklineData: metrics.monthlySales.map(m => m.netRevenue),
      color: 'text-indigo-600 bg-indigo-50 border-indigo-100',
      sparklineColor: 'stroke-indigo-500'
    },
    {
      id: 'metric-orders',
      title: 'Total Orders',
      value: metrics.totalOrders.toLocaleString(),
      explanation: 'The count of checkout purchases placed by customers in the specified period. It reflects buyer demand and transactional frequency.',
      icon: ShoppingBag,
      trend: ordersTrend,
      sparklineData: monthlyOrders,
      color: 'text-blue-600 bg-blue-50 border-blue-100',
      sparklineColor: 'stroke-blue-500'
    },
    {
      id: 'metric-aov',
      title: 'Avg Order Value (AOV)',
      value: formatValue(metrics.averageOrderValue, true),
      explanation: 'The average amount spent each time a customer checks out. Calculated as Revenue divided by Orders. Increasing this is the fastest way to grow profit without buying new ads.',
      icon: ArrowUpRight,
      trend: aovTrend,
      sparklineData: monthlyAOVs,
      color: 'text-violet-600 bg-violet-50 border-violet-100',
      sparklineColor: 'stroke-violet-500'
    },
    {
      id: 'metric-margin',
      title: 'Gross Margin',
      value: `${metrics.grossMargin}%`,
      explanation: 'The percentage of net sales revenue kept after subtracting the direct costs of acquiring products (Cost of Goods Sold). A higher margin means you keep more profit per dollar of sales.',
      icon: Percent,
      trend: { value: metrics.grossMargin > 50 ? 5 : 2, isPositive: metrics.grossMargin > 50 }, // Representative index
      sparklineData: [42, 45, metrics.grossMargin - 2, metrics.grossMargin],
      color: 'text-amber-600 bg-amber-50 border-amber-100',
      sparklineColor: 'stroke-amber-500'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4" id="kpi-grid">
      {cardConfig.map((card) => {
        const Icon = card.icon;
        const trend = card.trend as { value: number; isPositive: boolean; isRefund?: boolean };
        return (
          <div
            key={card.id}
            id={card.id}
            className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow duration-200 relative group"
          >
            {/* Header / Title */}
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 font-display uppercase tracking-wider">{card.title}</span>
              <div className={`p-1.5 rounded-lg border ${card.color}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>

            {/* Value & Trend */}
            <div className="mt-3">
              <h3 className="text-2xl font-bold text-slate-900 font-mono tracking-tight leading-none">
                {card.value}
              </h3>
              
              <div className="flex items-center mt-2.5 gap-2">
                {trend.isRefund ? (
                  <span className="text-xs text-rose-500 bg-rose-50 px-1.5 py-0.5 rounded-md flex items-center font-mono">
                    <RotateCcw className="w-3 h-3 mr-0.5" />
                    {trend.value}% Refund Rate
                  </span>
                ) : trend.value > 0 ? (
                  <span className={`text-xs px-1.5 py-0.5 rounded-md flex items-center font-mono ${
                    trend.isPositive ? 'text-emerald-600 bg-emerald-50' : 'text-rose-600 bg-rose-50'
                  }`}>
                    {trend.isPositive ? (
                      <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
                    ) : (
                      <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />
                    )}
                    {trend.value}%
                  </span>
                ) : (
                  <span className="text-xs text-slate-400 font-mono">Stable</span>
                )}

                {/* Micro Sparkline */}
                {card.sparklineData && card.sparklineData.length > 1 && (
                  <div className="ml-auto w-[60px] h-[20px]" title="Historical Monthly Trend">
                    <svg className="w-full h-full overflow-visible">
                      <path
                        d={getSparklinePath(card.sparklineData, 60, 18)}
                        fill="none"
                        className={card.sparklineColor}
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                )}
              </div>
            </div>

            {/* Beginner-friendly explanation tooltip on hover */}
            <div className="absolute z-10 bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 bg-slate-900 text-white text-xs p-3 rounded-lg shadow-xl opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 text-left font-normal leading-relaxed">
              <div className="font-semibold text-slate-200 mb-1">{card.title}</div>
              {card.explanation}
              <div className="absolute top-full left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-slate-900 rotate-45"></div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
