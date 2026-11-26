import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ShippingCalculator } from './components/ShippingCalculator';
import { ShipmentTracker } from './components/ShipmentTracker';
import { ShippingServices } from './components/ShippingServices';
import { PeerProtocolPanel } from './components/PeerProtocolPanel';
import { ShippingAssistantDrawer } from './components/ShippingAssistantDrawer';
import { Footer } from './components/Footer';
import type { NeuroSanNetwork } from './types/peerAgent';

export const App: React.FC = () => {
  const [network, setNetwork] = useState<NeuroSanNetwork | null>(null);
  const [copiedPeer, setCopiedPeer] = useState<boolean>(false);
  const [assistantOpen, setAssistantOpen] = useState<boolean>(false);
  const [assistantPrompt, setAssistantPrompt] = useState<string>('');

  useEffect(() => {
    fetch('/agents/shipvex_shipping.network.json')
      .then((res) => res.json())
      .then((data) => setNetwork(data))
      .catch((err) => console.warn('Failed to load local ShipVex peer network:', err));
  }, []);

  const handleCopyPeerUrl = () => {
    const peerUrl = `${window.location.origin}/agents/shipvex_shipping`;
    navigator.clipboard.writeText(peerUrl);
    setCopiedPeer(true);
    setTimeout(() => setCopiedPeer(false), 2000);
  };

  const handleOpenAssistantWithPrompt = (prompt: string) => {
    setAssistantPrompt(prompt);
    setAssistantOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#F2F4F7] text-slate-800 flex flex-col font-sans selection:bg-[#0071DC] selection:text-white">
      {/* Commercial Navbar */}
      <Navbar
        onOpenAssistant={() => {
          setAssistantPrompt('');
          setAssistantOpen(true);
        }}
        onCopyPeerUrl={handleCopyPeerUrl}
        copied={copiedPeer}
      />

      {/* Main Body */}
      <main className="flex-1">
        {/* Commercial Hero */}
        <HeroSection
          onOpenAssistant={() => {
            setAssistantPrompt('');
            setAssistantOpen(true);
          }}
        />

        {/* Interactive Shipping Rate & Delivery Estimator */}
        <ShippingCalculator onConsultAI={handleOpenAssistantWithPrompt} />

        {/* Real-Time Shipment Tracker */}
        <ShipmentTracker />

        {/* Commercial Shipping Services & Zones */}
        <ShippingServices />

        {/* Agentic Web MVP 0.3 Peer Protocol Panel */}
        <PeerProtocolPanel network={network} />
      </main>

      {/* Commercial Footer */}
      <Footer />

      {/* Slide-over AI Shipping Assistant Drawer */}
      <ShippingAssistantDrawer
        isOpen={assistantOpen}
        onClose={() => setAssistantOpen(false)}
        network={network}
        initialPrompt={assistantPrompt}
      />

      {/* Floating Action Button for AI Shipping Assistant */}
      {!assistantOpen && (
        <button
          onClick={() => {
            setAssistantPrompt('');
            setAssistantOpen(true);
          }}
          className="fixed bottom-6 right-6 z-30 px-4 py-3 rounded-full bg-[#0071DC] hover:bg-[#0057A8] text-white text-xs font-bold shadow-xl shadow-[#0071DC]/30 flex items-center gap-2.5 transition-all hover:scale-105 cursor-pointer border-2 border-white"
          aria-label="Open ShipVex AI Shipping Assistant"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FFC220] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#FFC220]"></span>
          </span>
          <i className="fa-solid fa-robot text-sm"></i>
          <span className="hidden sm:inline">Ask ShipVex AI Agent</span>
        </button>
      )}
    </div>
  );
};

export default App;
