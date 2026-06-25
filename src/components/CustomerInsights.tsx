/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Users, CreditCard, ShoppingCart, Award, Info } from 'lucide-react';
import { AnalysisResults } from '../data/mockData';

interface CustomerInsightsProps {
  metrics: AnalysisResults;
  currency: string;
}

export default function CustomerInsights({ metrics, currency }: CustomerInsightsProps) {
  const topCusts = metrics.topCustomers.slice(0, 5);
  const segments = metrics.segmentMetrics;
  const payments = metrics.paymentMethodDistribution;

  const getCustomerBehaviorExplanation = () => {
    if (topCusts.length === 0) return '';
    const topLoyalist = topCusts[0];
    
    // Calculate returning vs new revenue ratios
    const totalRev = metrics.totalRevenue || 1;
    const vipShare = ((segments.VIP.revenue / totalRev) * 100).toFixed(0);
    const returningShare = ((segments.Returning.revenue / totalRev) * 100).toFixed(0);
    const newShare = ((segments.New.revenue / totalRev) * 100).toFixed(0);

    let text = `Your highest-spending customer is **${topLoyalist.name}**, who has contributed **${currency}${topLoyalist.totalSpend.toLocaleString()}** over **${topLoyalist.orderCount} orders** (AOV of ${currency}${topLoyalist.avgOrderValue}). `;
    
    text += `Analyzing the customer makeup reveals a highly potent structure: **VIP loyalty accounts for ${vipShare}%** of your total revenue with only ${segments.VIP.customerCount} customers, and **Returning buyers generate ${returningShare}%**. **New first-time customers bring in ${newShare}%**. `;

    text += `VIP buyers spend an average of **${currency}${segments.VIP.avgOrderValue}** per transaction, compared to **${currency}${segments.New.avgOrderValue}** for new buyers. This demonstrates that customer retention yields significantly higher transaction values than raw acquisition.`;

    return text;
  };

  const getPaymentInsight = () => {
    if (payments.length === 0) return '';
    const topPay = payments[0];
    const secondPay = payments[1];

    return `Checkout analysis shows **${topPay.method}** is your buyers' absolute favorite way to pay (**${topPay.count} transactions**), followed by **${secondPay?.method || 'other methods'}**. Ensuring friction-free integrations with these primary channels directly guards against cart checkout abandonment.`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="customer-insights-section">
      {/* 1. Top Customers Ranking */}
      <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between" id="top-customers-card">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="p-1.5 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-600">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 font-display">Top Store Customers</h3>
              <p className="text-xs text-slate-500">Ranked by total lifetime transaction spend</p>
            </div>
          </div>

          <div className="overflow-x-auto" id="customers-table-container">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 text-xs font-semibold uppercase font-display tracking-wider">
                  <th className="py-3 px-2">Customer</th>
                  <th className="py-3 px-2">Segment</th>
                  <th className="py-3 px-2 text-right">Orders</th>
                  <th className="py-3 px-2 text-right">Avg Basket Spend</th>
                  <th className="py-3 px-2 text-right">Total Lifetime Spend</th>
                </tr>
              </thead>
              <tbody>
                {topCusts.map((c) => (
                  <tr key={c.email} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 px-2">
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-800">{c.name}</span>
                        <span className="text-[10px] text-slate-400 font-mono">{c.email}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-2">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full font-display uppercase tracking-wider ${
                        c.segment === 'VIP' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                        c.segment === 'Returning' ? 'bg-indigo-100 text-indigo-800 border border-indigo-200' :
                        'bg-slate-100 text-slate-700'
                      }`}>
                        {c.segment}
                      </span>
                    </td>
                    <td className="py-3.5 px-2 text-right font-mono font-medium text-slate-700">
                      {c.orderCount}
                    </td>
                    <td className="py-3.5 px-2 text-right font-mono text-slate-600">
                      {currency}{c.avgOrderValue.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-2 text-right font-mono font-bold text-slate-900">
                      {currency}{c.totalSpend.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Dynamic customer behavioral insights */}
        <div className="mt-4 bg-slate-50 border border-slate-100 rounded-lg p-3.5 flex gap-2.5 text-xs text-slate-600 leading-relaxed">
          <Info className="w-4.5 h-4.5 text-indigo-500 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-slate-800 font-display">Customer Purchasing Cohorts:</span>{' '}
            <span dangerouslySetInnerHTML={{ __html: getCustomerBehaviorExplanation() }}></span>
          </div>
        </div>
      </div>

      {/* 2. Segments & Payments breakdown */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between" id="customer-segments-card">
        <div className="space-y-6">
          {/* Segment Analysis Block */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 rounded-lg bg-teal-50 border border-teal-100 text-teal-600">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 font-display">Cohort Spending Power</h3>
                <p className="text-xs text-slate-500">Average Transaction size by segment</p>
              </div>
            </div>

            <div className="space-y-3 mt-4" id="segment-bars-container">
              {Object.entries(segments).map(([name, data]) => {
                const maxAvg = Math.max(...Object.values(segments).map(s => s.avgOrderValue)) || 1;
                const widthPct = (data.avgOrderValue / maxAvg) * 100;
                
                const segmentColors: Record<string, string> = {
                  VIP: 'bg-gradient-to-r from-amber-400 to-amber-500',
                  Returning: 'bg-gradient-to-r from-indigo-400 to-indigo-500',
                  New: 'bg-gradient-to-r from-slate-400 to-slate-500'
                };

                return (
                  <div key={name} className="space-y-1">
                    <div className="flex justify-between text-xs font-display">
                      <span className="font-semibold text-slate-700">{name} Cohort ({data.customerCount} customers)</span>
                      <span className="font-mono text-slate-900 font-medium">Avg: {currency}{data.avgOrderValue}</span>
                    </div>
                    <div className="w-full h-3 bg-slate-100 rounded-md overflow-hidden relative">
                      <div
                        className={`h-full rounded-md transition-all duration-500 ${segmentColors[name] || 'bg-slate-400'}`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Checkout / Payments Block */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-600">
                <CreditCard className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold text-slate-500 font-display uppercase tracking-wider">Preferred Payment Method</h4>
            </div>

            <div className="space-y-2 mt-3 text-xs font-display">
              {payments.slice(0, 3).map((p, idx) => {
                const totalCounts = payments.reduce((sum, item) => sum + item.count, 0) || 1;
                const sharePct = ((p.count / totalCounts) * 100).toFixed(0);

                return (
                  <div key={p.method} className="flex items-center justify-between p-2 bg-slate-50 border border-slate-100 rounded-lg">
                    <span className="font-medium text-slate-700 font-display flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full" />
                      {p.method}
                    </span>
                    <span className="font-mono text-slate-500 text-xs">
                      {p.count} checkout ({sharePct}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Short explanation for checkout insights */}
        <div className="mt-4 bg-slate-50 border border-slate-100 rounded-lg p-3 text-xs text-slate-600 leading-relaxed">
          <span className="font-semibold text-slate-800 font-display">Checkout Note:</span>{' '}
          {getPaymentInsight()}
        </div>
      </div>
    </div>
  );
}
