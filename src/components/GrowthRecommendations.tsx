/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sparkles, ArrowRight, TrendingUp, Sliders, AlertTriangle, Lightbulb, CheckCircle2 } from 'lucide-react';
import { AnalysisResults } from '../data/mockData';

interface GrowthRecommendationsProps {
  metrics: AnalysisResults;
  currency: string;
}

export default function GrowthRecommendations({ metrics, currency }: GrowthRecommendationsProps) {
  // Slider states for growth simulation
  const [aovBoost, setAovBoost] = useState<number>(0); // 0% to 30% increase
  const [loyaltyBoost, setLoyaltyBoost] = useState<number>(0); // 0% to 20% order volume increase from returning VIPs
  const [cartRecoveryBoost, setCartRecoveryBoost] = useState<number>(0); // 0% to 15% increase in total orders

  const forecasts = metrics.nextThreeMonthsForecast;
  const riskCusts = metrics.riskCustomers;
  const bundles = metrics.bundleRecommendations;

  // Calculate current baseline totals
  const baseRevenue = metrics.totalRevenue;
  const baseAov = metrics.averageOrderValue;
  const baseOrders = metrics.totalOrders;

  // Compute Simulated Outputs in Real-time based on sliders
  const simulatedAov = parseFloat((baseAov * (1 + aovBoost / 100)).toFixed(2));
  const simulatedOrders = Math.round(baseOrders * (1 + (loyaltyBoost + cartRecoveryBoost) / 100));
  const simulatedRevenue = parseFloat((simulatedOrders * simulatedAov).toFixed(2));
  const incrementalGain = parseFloat((simulatedRevenue - baseRevenue).toFixed(2));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in" id="growth-recommendations-section">
      {/* 1. Growth Strategy Simulator Panel */}
      <div className="lg:col-span-2 bg-slate-900 text-white rounded-xl border border-slate-800 p-6 shadow-xl flex flex-col justify-between" id="simulator-card">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                <Sliders className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-100 font-display">Growth Strategy Simulator</h3>
                <p className="text-xs text-slate-400">Tweak levers below to project future earnings growth</p>
              </div>
            </div>
            <span className="text-[10px] bg-indigo-500/20 text-indigo-300 font-semibold px-2 py-0.5 rounded-md uppercase font-mono tracking-wider">
              Sandbox
            </span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed mb-6 font-display">
            E-commerce growth relies on moving three basic levers: Average Transaction Size (AOV), Customer Return Frequency (Loyalty), and Checkout Conversions (Cart Recovery).
          </p>

          {/* Silder Controls */}
          <div className="space-y-5" id="slider-controls">
            {/* Lever 1: AOV Boost */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-300 font-display">AOV Lift (Upselling & Free Shipping threshold)</span>
                <span className="text-emerald-400 font-mono font-medium">+{aovBoost}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="30"
                step="5"
                value={aovBoost}
                onChange={(e) => setAovBoost(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
              <p className="text-[10px] text-slate-400 leading-none">
                Applying a minimum free-shipping limit of 15% above your current AOV will push buyers to add extra items to their carts.
              </p>
            </div>

            {/* Lever 2: Loyalty Boost */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-300 font-display">Retention Lift (VIP program & Winback campaigns)</span>
                <span className="text-emerald-400 font-mono font-medium">+{loyaltyBoost}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="20"
                step="2.5"
                value={loyaltyBoost}
                onChange={(e) => setLoyaltyBoost(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
              <p className="text-[10px] text-slate-400 leading-none">
                Targeting VIPs and re-engaging at-risk customers increases total order frequency.
              </p>
            </div>

            {/* Lever 3: Cart Recovery Boost */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-300 font-display">Conversion Rate Optimization (Cart Abandonment Email Flows)</span>
                <span className="text-emerald-400 font-mono font-medium">+{cartRecoveryBoost}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="15"
                step="2.5"
                value={cartRecoveryBoost}
                onChange={(e) => setCartRecoveryBoost(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
              <p className="text-[10px] text-slate-400 leading-none">
                Sending automated recovery reminders captures abandoned items, raising transaction conversion volume.
              </p>
            </div>
          </div>
        </div>

        {/* Real-time Simulated Outputs */}
        <div className="mt-8 border-t border-slate-800 pt-5 grid grid-cols-1 md:grid-cols-3 gap-4" id="simulation-metrics-panel">
          {/* Simulated AOV */}
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800/80">
            <span className="text-[10px] text-slate-500 uppercase font-display font-semibold">Simulated AOV</span>
            <div className="text-lg font-bold font-mono text-slate-100 mt-1">
              {currency}{simulatedAov}
            </div>
            <span className="text-[10px] text-slate-400">Baseline: {currency}{baseAov}</span>
          </div>

          {/* Simulated Orders */}
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800/80">
            <span className="text-[10px] text-slate-500 uppercase font-display font-semibold">Simulated Orders</span>
            <div className="text-lg font-bold font-mono text-slate-100 mt-1">
              {simulatedOrders.toLocaleString()}
            </div>
            <span className="text-[10px] text-slate-400">Baseline: {baseOrders.toLocaleString()}</span>
          </div>

          {/* Simulated Profit Incremental Gain */}
          <div className="bg-slate-950 p-3 rounded-lg border border-indigo-900/60 ring-1 ring-indigo-500/20">
            <span className="text-[10px] text-indigo-400 uppercase font-display font-semibold flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Projected Revenue Gain
            </span>
            <div className="text-lg font-bold font-mono text-emerald-400 mt-1">
              +{currency}{incrementalGain.toLocaleString()}
            </div>
            <span className="text-[10px] text-slate-300">Total: {currency}{simulatedRevenue.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* 2. Forecasts & Business Win-back checklists */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between" id="forecast-checklist-card">
        <div className="space-y-5">
          {/* Forecast Predictions */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-600">
                <TrendingUp className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold text-slate-500 font-display uppercase tracking-wider">Next-Quarter Sales Forecast</h4>
            </div>

            <div className="space-y-2 mt-3" id="forecast-list">
              {forecasts.map((f) => (
                <div key={f.monthLabel} className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-100 rounded-lg text-xs font-display">
                  <span className="font-semibold text-slate-700">{f.monthLabel}</span>
                  <div className="text-right">
                    <span className="font-mono text-slate-900 font-bold">
                      {currency}{f.predictedRevenue.toLocaleString()}
                    </span>
                    <span className="block text-[9px] text-slate-400 font-mono">
                      Bound: {currency}{f.confidenceLow.toLocaleString()} - {currency}{f.confidenceHigh.toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Customer Retention Inactivity Alert */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 rounded-lg bg-rose-50 border border-rose-100 text-rose-600">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold text-slate-500 font-display uppercase tracking-wider">VIP Churn Risk Winback</h4>
            </div>

            {riskCusts.length > 0 ? (
              <div className="space-y-2 mt-3" id="churn-list">
                <p className="text-[10px] text-slate-500 leading-normal">
                  These high-value patrons haven't ordered recently. Reach out to them immediately to recover sales.
                </p>
                {riskCusts.slice(0, 3).map((rc) => (
                  <div key={rc.email} className="p-2 border border-slate-100 rounded-lg flex justify-between items-center text-xs font-display bg-slate-50/50">
                    <div>
                      <span className="font-semibold text-slate-800">{rc.name}</span>
                      <span className="block text-[9px] text-rose-500 font-mono">Inactive {rc.daysInactive} days</span>
                    </div>
                    <div className="text-right">
                      <span className="font-mono text-slate-700 font-medium text-[11px] block">
                        Valued: {currency}{rc.totalSpend.toLocaleString()}
                      </span>
                      <button
                        onClick={() => alert(`Simulating winback discount email dispatched to: ${rc.email}`)}
                        className="text-[9px] text-indigo-600 hover:text-indigo-800 font-bold tracking-tight hover:underline cursor-pointer"
                      >
                        Email Promo
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic mt-2">All customer cohorts actively buying!</p>
            )}
          </div>
        </div>

        {/* Product Bundling Advice */}
        <div className="mt-4 bg-indigo-50 border border-indigo-100 rounded-lg p-3 text-xs text-slate-700 leading-relaxed flex gap-2">
          <Lightbulb className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-slate-800 font-display">Bundle Strategy opportunity:</span>{' '}
            {bundles.length > 0 ? (
              <span>
                Promote buying items from **{bundles[0].primaryCategory}** and **{bundles[0].frequentNextCategory}** together! {bundles[0].rationale}
              </span>
            ) : (
              <span>Standardize bundle discount promos to push cross-category baskets.</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
