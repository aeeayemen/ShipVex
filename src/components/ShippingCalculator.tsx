import React, { useState, useMemo } from 'react';
import { useLanguage } from '../context/LanguageContext';

interface Props {
  onConsultAI: (prompt: string) => void;
}

export const ShippingCalculator: React.FC<Props> = ({ onConsultAI }) => {
  const { t, lang } = useLanguage();
  const isAr = lang === 'ar';
  const [origin, setOrigin] = useState('Austin Central Hub');
  const [destination, setDestination] = useState('New York, NY 10118');
  const [weightKg, setWeightKg] = useState<number>(1.2);
  const [itemCount, setItemCount] = useState<number>(2);
  const [subtotal, setSubtotal] = useState<number>(120);
  const [speed, setSpeed] = useState<'standard' | 'express' | 'sameday'>('standard');
  const [copiedQuote, setCopiedQuote] = useState(false);

  // Calculation Logic
  const quote = useMemo(() => {
    let baseRate = 8.5;
    let days = 4;
    let label = 'Standard Ground';

    if (speed === 'standard') {
      baseRate = subtotal >= 100 ? 0.0 : 8.5 + (weightKg > 2 ? (weightKg - 2) * 2.5 : 0);
      days = 4;
      label = 'Standard Ground';
    } else if (speed === 'express') {
      baseRate = 14.5 + (weightKg > 1 ? (weightKg - 1) * 3.0 : 0);
      days = 2;
      label = 'Priority Air Express';
    } else if (speed === 'sameday') {
      baseRate = 24.0 + (weightKg > 1 ? (weightKg - 1) * 4.5 : 0);
      days = 0;
      label = 'Same-Day Priority Dispatch';
    }

    // Calculate arrival date
    const arrivalDate = new Date();
    arrivalDate.setDate(arrivalDate.getDate() + (days === 0 ? 0 : days));
    const arrivalFormatted = days === 0
      ? `Today by 7:00 PM (${arrivalDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })})`
      : `${arrivalDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}`;

    return {
      rate: baseRate,
      isFree: baseRate === 0,
      days,
      label,
      arrivalFormatted,
      fuelSurcharge: 0.0,
      packagingIncluded: true,
    };
  }, [origin, destination, weightKg, itemCount, subtotal, speed]);

  const handleCopyQuote = () => {
    const text = `ShipVex Shipping Quote:
- Route: ${origin} -> ${destination}
- Cargo: ${itemCount} items (${weightKg} kg)
- Speed: ${quote.label}
- Estimated Arrival: ${quote.arrivalFormatted}
- Total Freight: $${quote.rate.toFixed(2)} ${quote.isFree ? '(FREE Ground Shipping)' : ''}
Verified by ShipVex Peer Network (rate_calculator)`;
    navigator.clipboard.writeText(text);
    setCopiedQuote(true);
    setTimeout(() => setCopiedQuote(false), 2000);
  };

  const handleAskAI = () => {
    const prompt = `Calculate freight rate and delivery schedule from ${origin} to ${destination} for a ${weightKg} kg package containing ${itemCount} items (order subtotal: $${subtotal}) selecting ${quote.label}.`;
    onConsultAI(prompt);
  };

  return (
    <section id="calculator" className="py-12 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0071DC] bg-blue-50 px-2.5 py-1 rounded-md uppercase tracking-wider mb-2">
              <i className="fa-solid fa-calculator text-[10px]"></i>
              <span>{t.calcBadge}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {t.calcTitle}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {t.calcSubtitle}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-mono hidden sm:inline">
              <i className="fa-solid fa-circle-check text-emerald-500 me-1"></i>
              {isAr ? 'تسعير ديناميكي فوري' : 'Real-Time Dynamic Pricing'}
            </span>
          </div>
        </div>

        {/* Main 2-Column Calculator Box */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-[#F8FAFC] border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
          {/* Left Form: Parameters */}
          <div className="lg:col-span-7 space-y-5">
            {/* Origin & Destination */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  <i className="fa-solid fa-warehouse text-slate-400 me-1"></i>
                  {t.originLabel}
                </label>
                <select
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-[#0071DC] shadow-2xs"
                >
                  <option value="Austin Central Hub">Austin, TX 78701</option>
                  <option value="Ontario Logistics Hub">Ontario, CA 91761</option>
                  <option value="Newark Air Hub">Newark, NJ 07102</option>
                  <option value="Chicago Central Hub">Chicago, IL 60601</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  <i className="fa-solid fa-location-dot text-slate-400 me-1"></i>
                  {t.destLabel}
                </label>
                <select
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-[#0071DC] shadow-2xs"
                >
                  <option value="New York, NY 10118">New York, NY 10118</option>
                  <option value="San Francisco, CA 94102">San Francisco, CA 94102</option>
                  <option value="Chicago, IL 60601">Chicago, IL 60601</option>
                  <option value="Austin, TX 78701">Austin, TX 78701</option>
                </select>
              </div>
            </div>

            {/* Weight, Item Count & Subtotal */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  {t.weightLabel}
                </label>
                <input
                  type="number"
                  min="0.1"
                  max="50"
                  step="0.1"
                  value={weightKg}
                  onChange={(e) => setWeightKg(parseFloat(e.target.value) || 0.1)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-sm text-slate-800 font-mono font-medium focus:outline-none focus:ring-2 focus:ring-[#0071DC]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Items Count
                </label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={itemCount}
                  onChange={(e) => setItemCount(parseInt(e.target.value) || 1)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-sm text-slate-800 font-mono font-medium focus:outline-none focus:ring-2 focus:ring-[#0071DC]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Order Subtotal ($)
                </label>
                <input
                  type="number"
                  min="0"
                  step="5"
                  value={subtotal}
                  onChange={(e) => setSubtotal(parseFloat(e.target.value) || 0)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-sm text-slate-800 font-mono font-medium focus:outline-none focus:ring-2 focus:ring-[#0071DC]"
                />
              </div>
            </div>

            {/* Shipping Speed Selection Tabs */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Shipping Service Tier
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {/* Standard */}
                <button
                  type="button"
                  onClick={() => setSpeed('standard')}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${speed === 'standard'
                    ? 'bg-white border-[#0071DC] ring-2 ring-[#0071DC]/20 shadow-xs'
                    : 'bg-white/60 border-slate-200 hover:bg-white'
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">Standard Ground</span>
                    <i className="fa-solid fa-truck text-[#0071DC] text-xs"></i>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">3–5 Business Days</div>
                  <div className="text-xs font-mono font-bold text-emerald-600 mt-1.5">
                    {subtotal >= 100 ? 'FREE ($0.00)' : '$8.50'}
                  </div>
                </button>

                {/* Express */}
                <button
                  type="button"
                  onClick={() => setSpeed('express')}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${speed === 'express'
                    ? 'bg-white border-[#0071DC] ring-2 ring-[#0071DC]/20 shadow-xs'
                    : 'bg-white/60 border-slate-200 hover:bg-white'
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">Priority Air</span>
                    <i className="fa-solid fa-plane-departure text-[#0071DC] text-xs"></i>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">1–2 Business Days</div>
                  <div className="text-xs font-mono font-bold text-slate-900 mt-1.5">$14.50+</div>
                </button>

                {/* Same-day */}
                <button
                  type="button"
                  onClick={() => setSpeed('sameday')}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${speed === 'sameday'
                    ? 'bg-white border-[#0071DC] ring-2 ring-[#0071DC]/20 shadow-xs'
                    : 'bg-white/60 border-slate-200 hover:bg-white'
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">Same-Day Priority</span>
                    <i className="fa-solid fa-bolt text-[#FFC220] text-xs"></i>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">Today by 7:00 PM</div>
                  <div className="text-xs font-mono font-bold text-slate-900 mt-1.5">$24.00+</div>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Live Quote Card */}
          <div className="lg:col-span-5 flex flex-col justify-between bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Estimated Freight Quote
                </span>
                <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold font-mono px-2 py-0.5 rounded-full border border-emerald-200">
                  Instant SLA
                </span>
              </div>

              {/* Big Price Display */}
              <div className="my-5">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-mono">
                    ${quote.rate.toFixed(2)}
                  </span>
                  {quote.isFree && (
                    <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      Free Ground Qualified
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Guaranteed delivery by: <strong className="text-slate-800">{quote.arrivalFormatted}</strong>
                </p>
              </div>

              {/* Itemized Breakdown */}
              <div className="space-y-2 text-xs py-3 border-t border-slate-100 text-slate-600 font-medium">
                <div className="flex justify-between">
                  <span>Selected Tier:</span>
                  <span className="font-semibold text-slate-800">{quote.label}</span>
                </div>
                <div className="flex justify-between">
                  <span>Cargo Weight &amp; Count:</span>
                  <span className="font-mono text-slate-800">{weightKg} kg ({itemCount} items)</span>
                </div>
                <div className="flex justify-between">
                  <span>Protective FSC Mailer:</span>
                  <span className="text-emerald-600 font-semibold">Included ($0.00)</span>
                </div>
                <div className="flex justify-between">
                  <span>Fuel Surcharge:</span>
                  <span className="text-slate-500 font-mono">$0.00</span>
                </div>
                <div className="flex justify-between">
                  <span>GPS Tracking &amp; SMS:</span>
                  <span className="text-emerald-600 font-semibold">Free Active</span>
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-4 border-t border-slate-100 space-y-2 mt-4">
              <button
                type="button"
                onClick={handleAskAI}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#0071DC] to-[#004F9A] hover:from-[#0057A8] hover:to-[#003B75] text-white text-xs font-semibold shadow-md shadow-[#0071DC]/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <i className="fa-solid fa-robot text-[#FFC220]"></i>
                <span>Ask AI Agent to Verify Route</span>
              </button>

              <button
                type="button"
                onClick={handleCopyQuote}
                className="w-full py-2 px-4 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <i className={`fa-solid ${copiedQuote ? 'fa-circle-check text-emerald-600' : 'fa-copy'}`}></i>
                <span>{copiedQuote ? 'Quote Copied!' : 'Copy Quote Summary'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
