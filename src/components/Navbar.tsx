import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

interface Props {
  onOpenAssistant: () => void;
  onCopyPeerUrl: () => void;
  copied: boolean;
}

export const Navbar: React.FC<Props> = ({ onOpenAssistant, onCopyPeerUrl, copied }) => {
  const [logoFailed, setLogoFailed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { lang, toggleLang, t } = useLanguage();

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      {/* Top Utility Announcement Bar */}
      <div className="bg-[#004F9A] text-white text-xs py-1.5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-1.5 text-center sm:text-left">
          <div className="flex items-center gap-2 font-medium">
            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#FFC220] text-slate-900 uppercase tracking-wide">
              {t.announcementBadge}
            </span>
            <span>{t.announcementText}</span>
          </div>
          <div className="flex items-center gap-4 text-[11px] font-mono text-blue-100">
            <span className="flex items-center gap-1">
              <i className="fa-solid fa-shield-halved text-emerald-400"></i>
              MVP Profile 0.3
            </span>
            <span className="hidden md:inline">|</span>
            <span className="hidden md:flex items-center gap-1 text-slate-200">
              <i className="fa-solid fa-globe text-[#00A8E8]"></i>
              CORS: *
            </span>
            <span className="hidden md:inline">|</span>
            <span className="hidden md:flex items-center gap-1 text-slate-200">
              <i className="fa-solid fa-lock text-[#FFC220]"></i>
              Zero Key Access
            </span>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
        {/* Brand Logo & Name */}
        <a href="#" className="flex items-center gap-3 shrink-0 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0071DC] to-[#004F9A] p-0.5 shadow-md shadow-[#0071DC]/20 flex items-center justify-center border border-[#0071DC]/30">
            {!logoFailed ? (
              <img
                src="/shipvex-logo.png"
                alt="ShipVex Logo"
                onError={() => setLogoFailed(true)}
                className="w-full h-full object-contain rounded-[10px]"
              />
            ) : (
              <i className="fa-solid fa-truck-fast text-white text-lg"></i>
            )}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xl font-extrabold tracking-tight text-slate-900 group-hover:text-[#0071DC] transition-colors">
                ShipVex
              </span>
              <span className="bg-[#0071DC]/10 text-[#0071DC] border border-[#0071DC]/20 text-[10px] font-bold px-1.5 py-0.5 rounded font-mono">
                Logistics
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium">{t.brandSubtitle}</p>
          </div>
        </a>

        {/* Navigation Links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-600">
          <a href="#calculator" className="hover:text-[#0071DC] transition-colors flex items-center gap-1.5">
            <i className="fa-solid fa-calculator text-slate-400"></i>
            {t.navRates}
          </a>
          <a href="#tracking" className="hover:text-[#0071DC] transition-colors flex items-center gap-1.5">
            <i className="fa-solid fa-location-crosshairs text-slate-400"></i>
            {t.navTrack}
          </a>
          <a href="#services" className="hover:text-[#0071DC] transition-colors flex items-center gap-1.5">
            <i className="fa-solid fa-cubes-stacked text-slate-400"></i>
            {t.navServices}
          </a>
          <a href="#protocol" className="hover:text-[#0071DC] transition-colors flex items-center gap-1.5">
            <i className="fa-solid fa-code-branch text-slate-400"></i>
            {t.navProtocol}
          </a>
        </nav>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5">
          {/* EN / عربي Switcher */}
          <button
            type="button"
            onClick={toggleLang}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 transition-all cursor-pointer shadow-xs"
            title="Switch Language (English / arabic)"
          >
            <i className="fa-solid fa-globe text-[#0071DC] text-xs"></i>
            <span>{lang === 'en' ? 'عربي' : 'EN'}</span>
          </button>
          {/* One-Click Copy Peer URL Button */}
          <button
            onClick={onCopyPeerUrl}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono font-semibold transition-all cursor-pointer shadow-xs ${copied
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300'
              }`}
            title="Copy ShipVex Peer Network URL for Aislexa connection"
          >
            <i className={`fa-solid ${copied ? 'fa-circle-check' : 'fa-copy'} text-xs`}></i>
            <span className="hidden sm:inline">{copied ? t.copiedUrl : t.copyPeerUrl}</span>
            <span className="sm:hidden">{copied ? t.copiedUrl : t.copyPeerUrl}</span>
          </button>

          {/* AI Assistant Drawer Trigger */}
          <button
            onClick={onOpenAssistant}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0071DC] hover:bg-[#0057A8] text-white text-xs font-semibold shadow-md shadow-[#0071DC]/25 transition-all cursor-pointer"
          >
            <i className="fa-solid fa-robot text-xs text-[#FFC220]"></i>
            <span className="hidden sm:inline">{t.dispatchBtn}</span>
            <span className="sm:hidden">{t.dispatchBtn}</span>
          </button>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100"
            aria-label="Toggle Navigation"
          >
            <i className={`fa-solid ${mobileMenuOpen ? 'fa-xmark' : 'fa-bars'} text-lg`}></i>
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-3 space-y-2 text-sm font-medium text-slate-700 shadow-lg">
          <a
            href="#calculator"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 px-3 rounded-lg hover:bg-slate-50"
          >
            <i className="fa-solid fa-calculator w-5 text-slate-400"></i> Get a Quote
          </a>
          <a
            href="#tracking"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 px-3 rounded-lg hover:bg-slate-50"
          >
            <i className="fa-solid fa-location-crosshairs w-5 text-slate-400"></i> Track Shipment
          </a>
          <a
            href="#services"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 px-3 rounded-lg hover:bg-slate-50"
          >
            <i className="fa-solid fa-cubes-stacked w-5 text-slate-400"></i> Services &amp; Zones
          </a>
          <a
            href="#protocol"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 px-3 rounded-lg hover:bg-slate-50"
          >
            <i className="fa-solid fa-code-branch w-5 text-slate-400"></i> Peer Protocol (MVP 0.3)
          </a>
        </div>
      )}
    </header>
  );
};
