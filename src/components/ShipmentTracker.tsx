import React, { useState, useEffect } from 'react';
import {
  lookupShipmentAsync,
  advanceShipmentMilestoneAsync,
  getAllShipments,
  getAllShipmentIdsAsync,
} from '../runtime/trackingService';
import type { TrackingData } from '../runtime/trackingService';
import { shipvexDb } from '../db/shipvexDb';
import { useLanguage } from '../context/LanguageContext';

export const ShipmentTracker: React.FC = () => {
  const [trackingId, setTrackingId] = useState('SVX-84920');
  const [activeData, setActiveData] = useState<TrackingData | null>(() => {
    // Initial sync bootstrap
    const all = getAllShipments();
    return all['SVX-84920'] || null;
  });
  const [notFoundQuery, setNotFoundQuery] = useState<string | null>(null);

  const [isUpdating, setIsUpdating] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);
  const [seedNotice, setSeedNotice] = useState<string | null>(null);
  const { t } = useLanguage();
  const [recentShipments, setRecentShipments] = useState<string[]>(() =>
    Object.keys(getAllShipments())
  );

  // Dispatcher controls state
  const [editStep, setEditStep] = useState<number>(3);
  const [editLocation, setEditLocation] = useState<string>('');
  const [editNote, setEditNote] = useState<string>('');
  const [saveSuccessNotice, setSaveSuccessNotice] = useState<string | null>(null);

  const refreshShipmentsList = async () => {
    const liveIds = await getAllShipmentIdsAsync();
    if (liveIds.length > 0) {
      setRecentShipments(liveIds);
    }
  };

  // Load live shipments from Supabase on mount & listen for cross-tab registrations from Aislexa
  useEffect(() => {
    refreshShipmentsList();

    let bc: BroadcastChannel | null = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        bc = new BroadcastChannel('shipvex_tracking_sync');
        bc.onmessage = (event: MessageEvent) => {
          if (event.data?.type === 'SHIPMENT_REGISTERED' || event.data?.type === 'SHIPMENT_UPDATED') {
            refreshShipmentsList();
          }
        };
      }
    } catch {
      // ignore
    }

    return () => {
      try {
        bc?.close();
      } catch {
        // ignore
      }
    };
  }, []);

  // Check URL query parameters or hash on mount and hashchange (e.g. #tracking?id=SVX-77419-RYD)
  useEffect(() => {
    const parseUrlForTrackingId = async () => {
      let idFromUrl = '';
      const hash = window.location.hash;
      const search = window.location.search;

      if (hash.includes('id=')) {
        const match = hash.match(/id=([^&]+)/);
        if (match && match[1]) idFromUrl = decodeURIComponent(match[1]);
      } else if (search.includes('id=')) {
        const match = search.match(/id=([^&]+)/);
        if (match && match[1]) idFromUrl = decodeURIComponent(match[1]);
      } else if (search.includes('tracking=')) {
        const match = search.match(/tracking=([^&]+)/);
        if (match && match[1]) idFromUrl = decodeURIComponent(match[1]);
      }

      if (idFromUrl) {
        const clean = idFromUrl.trim().toUpperCase();
        setTrackingId(clean);
        await handleSearch(clean);

        // Smooth scroll to tracking section
        const el = document.getElementById('tracking');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }
    };

    parseUrlForTrackingId();
    window.addEventListener('hashchange', parseUrlForTrackingId);
    return () => window.removeEventListener('hashchange', parseUrlForTrackingId);
  }, []);

  // Update dispatcher fields when activeData changes
  useEffect(() => {
    if (activeData) {
      setEditStep(activeData.currentStep);
      setEditLocation((activeData.lastCheckpoint || '').split('·')[0].trim());
      setEditNote(activeData.statusText || '');
    }
  }, [activeData]);

  const handleSearch = async (idToSearch?: string) => {
    const query = (idToSearch || trackingId).trim().toUpperCase();
    if (!query) return;

    setIsUpdating(true);
    setNotFoundQuery(null);
    try {
      const data = await lookupShipmentAsync(query);
      if (!data) {
        setActiveData(null);
        setNotFoundQuery(query);
      } else {
        setActiveData(data);
        setNotFoundQuery(null);
      }
      await refreshShipmentsList();
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAdvanceOneStep = async () => {
    if (!activeData || activeData.currentStep >= 5) return;
    setIsUpdating(true);
    try {
      const nextStep = activeData.currentStep + 1;
      const updated = await advanceShipmentMilestoneAsync(activeData.id, nextStep);
      if (updated) {
        setActiveData(updated);
        setRecentShipments(Object.keys(getAllShipments()));
        setSaveSuccessNotice(`Advanced to Step ${nextStep} in ShipVex DB!`);
        setTimeout(() => setSaveSuccessNotice(null), 3000);
      }
    } finally {
      setIsUpdating(false);
    }
  };

  const handleSaveDispatcherUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeData) return;
    setIsUpdating(true);
    try {
      const updated = await advanceShipmentMilestoneAsync(
        activeData.id,
        editStep,
        editNote.trim() || undefined,
        editLocation.trim() || undefined,
        editNote.trim() || undefined
      );
      if (updated) {
        setActiveData(updated);
        setRecentShipments(Object.keys(getAllShipments()));
        setSaveSuccessNotice(`Shipment ${activeData.id} updated in ShipVex Database!`);
        setTimeout(() => setSaveSuccessNotice(null), 3500);
      }
    } finally {
      setIsUpdating(false);
    }
  };

  const handleSeedDatabase = async () => {
    setIsSeeding(true);
    try {
      const res = await shipvexDb.seedShipvexDatabase();
      setSeedNotice(res.message);
      const data = await lookupShipmentAsync('SVX-84920');
      setActiveData(data);
      await refreshShipmentsList();
      setTimeout(() => setSeedNotice(null), 5000);
    } finally {
      setIsSeeding(false);
    }
  };

  const steps = [
    { num: 1, label: 'Manifest Created', icon: 'fa-solid fa-file-invoice' },
    { num: 2, label: 'Carrier Pickup', icon: 'fa-solid fa-boxes-packing' },
    { num: 3, label: 'In Transit Hub', icon: 'fa-solid fa-plane-departure' },
    { num: 4, label: 'Out for Delivery', icon: 'fa-solid fa-truck' },
    { num: 5, label: 'Delivered', icon: 'fa-solid fa-circle-check' },
  ];

  const dbStatus = shipvexDb.getDbStatus();

  return (
    <section id="tracking" className="py-12 bg-[#F8FAFC] border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Database Info Bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0071DC] bg-blue-50 px-2.5 py-1 rounded-md uppercase tracking-wider mb-2">
              <i className="fa-solid fa-location-crosshairs text-[10px]"></i>
              <span>{t.trackerBadge}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {t.trackerTitle}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {t.trackerSubtitle}
            </p>
          </div>

          {/* Database Status & Seeder Button */}
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold border ${
                dbStatus.usingSupabase
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-blue-50 text-[#0071DC] border-blue-200'
              }`}
              title="ShipVex operates its own dedicated database independent from Aislexa"
            >
              <i
                className={`fa-solid ${
                  dbStatus.usingSupabase ? 'fa-database text-emerald-500' : 'fa-hard-drive text-[#0071DC]'
                }`}
              />
              <span>
                {dbStatus.usingSupabase ? t.cloudDb : t.localDb}
              </span>
            </span>

            <button
              onClick={handleSeedDatabase}
              disabled={isSeeding}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 transition-colors shadow-2xs cursor-pointer"
              title="Populate svx_rate_rules, svx_shipments, and svx_tracking_checkpoints"
            >
              <i className={`fa-solid fa-seedling text-emerald-600 ${isSeeding ? 'fa-spin' : ''}`} />
              <span>{isSeeding ? t.seeding : t.seedDb}</span>
            </button>
          </div>
        </div>

        {/* Feedback Notices */}
        {seedNotice && (
          <div className="mb-6 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center justify-between gap-3 animate-fade-in">
            <span className="flex items-center gap-2">
              <i className="fa-solid fa-circle-check text-emerald-600"></i>
              {seedNotice}
            </span>
            <button
              onClick={() => setSeedNotice(null)}
              className="text-emerald-700 hover:text-emerald-900 font-bold"
            >
              ✕
            </button>
          </div>
        )}

        {saveSuccessNotice && (
          <div className="mb-6 p-3.5 rounded-2xl bg-blue-50 border border-blue-200 text-[#0071DC] text-xs font-medium flex items-center justify-between gap-3 animate-fade-in">
            <span className="flex items-center gap-2">
              <i className="fa-solid fa-circle-check text-[#0071DC]"></i>
              {saveSuccessNotice}
            </span>
            <button
              onClick={() => setSaveSuccessNotice(null)}
              className="text-blue-700 hover:text-blue-900 font-bold"
            >
              ✕
            </button>
          </div>
        )}

        {/* Tracking Input Card */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs mb-8">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSearch();
            }}
            className="flex flex-col sm:flex-row items-center gap-3"
          >
            <div className="relative flex-1 w-full">
              <i className="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
              <input
                type="text"
                value={trackingId}
                onChange={(e) => setTrackingId(e.target.value.toUpperCase())}
                placeholder={t.searchPlaceholder}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 text-sm font-mono font-semibold text-slate-900 uppercase focus:outline-none focus:ring-2 focus:ring-[#0071DC]"
              />
            </div>
            <button
              type="submit"
              disabled={isUpdating}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#0071DC] hover:bg-[#0057A8] text-white text-sm font-semibold shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
            >
              <i className={`fa-solid ${isUpdating ? 'fa-spinner fa-spin' : 'fa-location-dot'} text-xs text-[#FFC220]`}></i>
              <span>{isUpdating ? t.queryingDb : t.trackPackage}</span>
            </button>
          </form>

          {/* Preset Chips */}
          <div className="mt-3 flex items-center gap-2 flex-wrap">
            <span className="text-xs text-slate-400 font-medium">{t.activeShipments}</span>
            {recentShipments.slice(0, 10).map((id) => (
              <button
                key={id}
                onClick={() => {
                  setTrackingId(id);
                  handleSearch(id);
                }}
                className={`text-xs font-mono font-semibold px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                  activeData?.id === id
                    ? 'bg-blue-50 border-[#0071DC] text-[#0071DC]'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {id}
              </button>
            ))}
            <button
              type="button"
              onClick={() => refreshShipmentsList()}
              className="text-xs text-[#0071DC] hover:text-[#0057A8] font-semibold px-2 py-1 rounded-lg hover:bg-blue-50 transition-colors flex items-center gap-1 cursor-pointer"
              title="Refresh active shipments from ShipVex Supabase DB"
            >
              <i className="fa-solid fa-rotate text-[10px]"></i>
              <span>{t.syncDb}</span>
            </button>
          </div>

          {/* Status Display Card or Not Found Alert */}
          {activeData ? (
            <div className="mt-8 pt-8 border-t border-slate-100">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h3 className="text-xl font-bold text-slate-900 font-mono tracking-tight">
                      {activeData.id}
                    </h3>
                  <span
                    className={`text-[10px] font-bold font-mono px-2.5 py-0.5 rounded-full uppercase flex items-center gap-1 ${
                      activeData.currentStep === 5
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-blue-50 text-[#0071DC] border border-blue-200'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        activeData.currentStep === 5 ? 'bg-emerald-500' : 'bg-[#0071DC] animate-ping'
                      }`}
                    />
                    {activeData.currentStep === 5 ? 'Delivered' : `Step ${activeData.currentStep} of 5: In Transit`}
                  </span>

                  <span className="text-[10px] font-mono text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                    DB: {activeData.databaseSource === 'supabase' ? 'svx_shipments (Cloud)' : 'svx_shipments (Local)'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-2">
                  <span>
                    Carrier: <strong className="text-slate-800">{activeData.carrier}</strong>
                  </span>
                  <span>·</span>
                  <span>
                    Service: <strong className="text-[#0071DC]">{activeData.service}</strong>
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-left md:text-right">
                  <span className="text-xs text-slate-400 font-medium">Estimated Arrival:</span>
                  <div className="text-sm font-extrabold text-slate-900 font-mono mt-0.5">
                    {activeData.estimatedArrival}
                  </div>
                </div>

                {/* Simulate Next Milestone GPS Button */}
                {activeData.currentStep < 5 && (
                  <button
                    onClick={handleAdvanceOneStep}
                    disabled={isUpdating}
                    className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs border border-slate-200"
                    title="Advance to next milestone in ShipVex database"
                  >
                    <i className={`fa-solid fa-arrows-rotate text-xs text-[#0071DC] ${isUpdating ? 'fa-spin' : ''}`} />
                    <span>Advance Milestone</span>
                  </button>
                )}
              </div>
            </div>

            {/* Stepper Progress Bar */}
            <div className="my-8">
              <div className="grid grid-cols-5 gap-2 relative">
                {steps.map((st) => {
                  const isDone = st.num <= activeData.currentStep;
                  const isCurrent = st.num === activeData.currentStep;

                  return (
                    <div key={st.num} className="flex flex-col items-center text-center">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold transition-all shadow-xs ${
                          isCurrent
                            ? 'bg-[#0071DC] text-white ring-4 ring-[#0071DC]/20 scale-110'
                            : isDone
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-100 text-slate-400 border border-slate-200'
                        }`}
                      >
                        <i className={st.icon}></i>
                      </div>
                      <span
                        className={`text-[11px] mt-2 font-medium leading-tight ${
                          isCurrent ? 'font-bold text-[#0071DC]' : isDone ? 'text-slate-800' : 'text-slate-400'
                        }`}
                      >
                        {st.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Checkpoint Details Top Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#F8FAFC] border border-slate-200 rounded-2xl p-4 text-xs mb-6">
              <div>
                <span className="text-slate-400 font-medium block mb-1">Route &amp; Destination:</span>
                <span className="font-semibold text-slate-800 flex items-center gap-1">
                  <i className="fa-solid fa-route text-[#0071DC]" />
                  {activeData.origin} → {activeData.destination}
                </span>
              </div>
              <div>
                <span className="text-slate-400 font-medium block mb-1">Latest Checkpoint:</span>
                <span className="font-semibold text-slate-800 flex items-center gap-1">
                  <i className="fa-solid fa-location-dot text-emerald-600" />
                  {activeData.lastCheckpoint}
                </span>
              </div>
              <div>
                <span className="text-slate-400 font-medium block mb-1">Package Weight:</span>
                <span className="font-mono text-slate-700 flex items-center gap-1">
                  <i className="fa-solid fa-box text-slate-400" />
                  {activeData.weight}
                </span>
              </div>
            </div>

            {/* Checkpoint Journey Timeline */}
            <div className="mt-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
                <i className="fa-solid fa-timeline text-[#0071DC]" />
                Carrier Transit History &amp; GPS Checkpoints
              </h4>
              <div className="space-y-3">
                {activeData.checkpoints.map((cp, idx) => (
                  <div
                    key={idx}
                    className={`flex items-start gap-3 p-3 rounded-xl border text-xs transition-colors ${
                      cp.active
                        ? 'bg-blue-50/70 border-blue-200 text-slate-900 shadow-2xs'
                        : cp.completed
                        ? 'bg-white border-slate-200 text-slate-700'
                        : 'bg-slate-50/50 border-slate-100 text-slate-400'
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-[11px] ${
                        cp.active
                          ? 'bg-[#0071DC] text-white shadow-xs'
                          : cp.completed
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-200 text-slate-400'
                      }`}
                    >
                      <i
                        className={`fa-solid ${
                          cp.active ? 'fa-location-crosshairs' : cp.completed ? 'fa-check' : 'fa-circle'
                        }`}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="font-bold text-slate-900">{cp.location}</span>
                        <span className="font-mono text-[11px] text-slate-500">{cp.time}</span>
                      </div>
                      <p className="mt-0.5 text-slate-600">{cp.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Shipment Not Found Card */
          <div className="mt-8 pt-8 border-t border-slate-100">
            <div className="p-6 sm:p-8 rounded-2xl bg-amber-50/60 border border-amber-200/80 shadow-xs text-left">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0 shadow-xs">
                  <i className="fa-solid fa-box-open text-xl"></i>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h4 className="text-base font-bold text-slate-900">
                      Shipment Not Found / لم يتم العثور على الشحنة
                    </h4>
                    <span className="text-[11px] font-mono font-bold bg-amber-200/70 text-amber-900 px-2.5 py-0.5 rounded-full">
                      {notFoundQuery || trackingId}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    No live shipment or carrier manifest was found matching tracking ID{' '}
                    <strong className="font-mono text-slate-800 font-semibold">{notFoundQuery || trackingId}</strong> in
                    the ShipVex Logistics Database (neither in Cloud Supabase nor in carrier ledger).
                  </p>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed" dir="rtl">
                    لا توجد أي شحنة مسجلة بهذا الرقم في قاعدة بيانات الشحن (لا في سحابة Supabase ولا في سجلات الشحن المحلية). تطبيق ShipVex لا يختلق بيانات وهمية للشحنات غير المسجلة.
                  </p>

                  <div className="mt-5 pt-4 border-t border-amber-200/60">
                    <p className="text-xs font-semibold text-slate-700 mb-2">
                      Try searching one of these verified active shipments:
                    </p>
                    <div className="flex items-center gap-2 flex-wrap">
                      {['SVX-84920', 'SVX-30194', 'SVX-99412'].map((id) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => {
                            setTrackingId(id);
                            handleSearch(id);
                          }}
                          className="text-xs font-mono font-bold px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-slate-800 hover:bg-amber-100/60 hover:border-amber-400 transition-all cursor-pointer shadow-2xs flex items-center gap-1.5"
                        >
                          <i className="fa-solid fa-magnifying-glass text-[10px] text-amber-600"></i>
                          <span>{id}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Carrier Dispatch & Milestone Controller (ShipVex Database Editor) */}
      {activeData && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-100">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md uppercase tracking-wider mb-1">
                <i className="fa-solid fa-truck-ramp-box text-[10px]"></i>
                <span>Carrier Operations &amp; Dispatcher Console</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900">
                Update Milestone for <span className="font-mono text-[#0071DC]">{activeData.id}</span>
              </h3>
              <p className="text-xs text-slate-500">
                Simulate dispatcher handover, courier GPS updates, and delivery confirmations in ShipVex&apos;s own database.
              </p>
            </div>
            <span className="text-xs font-mono text-slate-400 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl self-start sm:self-auto">
              Target: <strong className="text-slate-700">{activeData.id}</strong>
            </span>
          </div>

          <form onSubmit={handleSaveDispatcherUpdate} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Milestone Step Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Select Carrier Step (1–5)
                </label>
                <select
                  value={editStep}
                  onChange={(e) => setEditStep(parseInt(e.target.value, 10))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0071DC]"
                >
                  <option value={1}>1 — Manifest Created &amp; Packaging</option>
                  <option value={2}>2 — Carrier Intake Scanned</option>
                  <option value={3}>3 — In Transit (Regional Hub)</option>
                  <option value={4}>4 — Out for Delivery (Van Dispatched)</option>
                  <option value={5}>5 — Delivered &amp; Signed</option>
                </select>
              </div>

              {/* Current Location / Hub */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Hub / Location Name
                </label>
                <input
                  type="text"
                  value={editLocation}
                  onChange={(e) => setEditLocation(e.target.value)}
                  placeholder="e.g., Newark Air Sorting Terminal (EWR)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0071DC]"
                />
              </div>

              {/* Status Note */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Courier Status / Notes
                </label>
                <input
                  type="text"
                  value={editNote}
                  onChange={(e) => setEditNote(e.target.value)}
                  placeholder="e.g., Out with driver · Contactless POS ready"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0071DC]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="submit"
                disabled={isUpdating}
                className="px-5 py-2.5 rounded-xl bg-[#0071DC] hover:bg-[#0057A8] text-white text-xs font-bold shadow-sm transition-all flex items-center gap-2 cursor-pointer"
              >
                <i className={`fa-solid ${isUpdating ? 'fa-spinner fa-spin' : 'fa-floppy-disk'} text-xs text-[#FFC220]`}></i>
                <span>Save to ShipVex DB</span>
              </button>
            </div>
          </form>
        </div>
      )}
      </div>
    </section>
  );
};
