import React, { useState, useEffect, useRef } from 'react';
import type { ChatMessage, NeuroSanNetwork, BYOKConfig } from '../types/peerAgent';
import { PeerRuntimeEngine } from '../runtime/peerRuntime';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  network: NeuroSanNetwork | null;
  initialPrompt?: string;
}

const QUICK_PROMPTS = [
  'Calculate standard and express shipping for 2 items to Austin, TX Metro ($120 subtotal)',
  'Estimate delivery rates and transit days for a 3.5 kg bulk cargo to San Francisco, CA Port',
  'Explain same-day dispatch cutoff rules and cash-on-delivery tracking',
];

export const ShippingAssistantDrawer: React.FC<Props> = ({
  isOpen,
  onClose,
  network,
  initialPrompt,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [mode, setMode] = useState<'demo' | 'byok'>('demo');
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('shipvex_peer_tester_key') || '');
  const [routerUrl, setRouterUrl] = useState(
    () => localStorage.getItem('shipvex_peer_router_url') || 'https://generativelanguage.googleapis.com/v1beta/openai/'
  );
  const [modelName, setModelName] = useState(
    () => localStorage.getItem('shipvex_peer_model') || 'gemini-3.1-flash-lite'
  );
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialPrompt && isOpen) {
      setInput(initialPrompt);
      handleSend(initialPrompt);
    }
  }, [initialPrompt, isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isExecuting]);

  const handleSaveKey = (key: string) => {
    setApiKey(key);
    localStorage.setItem('shipvex_peer_tester_key', key);
  };

  const handleSaveRouterUrl = (url: string) => {
    setRouterUrl(url);
    localStorage.setItem('shipvex_peer_router_url', url);
  };

  const handleSaveModel = (model: string) => {
    setModelName(model);
    localStorage.setItem('shipvex_peer_model', model);
  };

  const handleWipeKey = () => {
    setApiKey('');
    localStorage.removeItem('shipvex_peer_tester_key');
  };

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text || !network || isExecuting) return;

    setInput('');
    setIsExecuting(true);

    const userMsg: ChatMessage = {
      id: 'usr-' + Date.now(),
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);

    const byokConfig: BYOKConfig = {
      routerUrl: routerUrl.trim() || 'https://generativelanguage.googleapis.com/v1beta/openai/',
      apiKey,
      model: modelName.trim() || 'gemini-3.1-flash-lite',
    };

    try {
      const results = await PeerRuntimeEngine.execute({
        userTask: text,
        mode,
        byokConfig,
        network,
      });
      setMessages((prev) => [...prev, ...results]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setMessages((prev) => [
        ...prev,
        {
          id: 'err-' + Date.now(),
          role: 'assistant',
          agentId: 'system',
          content: `⚠️ Consultation error: ${msg}`,
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsExecuting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end bg-slate-900/30 backdrop-blur-xs transition-opacity">
      <div className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col border-l border-slate-200">
        {/* Drawer Header */}
        <div className="bg-[#004F9A] text-white p-4 sm:p-5 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-[#FFC220] shadow-2xs">
              <i className="fa-solid fa-robot text-base"></i>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-sm text-white">ShipVex AI Shipping Assistant</h3>
                <span className="text-[10px] font-mono font-bold bg-[#FFC220] text-slate-900 px-1.5 py-0.5 rounded">
                  MVP 0.3
                </span>
              </div>
              <p className="text-[11px] text-blue-100 font-mono">
                Running <code className="text-[#FFC220]">rate_calculator</code> + <code className="text-[#FFC220]">delivery_advisor</code>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Mode Switcher */}
            <div className="bg-white/10 p-0.5 rounded-lg border border-white/20 flex items-center text-[11px] font-mono">
              <button
                onClick={() => setMode('demo')}
                className={`px-2 py-0.5 rounded cursor-pointer ${
                  mode === 'demo' ? 'bg-white text-[#004F9A] font-bold' : 'text-blue-200 hover:text-white'
                }`}
              >
                Demo
              </button>
              <button
                onClick={() => setMode('byok')}
                className={`px-2 py-0.5 rounded cursor-pointer ${
                  mode === 'byok' ? 'bg-[#FFC220] text-slate-900 font-bold' : 'text-blue-200 hover:text-white'
                }`}
              >
                BYOK
              </button>
            </div>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
              aria-label="Close Assistant"
            >
              <i className="fa-solid fa-xmark text-sm"></i>
            </button>
          </div>
        </div>

        {/* BYOK Key & Router Config Row */}
        {mode === 'byok' && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 space-y-2 text-xs text-amber-900 font-mono">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-1">
                <i className="fa-solid fa-key text-amber-600 text-xs"></i>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => handleSaveKey(e.target.value)}
                  placeholder="Paste Gemini / OpenAI API Key (localStorage only)"
                  className="bg-white border border-amber-300 rounded px-2 py-1 text-xs text-slate-800 flex-1 focus:outline-none focus:border-[#0071DC]"
                />
              </div>
              <button
                onClick={handleWipeKey}
                className="text-xs text-rose-600 hover:text-rose-800 font-semibold cursor-pointer"
              >
                Wipe
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={routerUrl}
                onChange={(e) => handleSaveRouterUrl(e.target.value)}
                placeholder="Router URL"
                className="bg-white border border-amber-300 rounded px-2 py-1 text-[11px] text-slate-700 focus:outline-none focus:border-[#0071DC]"
                title="OpenAI-Compatible Router URL"
              />
              <input
                type="text"
                value={modelName}
                onChange={(e) => handleSaveModel(e.target.value)}
                placeholder="Model (e.g. gemini-3.1-flash-lite)"
                className="bg-white border border-amber-300 rounded px-2 py-1 text-[11px] text-slate-700 focus:outline-none focus:border-[#0071DC]"
                title="Model ID"
              />
            </div>
          </div>
        )}

        {/* Chat Stream Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#F8FAFC]">
          {messages.length === 0 ? (
            <div className="py-8 text-center">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#0071DC] border border-blue-200 flex items-center justify-center mx-auto mb-3 shadow-xs">
                <i className="fa-solid fa-truck-fast text-lg"></i>
              </div>
              <h4 className="font-bold text-slate-900 text-sm">Welcome to ShipVex AI Assistant</h4>
              <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                Ask questions about shipping rates, same-day delivery SLAs, transit schedules, or carrier policies.
              </p>

              {/* Quick suggestion buttons */}
              <div className="mt-6 space-y-2 text-left">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2 px-1">
                  Sample Queries:
                </span>
                {QUICK_PROMPTS.map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(p)}
                    className="w-full p-2.5 rounded-xl bg-white hover:bg-blue-50/50 border border-slate-200 text-left text-xs text-slate-700 hover:text-[#0071DC] transition-all shadow-2xs flex items-center gap-2 cursor-pointer"
                  >
                    <i className="fa-solid fa-arrow-turn-down-right text-slate-400 text-[10px]"></i>
                    <span>{p}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m) => {
              const isUser = m.role === 'user';
              const isRateCalc = m.agentId === 'rate_calculator';

              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  {!isUser && (
                    <div className="flex items-center gap-1.5 mb-1 px-1 text-[11px] font-mono text-slate-500">
                      <span className={`inline-flex items-center gap-1 font-bold ${
                        isRateCalc ? 'text-[#0071DC]' : 'text-emerald-700'
                      }`}>
                        <i className={isRateCalc ? 'fa-solid fa-calculator text-[10px]' : 'fa-solid fa-clipboard-check text-[10px]'}></i>
                        {m.agentId}
                      </span>
                      <span>·</span>
                      <span>{new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  )}

                  <div
                    className={`p-3.5 rounded-2xl text-xs leading-relaxed max-w-[90%] shadow-2xs ${
                      isUser
                        ? 'bg-[#0071DC] text-white rounded-tr-xs'
                        : 'bg-white text-slate-800 border border-slate-200 rounded-tl-xs whitespace-pre-wrap'
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              );
            })
          )}

          {isExecuting && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs font-mono text-[#0071DC] animate-pulse">
              <i className="fa-solid fa-spinner fa-spin text-sm"></i>
              <span>Consulting ShipVex rate_calculator &amp; delivery_advisor...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-3 sm:p-4 bg-white border-t border-slate-200">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about rates, SLAs, dispatch cutoffs..."
              disabled={isExecuting}
              className="flex-1 bg-[#F8FAFC] border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0071DC]"
            />
            <button
              type="submit"
              disabled={isExecuting || !input.trim()}
              className="px-4 py-2.5 rounded-xl bg-[#0071DC] hover:bg-[#0057A8] disabled:bg-slate-200 text-white disabled:text-slate-400 text-xs font-semibold shadow-xs transition-all flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
            >
              <i className="fa-solid fa-paper-plane text-xs"></i>
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
