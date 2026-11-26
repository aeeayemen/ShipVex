import React from 'react';
import { useLanguage } from '../context/LanguageContext';

export const Footer: React.FC = () => {
  const { lang } = useLanguage();
  const isAr = lang === 'ar';

  return (
    <footer className="bg-slate-900 text-slate-400 text-xs py-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-slate-800">
          {/* Brand Info */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#0071DC] to-[#004F9A] p-0.5 flex items-center justify-center">
                <img src="/shipvex-logo.png" alt="ShipVex" className="w-full h-full object-contain rounded-md" />
              </div>
              <span className="text-base font-extrabold text-white tracking-tight">ShipVex</span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              {isAr
                ? 'منصة شحن ولوجستيات ذكية توفر تسعير الشحن المباشر وتتبع الطرود والتنسيق الفوري مع متجر أيسليكسا.'
                : 'Smart Shipping & Freight logistics peer. Providing dynamic freight rates, transit SLAs, and automated fulfillment consensus for Aislexa and the Worldwide Agentic Web.'}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h5 className="font-bold text-white uppercase text-[11px] tracking-wider mb-3">
              {isAr ? 'الحلول اللوجستية' : 'Logistics Solutions'}
            </h5>
            <ul className="space-y-2 text-xs">
              <li><a href="#calculator" className="hover:text-white transition-colors">{isAr ? 'حاسبة الأسعار الفورية' : 'Instant Rate Estimator'}</a></li>
              <li><a href="#tracking" className="hover:text-white transition-colors">{isAr ? 'متتبع الشحنات' : 'Shipment Tracker'}</a></li>
              <li><a href="#services" className="hover:text-white transition-colors">{isAr ? 'الشحن الجوي السريع' : 'Priority Air Express'}</a></li>
              <li><a href="#services" className="hover:text-white transition-colors">{isAr ? 'الشحن البري الإقليمي' : 'Regional Ground Freight'}</a></li>
            </ul>
          </div>

          {/* Peer Spec */}
          <div>
            <h5 className="font-bold text-white uppercase text-[11px] tracking-wider mb-3">
              {isAr ? 'بروتوكول الشبكة' : 'Agentic Web Protocol'}
            </h5>
            <ul className="space-y-2 text-xs">
              <li><a href="#protocol" className="hover:text-white transition-colors">{isAr ? 'مواصفات MVP Profile 0.3' : 'MVP Profile 0.3 Specification'}</a></li>
              <li><a href="/agents/agent-manifest.json" target="_blank" className="hover:text-white transition-colors">agent-manifest.json</a></li>
              <li><a href="/agents/shipvex_shipping.network.json" target="_blank" className="hover:text-white transition-colors">shipvex_shipping.network.json</a></li>
              <li><a href="#protocol" className="hover:text-white transition-colors">{isAr ? 'نموذج عزل المفاتيح' : 'Zero-Key Isolation Model'}</a></li>
            </ul>
          </div>

          {/* Compliance & Status */}
          <div>
            <h5 className="font-bold text-white uppercase text-[11px] tracking-wider mb-3">
              {isAr ? 'حالة الشبكة' : 'Peer Network Status'}
            </h5>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-emerald-400 font-mono text-[11px]">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>{isAr ? 'CORS مفعّل (Origin: *)' : 'CORS Enabled (Origin: *)'}</span>
              </div>
              <div className="flex items-center gap-2 text-blue-300 font-mono text-[11px]">
                <i className="fa-solid fa-shield-halved text-xs"></i>
                <span>{isAr ? 'حماية sly_data بالرفض الافتراضي' : 'Strict sly_data Deny-by-Default'}</span>
              </div>
              <div className="text-[11px] text-slate-500 pt-2">
                {isAr ? 'عقدة شحن خارجية متكاملة مع متجر أيسليكسا.' : 'External peer node designed for Aislexa storefront and compliant caller runtimes.'}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-500 text-[11px]">
          <p>© 2026 ShipVex Global Logistics. Worldwide Agentic Web MVP Profile 0.3.</p>
          <div className="flex items-center gap-4">
            <span className="font-mono text-slate-400">Network ID: shipvex_shipping</span>
            <span>·</span>
            <span className="font-mono text-slate-400">Front Man: rate_calculator</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
