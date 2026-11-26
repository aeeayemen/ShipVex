import React, { createContext, useContext, useState, useEffect } from 'react';

export type AppLang = 'en' | 'ar';

const STORAGE_KEY = 'app_lang';

/**
 * Resolves ${field}_${lang} with automatic fallback to the opposite language or base field.
 */
export function pickLang<T extends Record<string, any>>(
  row: T | null | undefined,
  field: string,
  lang: AppLang
): string {
  if (!row) return '';
  const primary = row[`${field}_${lang}`];
  if (typeof primary === 'string' && primary.trim()) return primary;
  const fallbackLang: AppLang = lang === 'ar' ? 'en' : 'ar';
  const secondary = row[`${field}_${fallbackLang}`];
  if (typeof secondary === 'string' && secondary.trim()) return secondary;
  const legacy = row[field];
  return typeof legacy === 'string' ? legacy : '';
}

const STATUS_MAP: Record<string, { en: string; ar: string }> = {
  pending: { en: 'Pending', ar: 'قيد الانتظار' },
  confirmed: { en: 'Confirmed', ar: 'تم التأكيد' },
  processing: { en: 'Processing', ar: 'قيد التجهيز' },
  dispatched: { en: 'Dispatched', ar: 'تم الإرسال' },
  in_transit: { en: 'In Transit', ar: 'قيد النقل' },
  'in transit': { en: 'In Transit', ar: 'قيد النقل' },
  out_for_delivery: { en: 'Out for Delivery', ar: 'خرج للتوصيل' },
  'out for delivery': { en: 'Out for Delivery', ar: 'خرج للتوصيل' },
  delivered: { en: 'Delivered', ar: 'تم التسليم' },
  cancelled: { en: 'Cancelled', ar: 'ملغي' },
  active: { en: 'Active', ar: 'نشط' },
  offline: { en: 'Offline', ar: 'غير متصل' },
};

export function translateStatus(status: string | undefined, lang: AppLang): string {
  if (!status) return '';
  const key = status.trim().toLowerCase().replace(/-/g, '_');
  const match = STATUS_MAP[key] || STATUS_MAP[status.trim().toLowerCase()];
  if (match) return match[lang];
  return status;
}

