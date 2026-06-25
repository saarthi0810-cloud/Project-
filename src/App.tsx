/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  STORE_PRESETS, 
  generateStoreOrders, 
  analyzeEcomDataset, 
  parseCSVToOrders, 
  Order 
} from './data/mockData';
import MetricCards from './components/MetricCards';
import RevenueChart from './components/RevenueChart';
import ProductAnalysis from './components/ProductAnalysis';
import CustomerInsights from './components/CustomerInsights';
import GrowthRecommendations from './components/GrowthRecommendations';
import { 
  Sparkles, 
  Upload, 
  Database, 
  Tag, 
  Info, 
  AlertCircle, 
  CheckCircle2, 
  X,
  FileSpreadsheet
} from 'lucide-react';

export default function App() {
  // State for active preset or imported dataset
  const [activePresetId, setActivePresetId] = useState<string>('apex_tech');
  const [customOrders, setCustomOrders] = useState<Order[] | null>(null);
  const [customStoreName, setCustomStoreName] = useState<string>('');
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState<boolean>(false);

  // Load the current active preset
  const activePreset = useMemo(() => {
    return STORE_PRESETS.find(p => p.id === activePresetId) || STORE_PRESETS[0];
  }, [activePresetId]);

  // Compute active order list
  const activeOrders = useMemo(() => {
    if (customOrders) {
      return customOrders;
    }
    return generateStoreOrders(activePreset);
  }, [customOrders, activePreset]);

  // Analyze dataset
  const activeAnalysis = useMemo(() => {
    return analyzeEcomDataset(activeOrders, activePreset.products);
  }, [activeOrders, activePreset]);

  // Active currency
  const currency = customOrders ? '$' : activePreset.currency;

  // Handle CSV file drop / uploads
  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportError(null);
    setImportSuccess(false);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = parseCSVToOrders(text);
        
        if (parsed.length === 0) {
          setImportError('Could not parse any records. Ensure your file contains headers such as "date", "revenue/amount/price", and "product".');
          return;
        }

        setCustomOrders(parsed);
        setCustomStoreName(file.name.replace(/\.[^/.]+$/, '')); // strip extension
        setImportSuccess(true);
      } catch (err) {
        setImportError('Failed to parse file. Ensure it is a valid comma-separated CSV spreadsheet.');
      }
    };
    reader.onerror = () => {
      setImportError('Error reading file.');
    };
    reader.readAsText(file);
  };

  // Reset custom imported store and fallback to presets
  const handleResetImport = () => {
    setCustomOrders(null);
    setCustomStoreName('');
    setImportSuccess(false);
    setImportError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50/70 py-6 px-4 sm:px-6 lg:px-8 font-sans selection:bg-indigo-100 selection:text-indigo-900" id="app-root">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* TOP BRAND HEADER (HUMBLE & CLEAN DESIGNS) */}
        <header className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-200 pb-5 gap-4" id="main-header">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs bg-indigo-600 text-white font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm">
                Analyst Deck
              </span>
              <span className="text-xs text-slate-400 font-mono">Ver 2.6.25</span>
            </div>
            <h1 className="text-3xl font-bold font-display text-slate-900 tracking-tight mt-1.5">
              E-commerce Data Analyst Dashboard
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Interactive transactional metrics, behavioral analytics, and growth opportunity forecasts
            </p>
          </div>

          {/* Dataset Control Hub */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 bg-white border border-slate-200 p-2 rounded-xl shadow-xs" id="control-hub">
            
            {/* Presets Toggle List */}
            {!customOrders && (
              <div className="flex bg-slate-100 p-1 rounded-lg text-xs font-medium font-display">
                {STORE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => setActivePresetId(preset.id)}
                    className={`px-3 py-1.5 rounded-md transition-all ${
                      activePresetId === preset.id
                        ? 'bg-white text-indigo-700 shadow-xs font-semibold'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            )}

            {/* Custom File status indicator */}
            {customOrders && (
              <div className="flex items-center gap-2 bg-indigo-50/50 border border-indigo-100 rounded-lg px-3 py-1.5 text-xs text-indigo-800 font-display font-medium">
                <FileSpreadsheet className="w-4 h-4 text-indigo-600" />
                <span>Uploaded: <strong>{customStoreName}</strong></span>
                <button
                  onClick={handleResetImport}
                  className="p-1 rounded-full hover:bg-indigo-100 text-indigo-500 hover:text-indigo-800 transition-colors cursor-pointer"
                  title="Return to Presets"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* CSV File Uploader Trigger */}
            {!customOrders && (
              <label className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-dashed border-indigo-300 text-indigo-600 bg-indigo-50/30 hover:bg-indigo-50 hover:border-indigo-400 text-xs font-semibold cursor-pointer transition-all duration-150 font-display">
                <Upload className="w-3.5 h-3.5" />
                <span>Import CSV Dataset</span>
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleCSVUpload}
                  className="hidden"
                />
              </label>
            )}
          </div>
        </header>

        {/* ALERTS SECTION (Success / Errors) */}
        {(importError || importSuccess) && (
          <div className="animate-fade-in" id="notification-bar">
            {importError && (
              <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3.5 rounded-xl text-xs flex gap-2.5 items-start">
                <AlertCircle className="w-4.5 h-4.5 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold font-display">Import Error:</span> {importError}
                </div>
              </div>
            )}
            {importSuccess && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3.5 rounded-xl text-xs flex justify-between items-start">
                <div className="flex gap-2.5 items-start">
                  <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold font-display">Import Successful:</span> Loaded <strong>{activeOrders.length} transactions</strong> from spreadsheet. Every KPI, visual chart, trend breakdown, and recommendation list on this dashboard is now fully recalculated from your custom data!
                  </div>
                </div>
                <button
                  onClick={() => setImportSuccess(false)}
                  className="text-emerald-500 hover:text-emerald-800 font-bold font-display text-[10px]"
                >
                  Dismiss
                </button>
              </div>
            )}
          </div>
        )}

        {/* METADATA OVERVIEW BANNER */}
        <div className="bg-linear-to-r from-slate-900 to-indigo-950 text-white rounded-2xl p-6 shadow-md border border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden" id="metadata-banner">
          {/* Subtle Background Radial Accent */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="space-y-1.5 relative z-10">
            <span className="text-[10px] bg-indigo-500/30 text-indigo-300 font-bold px-2 py-0.5 rounded-md uppercase tracking-wider font-mono">
              Active Store Profile
            </span>
            <h2 className="text-xl font-bold text-slate-100 font-display">
              {customOrders ? customStoreName : activePreset.name}
            </h2>
            <p className="text-xs text-slate-300">
              {customOrders 
                ? 'Custom user-uploaded spreadsheet dataset containing transaction logs.' 
                : `Store Industry: ${activePreset.industry} (AOV Target: ${activePreset.currency}${activePreset.aovTarget})`
              }
            </p>
          </div>

          <div className="flex items-center gap-3 relative z-10" id="metadata-pills">
            <div className="bg-slate-800/80 border border-slate-700/60 p-2.5 rounded-lg text-center min-w-24">
              <span className="block text-[9px] text-slate-400 font-display uppercase tracking-wider">Duration Span</span>
              <span className="text-xs font-mono font-semibold text-slate-200 mt-1 block">
                {activeOrders.length > 0 
                  ? `${activeOrders[0].date} to ${activeOrders[activeOrders.length - 1].date}`
                  : 'N/A'
                }
              </span>
            </div>

            <div className="bg-slate-800/80 border border-slate-700/60 p-2.5 rounded-lg text-center min-w-24">
              <span className="block text-[9px] text-slate-400 font-display uppercase tracking-wider">Total Records</span>
              <span className="text-xs font-mono font-semibold text-slate-200 mt-1 block">
                {activeOrders.length.toLocaleString()} Orders
              </span>
            </div>
          </div>
        </div>

        {/* 1. EXECUTIVE SUMMARY SECTION (KPI GRID) */}
        <section className="space-y-3" id="executive-summary-section">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold font-display text-slate-800">Executive Summary</h2>
            <div className="h-0.5 bg-slate-200 grow rounded-full" />
          </div>
          
          <MetricCards metrics={activeAnalysis} currency={currency} />
        </section>

        {/* 2. REVENUE TRENDS & CYCLES SECTION */}
        <section className="space-y-3" id="revenue-section">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold font-display text-slate-800">Revenue & Trends Analysis</h2>
            <div className="h-0.5 bg-slate-200 grow rounded-full" />
          </div>

          <RevenueChart metrics={activeAnalysis} currency={currency} />
        </section>

        {/* 3. PRODUCT BREAKDOWN SECTION */}
        <section className="space-y-3" id="products-section">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold font-display text-slate-800">Product & Category Analysis</h2>
            <div className="h-0.5 bg-slate-200 grow rounded-full" />
          </div>

          <ProductAnalysis metrics={activeAnalysis} currency={currency} />
        </section>

        {/* 4. CUSTOMER BEHAVIOR COHORTS SECTION */}
        <section className="space-y-3" id="customers-section">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold font-display text-slate-800">Customer Cohort & Behavior Insights</h2>
            <div className="h-0.5 bg-slate-200 grow rounded-full" />
          </div>

          <CustomerInsights metrics={activeAnalysis} currency={currency} />
        </section>

        {/* 5. FUTURE OPPORTUNITIES & RECS SECTION */}
        <section className="space-y-3" id="recommendations-section">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold font-display text-slate-800">Growth Projections & Strategic Recommendations</h2>
            <div className="h-0.5 bg-slate-200 grow rounded-full" />
          </div>

          <GrowthRecommendations metrics={activeAnalysis} currency={currency} />
        </section>

        {/* FOOTER */}
        <footer className="text-center pt-8 pb-4 text-slate-400 text-xs border-t border-slate-200 font-display" id="main-footer">
          <p>© 2026 E-commerce Analyst Deck. All metrics computed dynamically client-side in React 19.</p>
        </footer>

      </div>
    </div>
  );
}
