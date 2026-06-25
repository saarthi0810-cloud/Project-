/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Package, Percent, ShoppingCart, TrendingUp, Info } from 'lucide-react';
import { AnalysisResults } from '../data/mockData';

interface ProductAnalysisProps {
  metrics: AnalysisResults;
  currency: string;
}

export default function ProductAnalysis({ metrics, currency }: ProductAnalysisProps) {
  const [showAllProducts, setShowAllProducts] = useState(false);
  const products = metrics.topProducts;
  const categories = metrics.categoryBreakdown;

  // Determine top 5 or all
  const displayedProducts = showAllProducts ? products : products.slice(0, 5);

  const getBestSellerExplanation = () => {
    if (products.length === 0) return '';
    const champion = products[0];
    const runnerUp = products[1];

    let text = `Your #1 absolute champion product is the **${champion.name}** with **${champion.unitsSold} units** sold, generating **${currency}${champion.revenue.toLocaleString()}** in revenue. `;
    if (runnerUp) {
      text += `Following closely is the **${runnerUp.name}** at **${runnerUp.unitsSold} units** (${currency}${runnerUp.revenue.toLocaleString()}). `;
    }
    
    // Highlight discount sensitivity
    const heavilyDiscounted = products.filter(p => p.avgDiscount > 0.15);
    if (heavilyDiscounted.length > 0) {
      text += `Products like the *${heavilyDiscounted[0].name}* are frequently ordered with promotional discounts (averaging ${(heavilyDiscounted[0].avgDiscount * 100).toFixed(0)}% off), indicating high promotional elasticity.`;
    } else {
      text += `Standard pricing holds strong across your catalog, indicating solid customer valuation with minimal discount dependency.`;
    }

    return text;
  };

  const getCategoryInsight = () => {
    if (categories.length === 0) return '';
    const topCat = categories[0];
    const secondCat = categories[1];

    let text = `The **${topCat.category}** division dominates the business, commanding **${topCat.share}%** of all catalog cash inflows (${currency}${topCat.revenue.toLocaleString()}). `;
    if (secondCat) {
      text += `The **${secondCat.category}** division contributes an additional **${secondCat.share}%**. `;
    }
    
    if (topCat.share > 50) {
      text += `Because ${topCat.category} represents over half of total revenue, the business has high dependency on this single product line. Diversifying adjacent inventory categories is highly recommended.`;
    } else {
      text += `Your sales are healthy and well-distributed across several balanced product lines, buffering the business against category-specific supply or demand shocks.`;
    }

    return text;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="product-analysis-section">
      {/* 1. Best Selling Products Table */}
      <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between" id="best-sellers-card">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-600">
                <Package className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 font-display">Best-Selling Products Catalog</h3>
                <p className="text-xs text-slate-500">Ranked by volume (units) sold</p>
              </div>
            </div>

            <button
              onClick={() => setShowAllProducts(!showAllProducts)}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors font-display"
            >
              {showAllProducts ? 'Show Top 5' : 'View All Catalog'}
            </button>
          </div>

          <div className="overflow-x-auto" id="products-table-container">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 text-xs font-semibold uppercase font-display tracking-wider">
                  <th className="py-3 px-2">Rank</th>
                  <th className="py-3 px-2">Product Name</th>
                  <th className="py-3 px-2">Category</th>
                  <th className="py-3 px-2 text-right">Units Sold</th>
                  <th className="py-3 px-2 text-right">Revenue</th>
                  <th className="py-3 px-2 text-right">Avg Promo</th>
                </tr>
              </thead>
              <tbody>
                {displayedProducts.map((p, index) => (
                  <tr key={p.name} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 px-2 font-mono text-xs font-semibold text-slate-400">
                      #{index + 1}
                    </td>
                    <td className="py-3.5 px-2 font-medium text-slate-800">
                      {p.name}
                    </td>
                    <td className="py-3.5 px-2">
                      <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-display">
                        {p.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-2 text-right font-mono font-medium text-slate-900">
                      {p.unitsSold.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-2 text-right font-mono font-semibold text-emerald-600">
                      {currency}{p.revenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-3.5 px-2 text-right font-mono text-xs text-slate-500">
                      {p.avgDiscount > 0 ? (
                        <span className="text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">
                          -{(p.avgDiscount * 100).toFixed(0)}%
                        </span>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Dynamic Product Analyst explanation */}
        <div className="mt-4 bg-slate-50 border border-slate-100 rounded-lg p-3.5 flex gap-2.5 text-xs text-slate-600 leading-relaxed">
          <Info className="w-4.5 h-4.5 text-emerald-500 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-slate-800 font-display">Product Performance:</span>{' '}
            <span dangerouslySetInnerHTML={{ __html: getBestSellerExplanation() }}></span>
          </div>
        </div>
      </div>

      {/* 2. Category Share breakdown */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between" id="category-breakdown-card">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="p-1.5 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-600">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 font-display">Category Contribution</h3>
              <p className="text-xs text-slate-500">Revenue distribution by department</p>
            </div>
          </div>

          {/* Visualizing Category share with stacked clean progress bars */}
          <div className="space-y-4 mt-6" id="category-distribution">
            {categories.map((cat, idx) => {
              // Color patterns based on rank
              const bgColors = ['bg-indigo-600', 'bg-emerald-500', 'bg-violet-500', 'bg-amber-500', 'bg-sky-500', 'bg-rose-500'];
              const colorClass = bgColors[idx % bgColors.length];

              return (
                <div key={cat.category} className="space-y-1">
                  <div className="flex justify-between text-xs font-display">
                    <span className="font-semibold text-slate-700">{cat.category}</span>
                    <span className="font-mono text-slate-500">
                      {currency}{cat.revenue.toLocaleString()} ({cat.share}%)
                    </span>
                  </div>
                  
                  {/* Progress bar container */}
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${colorClass}`}
                      style={{ width: `${cat.share}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dynamic Category analyst explanation */}
        <div className="mt-4 bg-slate-50 border border-slate-100 rounded-lg p-3 text-xs text-slate-600 leading-relaxed">
          <span className="font-semibold text-slate-800 font-display">Category Mix:</span>{' '}
          <span dangerouslySetInnerHTML={{ __html: getCategoryInsight() }}></span>
        </div>
      </div>
    </div>
  );
}