const TRANSLATIONS = {
  en: {
    brandSubtitle: 'Carrier Operations & Logistics',
    announcementBadge: 'Peer Active',
    announcementText: 'External Shipping & Logistics Peer for Aislexa & Worldwide Agentic Web',
    navTrack: 'Live Tracker',
    navRates: 'Rate Calculator',
    navServices: 'Services & Zones',
    navProtocol: 'Peer Protocol (MVP 0.3)',
    copyPeerUrl: 'Copy Peer URL',
    copiedUrl: 'Copied URL!',
    dispatchBtn: 'Dispatch Coordinator',
    heroBadge: 'ShipVex Carrier Network · Worldwide Agentic Web MVP 0.3',
    heroTitle: 'Enterprise Carrier Dispatch & Live Parcel Telemetry',
    heroSubtitle: 'Real-time US milestone tracking, dynamic multi-tier freight pricing, and cross-storefront logistics coordination.',
    heroTrackCta: 'Track a Package',
    heroCalcCta: 'Calculate Shipping',
    trackerBadge: 'Real-Time Visibility & Peer Tracking',
    trackerTitle: 'Live Shipment Tracker & Milestones',
    trackerSubtitle: 'Query live carrier checkpoints, dispatch milestones, and delivery status from ShipVex DB.',
    searchPlaceholder: 'Enter ShipVex Tracking ID (e.g., SVX-84920 or SVX-99412-ATX)...',
    trackPackage: 'Track Package',
    queryingDb: 'Querying DB...',
    activeShipments: 'Active Shipments:',
    syncDb: 'Sync DB',
    seedDb: 'Seed Sample Database',
    seeding: 'Seeding...',
    cloudDb: 'Supabase Cloud DB',
    localDb: 'ShipVex Local DB',
    delivered: 'Delivered',
    inTransitStep: 'In Transit',
    carrierLabel: 'Carrier:',
    serviceLabel: 'Service:',
    estimatedArrival: 'Estimated Arrival:',
    advanceMilestone: 'Advance Milestone',
    routeDestination: 'Route & Destination:',
    latestCheckpoint: 'Latest Checkpoint:',
    packageWeight: 'Package Weight:',
    transitHistory: 'Carrier Transit History & GPS Checkpoints',
    dispatcherConsole: 'Carrier Operations & Dispatcher Console',
    updateMilestoneFor: 'Update Milestone for',
    selectStepLabel: 'Select Carrier Step (1–5)',
    hubLocationLabel: 'Hub / Location Name',
    courierNotesLabel: 'Courier Status / Notes',
    saveToDb: 'Save to ShipVex DB',
    notFoundTitle: 'Shipment Not Found',
    notFoundDesc: 'No live shipment or carrier manifest was found matching tracking ID in the ShipVex Logistics Database.',
    tryVerified: 'Try searching one of these verified active shipments:',
    calcBadge: 'Live Rate Engine',
    calcTitle: 'US Freight & Carrier Rate Calculator',
    calcSubtitle: 'Calculate real-time ground, air express, and same-day dispatch quotes from svx_rate_rules.',
    originLabel: 'Origin Hub',
    destLabel: 'Destination Corridor',
    weightLabel: 'Package Weight (kg)',
    subtotalLabel: 'Order Subtotal ($)',
    calculateBtn: 'Calculate Live Rates',
    servicesTitle: 'ShipVex US Carrier Tiers & Transit SLAs',
    servicesSubtitle: 'Three enterprise dispatch tiers synced directly with Aislexa checkout.',
    assistantTitle: 'ShipVex Dispatch Coordinator',
    assistantSubtitle: 'Carrier Rate & Delivery Advisory',
    assistantWelcome: 'ShipVex Dispatch Coordinator Ready',
    assistantWelcomeSub: 'Query US shipping rates, dispatch cutoffs, or track SVX-... parcels directly.',
    assistantPlaceholder: 'Ask about freight rates, cutoffs, or track SVX-... package...',
    langSwitchLabel: 'عربي',
    step1: 'Manifest Created',
    step2: 'Carrier Pickup',
    step3: 'In Transit Hub',
    step4: 'Out for Delivery',
    step5: 'Delivered',
  },
  ar: {
    brandSubtitle: 'عمليات الناقل والخدمات اللوجستية',
    announcementBadge: 'الشبكة نشطة',
    announcementText: 'ناقل الشحن والخدمات اللوجستية المرتبط مع متجر أيسليكسا',
    navTrack: 'التتبع المباشر',
    navRates: 'حاسبة الشحن',
    navServices: 'الخدمات والمناطق',
    navProtocol: 'بروتوكول الربط (MVP 0.3)',
    copyPeerUrl: 'نسخ رابط الشبكة',
    copiedUrl: 'تم النسخ!',
    dispatchBtn: 'منسق الإرساليات',
    heroBadge: 'شبكة ناقل ShipVex · متوافقة مع MVP 0.3',
    heroTitle: 'إدارة الإرساليات التجارية والتتبع الحي للطرود',
    heroSubtitle: 'تتبع مباشر لمراحل التوصيل داخل الولايات المتحدة، وتسعير ديناميكي لفئات الشحن، وتنسيق لوجستي فوري مع المتاجر المرتبطة.',
    heroTrackCta: 'تتبع شحنة',
    heroCalcCta: 'احسب تكلفة الشحن',
    trackerBadge: 'رؤية مباشرة وتنسيق الشحنات',
    trackerTitle: 'متتبع الشحنات المباشر ومراحل التوصيل',
    trackerSubtitle: 'استعلم عن نقاط التفتيش الحية ومراحل التسليم مباشرة من قاعدة بيانات ShipVex.',
    searchPlaceholder: 'أدخل رقم التتبع (مثال: SVX-84920 أو SVX-99412-ATX)...',
    trackPackage: 'تتبع الشحنة',
    queryingDb: 'جاري الاستعلام...',
    activeShipments: 'الشحنات النشطة:',
    syncDb: 'مزامنة القاعدة',
    seedDb: 'تهيئة بيانات تجريبية',
    seeding: 'جاري التهيئة...',
    cloudDb: 'قاعدة Supabase السحابية',
    localDb: 'سجل ShipVex المحلي',
    delivered: 'تم التسليم',
    inTransitStep: 'قيد النقل',
    carrierLabel: 'الناقل:',
    serviceLabel: 'الخدمة:',
    estimatedArrival: 'الوصول المتوقع:',
    advanceMilestone: 'تقديم المرحلة',
    routeDestination: 'المسار والوجهة:',
    latestCheckpoint: 'آخر نقطة تفتيش:',
    packageWeight: 'وزن الطرد:',
    transitHistory: 'سجل خط السير ونقاط التفتيش (GPS)',
    dispatcherConsole: 'لوحة تحكم العمليات ومنسق التوزيع',
    updateMilestoneFor: 'تحديث مرحلة الشحنة',
    selectStepLabel: 'اختر مرحلة الشحن (1–5)',
    hubLocationLabel: 'اسم المحطة / الموقع الحالي',
    courierNotesLabel: 'حالة المندوب / الملاحظات',
    saveToDb: 'حفظ في قاعدة ShipVex',
    notFoundTitle: 'لم يتم العثور على الشحنة',
    notFoundDesc: 'لا توجد أي شحنة مسجلة بهذا الرقم في قاعدة بيانات ShipVex اللوجستية.',
    tryVerified: 'جرّب البحث عن إحدى الشحنات النشطة المعتمدة:',
    calcBadge: 'محرك التسعير المباشر',
    calcTitle: 'حاسبة أسعار الشحن الأمريكية',
    calcSubtitle: 'احسب تكلفة الشحن البري والجوي والتوصيل في نفس اليوم مباشرة من جدول svx_rate_rules.',
    originLabel: 'محطة الانطلاق',
    destLabel: 'وجهة التوصيل',
    weightLabel: 'وزن الطرد (كجم)',
    subtotalLabel: 'قيمة الطلب ($)',
    calculateBtn: 'حساب الأسعار المباشرة',
    servicesTitle: 'فئات الشحن الأمريكية ومواعيد التسليم',
    servicesSubtitle: 'ثلاث فئات شحن احترافية مرتبطة مباشرة مع بوابة الدفع في أيسليكسا.',
    assistantTitle: 'منسق الإرساليات — ShipVex',
    assistantSubtitle: 'استشارات الأسعار والتسليم',
    assistantWelcome: 'منسق الإرساليات جاهز للخدمة',
    assistantWelcomeSub: 'استعلم عن أسعار الشحن الأمريكية أو مواعيد الإقفال أو تتبع شحنات SVX-...',
    assistantPlaceholder: 'اسأل عن أسعار الشحن، مواعيد الإقفال، أو تتبع شحنة SVX-...',
    langSwitchLabel: 'EN',
    step1: 'إنشاء البوليصة',
    step2: 'استلام الناقل',
    step3: 'في مركز الفرز',
    step4: 'خرج للتوصيل',
    step5: 'تم التسليم',
  },
} as const;

export type TranslationKeys = typeof TRANSLATIONS.en;

interface LanguageContextValue {
  lang: AppLang;
  dir: 'ltr' | 'rtl';
  setLang: (lang: AppLang) => void;
  toggleLang: () => void;
  t: TranslationKeys;
  pick: <T extends Record<string, any>>(row: T | null | undefined, field: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<AppLang>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'ar' || saved === 'en') return saved;
    } catch {
      // ignore
    }
    return 'en';
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore
    }
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  const setLang = (next: AppLang) => setLangState(next);
  const toggleLang = () => setLangState((prev) => (prev === 'en' ? 'ar' : 'en'));
  const t = TRANSLATIONS[lang] as unknown as TranslationKeys;
  const pick = <T extends Record<string, any>>(row: T | null | undefined, field: string) =>
    pickLang(row, field, lang);

  return (
    <LanguageContext.Provider value={{ lang, dir: lang === 'ar' ? 'rtl' : 'ltr', setLang, toggleLang, t, pick }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
