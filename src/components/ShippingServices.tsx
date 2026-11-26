import React from 'react';
import { useLanguage } from '../context/LanguageContext';

export const ShippingServices: React.FC = () => {
  const { lang, t } = useLanguage();
  const isAr = lang === 'ar';

  const services = [
    {
      icon: 'fa-solid fa-plane-departure',
      title: isAr ? 'الشحن الجوي السريع (Priority Air)' : 'Priority Air Express',
      tag: isAr ? '1–2 يوم عمل' : '1–2 Business Days',
      color: 'blue',
      price: isAr ? 'يبدأ من $14.50' : 'From $14.50',
      description: isAr
        ? 'شحن جوي سريع ومضمون للملابس والإكسسوارات والطرود الحساسة مع تتبع GPS مباشر.'
        : 'Guaranteed rapid air courier for garments, accessories, and sensitive cargo. Real-time GPS flight telemetry with customs pre-clearance.',
      features: isAr
        ? ['توصيل في اليوم التالي للمدن الكبرى', 'تتبع كامل عبر الرسائل والبريد', 'تغطية تأمينية حتى $500']
        : ['Next-day delivery to major metros', 'Full tracking via SMS & email', 'Up to $500 included coverage'],
    },
    {
      icon: 'fa-solid fa-truck-moving',
      title: isAr ? 'الشحن البري الإقليمي' : 'Regional Ground Freight',
      tag: isAr ? '3–5 أيام عمل' : '3–5 Business Days',
      color: 'emerald',
      price: isAr ? 'من $8.50 (مجاني فوق $100)' : 'From $8.50 (Free > $100)',
      description: isAr
        ? 'نقل بري مجدول عبر الولايات بتكلفة اقتصادية للطلبات المتعددة والصناديق الكبيرة.'
        : 'Scheduled multi-zone road transportation. Cost-effective logistics for multi-item cart orders, bulk cartons, and wholesale consignments.',
      features: isAr
        ? ['شحن مجاني تلقائي فوق $100', 'كفاءة تجميع المسارات', 'تغليف صديق للبيئة']
        : ['Automated free shipping over $100', 'Consolidated route efficiency', 'FSC-certified recyclable packaging'],
    },
    {
      icon: 'fa-solid fa-bolt',
      title: isAr ? 'التوصيل السريع في نفس اليوم' : 'Same-Day Metro Dispatch',
      tag: isAr ? 'اليوم بحلول 7:00 مساءً' : 'Today by 7:00 PM',
      color: 'amber',
      price: isAr ? 'يبدأ من $24.00' : 'From $24.00',
      description: isAr
        ? 'تجهيز محلي فوري؛ الطلبات المؤكدة قبل الساعة 2:00 مساءً تُرسل في نفس اليوم.'
        : 'Hyperlocal warehouse fulfillment. Orders confirmed before the 2:00 PM cutoff dispatch on the same calendar day with courier tracking.',
      features: isAr
        ? ['موعد إقفال 2:00 مساءً', 'توصيل مباشر من الباب للباب', 'دعم الدفع اللاتلامسي']
        : ['Strict 2:00 PM order cutoff', 'Direct door-to-door courier', 'Optional Contactless COD'],
    },
    {
      icon: 'fa-solid fa-globe',
      title: isAr ? 'التوجيه اللوجستي العابر للمناطق' : 'Cross-Border & Customs Routing',
      tag: isAr ? 'تغطية تجارية شاملة' : 'Worldwide Agentic Delivery',
      color: 'indigo',
      price: isAr ? 'يُحسب حسب المنطقة' : 'Calculated Per Zone',
      description: isAr
        ? 'حساب تلقائي للرسوم والتوجيه اللوجستي عبر شبكات التجارة المتصلة.'
        : 'Autonomous duty calculation, HTS code verification, and zero-touch cross-border clearance for global agentic commerce networks.',
      features: isAr
        ? ['تخليص مسبق للبيانات', 'تصنيف قياسي للشحنات', 'توافق متعدد العملات']
        : ['Pre-cleared customs clearance', 'Harmonized tariff classification', 'Multi-currency compliance'],
    },
  ];

  return (
    <section id="services" className="py-12 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-10">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0071DC] bg-blue-50 px-2.5 py-1 rounded-md uppercase tracking-wider mb-2">
            <i className="fa-solid fa-cubes-stacked text-[10px]"></i>
            <span>{isAr ? 'الحلول التجارية' : 'Commercial Solutions'}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {t.servicesTitle}
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            {t.servicesSubtitle}
          </p>
        </div>

        {/* Services 4-Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((s, idx) => (
            <div
              key={idx}
              className="bg-[#F8FAFC] border border-slate-200 hover:border-[#0071DC]/40 rounded-2xl p-6 transition-all hover:shadow-md flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-[#0071DC] group-hover:bg-[#0071DC] group-hover:text-white transition-all flex items-center justify-center shadow-2xs">
                    <i className={`${s.icon} text-sm`}></i>
                  </div>
                  <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">
                    {s.tag}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 group-hover:text-[#0071DC] transition-colors">
                  {s.title}
                </h3>
                <div className="text-xs font-mono font-bold text-[#004F9A] mt-1">{s.price}</div>

                <p className="text-xs text-slate-500 mt-3 leading-relaxed">
                  {s.description}
                </p>

                <ul className="mt-4 space-y-2 text-[11px] text-slate-600 border-t border-slate-200/60 pt-3">
                  {s.features.map((feat, fIdx) => (
                    <li key={fIdx} className="flex items-center gap-2">
                      <i className="fa-solid fa-check text-emerald-600 text-[10px]"></i>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-200/60">
                <a
                  href="#calculator"
                  className="text-xs font-bold text-[#0071DC] hover:text-[#0057A8] flex items-center gap-1 group-hover:gap-1.5 transition-all"
                >
                  <span>Estimate this tier</span>
                  <i className="fa-solid fa-arrow-right text-[10px]"></i>
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
