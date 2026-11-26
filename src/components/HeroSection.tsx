import React from 'react';
import { useLanguage } from '../context/LanguageContext';

interface Props {
  onOpenAssistant: () => void;
}

export const HeroSection: React.FC<Props> = ({ onOpenAssistant }) => {
  const { t, lang } = useLanguage();
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-white via-[#F2F4F7] to-white border-b border-slate-200 py-12 lg:py-16">
      {/* Subtle background logistics geometric elements */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-blue-100/50 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-96 h-96 bg-[#FFC220]/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-3xl">
          {/* Trust Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-[#004F9A] text-xs font-semibold mb-5 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>{t.heroBadge}</span>
            <span className="text-slate-300">|</span>
            <span className="text-[#0071DC] font-mono">shipvex_shipping</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
            {t.heroTitle}
          </h1>

          {/* Subtitle */}
          <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed font-normal">
            {t.heroSubtitle}
          </p>

          {/* Value Props Grid */}
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 text-start">
            <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
              <div className="w-7 h-7 rounded-lg bg-blue-50 text-[#0071DC] flex items-center justify-center mb-2">
                <i className="fa-solid fa-truck-fast text-xs"></i>
              </div>
              <div className="text-xs font-bold text-slate-900">{lang === 'ar' ? 'توصيل سريع ونفس اليوم' : 'Same-Day & Express'}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">{lang === 'ar' ? 'إقفال تلقائي 2:00 مساءً' : '2:00 PM automated cutoff'}</div>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
              <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-2">
                <i className="fa-solid fa-shield-halved text-xs"></i>
              </div>
              <div className="text-xs font-bold text-slate-900">{lang === 'ar' ? 'صفر تسريب للمفاتيح' : 'Zero Secret Leakage'}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">{lang === 'ar' ? 'عزل كامل لمفاتيح BYOK' : 'No caller BYOK keys received'}</div>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
              <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center mb-2">
                <i className="fa-solid fa-lock text-xs"></i>
              </div>
              <div className="text-xs font-bold text-slate-900">{lang === 'ar' ? 'عزل بيانات sly_data' : 'sly_data Isolation'}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">{lang === 'ar' ? 'حماية بالرفض الافتراضي' : 'Deny-by-default boundary'}</div>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
              <div className="w-7 h-7 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center mb-2">
                <i className="fa-solid fa-microchip text-xs"></i>
              </div>
              <div className="text-xs font-bold text-slate-900">{lang === 'ar' ? 'تنفيذ محلي بالمتصفح' : 'In-Browser Local'}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">{lang === 'ar' ? 'يعمل بأمان مع المتاجر' : 'Executes in caller tab'}</div>
            </div>
          </div>

          {/* Quick CTA Links */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#calculator"
              className="px-5 py-2.5 rounded-xl bg-[#0071DC] hover:bg-[#0057A8] text-white text-sm font-semibold shadow-md shadow-[#0071DC]/20 transition-all flex items-center gap-2"
            >
              <i className="fa-solid fa-calculator text-xs"></i>
              <span>{t.heroCalcCta}</span>
            </a>

            <button
              onClick={onOpenAssistant}
              className="px-5 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-sm font-semibold shadow-xs transition-all flex items-center gap-2 cursor-pointer"
            >
              <i className="fa-solid fa-robot text-xs text-[#0071DC]"></i>
              <span>{t.dispatchBtn}</span>
            </button>

            <a
              href="#protocol"
              className="px-4 py-2.5 rounded-xl text-slate-600 hover:text-slate-900 text-sm font-semibold flex items-center gap-1.5 transition-colors"
            >
              <span>Peer Specs (MVP 0.3)</span>
              <i className="fa-solid fa-arrow-right text-xs text-slate-400"></i>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
