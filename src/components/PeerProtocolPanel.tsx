import React, { useState, useEffect } from 'react';
import type { NeuroSanNetwork, BYOKConfig, ChatMessage } from '../types/peerAgent';
import { PeerRuntimeEngine } from '../runtime/peerRuntime';
import { useLanguage } from '../context/LanguageContext';

interface Props {
  network: NeuroSanNetwork | null;
}

export const PeerProtocolPanel: React.FC<Props> = ({ network }) => {
  const { lang } = useLanguage();
  const isAr = lang === 'ar';
  const [activeTab, setActiveTab] = useState<'endpoints' | 'manifest' | 'trust' | 'sandbox'>('endpoints');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Inspector State
  const [artifactTab, setArtifactTab] = useState<'manifest' | 'network'>('manifest');
  const [artifactContent, setArtifactContent] = useState<string>('Loading artifact...');
  const [copiedArtifact, setCopiedArtifact] = useState(false);
  const [isLoadingArtifact, setIsLoadingArtifact] = useState(false);

  // Sandbox State
  const [sandboxPrompt, setSandboxPrompt] = useState(
    'Calculate standard and express shipping fees to New York, NY 10118 for 2 apparel items (weight: 1.2 kg, order subtotal: $120).'
  );
  const [sandboxMode, setSandboxMode] = useState<'demo' | 'byok'>('demo');
  const [sandboxKey, setSandboxKey] = useState(() => localStorage.getItem('shipvex_peer_tester_key') || '');
  const [isSandboxRunning, setIsSandboxRunning] = useState(false);
  const [sandboxMessages, setSandboxMessages] = useState<ChatMessage[]>([]);

  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5174';

  const endpoints = [
    {
      key: 'peer_url',
      label: 'ShipVex Peer Network URL (Aislexa / Caller)',
      url: `${origin}/agents/shipvex_shipping`,
      recommended: true,
      description: 'Primary resolved network URL loaded directly inside caller tab over CORS.',
    },
    {
      key: 'manifest_url',
      label: 'Discovery Manifest URL (CORS Enabled)',
      url: `${origin}/agents/agent-manifest.json`,
      recommended: false,
      description: 'Machine-readable MVP 0.3 manifest declaring site capabilities and networks.',
    },
    {
      key: 'network_url',
      label: 'Neuro SAN Network Definition (HOCON / JSON)',
      url: `${origin}/agents/shipvex_shipping.network.json`,
      recommended: false,
      description: 'Data-only graph containing rate_calculator and delivery_advisor nodes.',
    },
  ];

  const handleCopy = (key: string, url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const loadArtifact = () => {
    setIsLoadingArtifact(true);
    const targetPath = artifactTab === 'manifest'
      ? '/agents/agent-manifest.json'
      : '/agents/shipvex_shipping.network.json';

    fetch(targetPath)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => setArtifactContent(JSON.stringify(data, null, 2)))
      .catch((err) => setArtifactContent(`Error loading artifact: ${err.message}`))
      .finally(() => setIsLoadingArtifact(false));
  };

  useEffect(() => {
    if (activeTab === 'manifest') {
      loadArtifact();
    }
  }, [activeTab, artifactTab]);

  const handleCopyArtifact = () => {
    navigator.clipboard.writeText(artifactContent);
    setCopiedArtifact(true);
    setTimeout(() => setCopiedArtifact(false), 2000);
  };

  const handleRunSandbox = async (promptToRun?: string) => {
    if (!network || isSandboxRunning) return;
    const task = promptToRun || sandboxPrompt;
    setIsSandboxRunning(true);
    setSandboxMessages([]);

    const byokConfig: BYOKConfig = {
      routerUrl: 'https://api.openai.com/v1',
      apiKey: sandboxKey,
      model: 'gpt-4o',
    };

    try {
      const results = await PeerRuntimeEngine.execute({
        userTask: task,
        mode: sandboxMode,
        byokConfig,
        network,
      });
      setSandboxMessages(results);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setSandboxMessages([
        {
          id: 'err-' + Date.now(),
          role: 'assistant',
          agentId: 'system',
          content: `⚠️ Sandbox execution error: ${msg}`,
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsSandboxRunning(false);
    }
  };

  return (
    <section id="protocol" className="py-12 bg-[#F2F4F7] border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-8">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#004F9A] bg-blue-100/60 px-2.5 py-1 rounded-md uppercase tracking-wider mb-2">
            <i className="fa-solid fa-code-branch text-[10px]"></i>
            <span>{isAr ? 'البنية والتكامل' : 'Architecture & Integration'}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {isAr ? 'بروتوكول الربط مع المتاجر (MVP Profile 0.3)' : 'Worldwide Agentic Web Peer Protocol (MVP Profile 0.3)'}
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            {isAr
              ? 'المواصفات التقنية الكاملة ونقاط الاتصال العامة للتكامل مع متجر أيسليكسا والمنصات المرتبطة.'
              : 'Complete technical specification and public endpoints for integration with Aislexa and external agentic caller sites.'}
          </p>
        </div>

        {/* Outer Card with Navigation Tabs */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          {/* Tab Header Strip */}
          <div className="border-b border-slate-200 px-6 pt-4 flex gap-3 overflow-x-auto bg-[#F8FAFC]">
            {[
              { id: 'endpoints', label: isAr ? 'نقاط الاتصال الجاهزة' : 'Copy-Ready Endpoints', icon: 'fa-solid fa-link' },
              { id: 'manifest', label: isAr ? 'الملفات والتعريفات' : 'Artifacts & Manifest', icon: 'fa-solid fa-file-code' },
              { id: 'trust', label: isAr ? 'معايير الثقة والعزل' : 'Trust & Isolation Spec', icon: 'fa-solid fa-shield-halved' },
              { id: 'sandbox', label: isAr ? 'بيئة اختبار البروتوكول' : 'Protocol Sandbox Test', icon: 'fa-solid fa-play' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`pb-3 px-3 text-xs font-semibold flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${activeTab === tab.id
                  ? 'border-[#0071DC] text-[#0071DC]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
              >
                <i className={`${tab.icon} text-xs`}></i>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Tab 1: Endpoints */}
          {activeTab === 'endpoints' && (
            <div className="p-6 sm:p-8 space-y-4">
              <div className="mb-4">
                <h4 className="text-sm font-bold text-slate-900">Live Discoverable Agentic Endpoints</h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Static CORS-enabled JSON endpoints formatted according to the Neuro SAN HOCON specification.
                </p>
              </div>

              <div className="space-y-3">
                {endpoints.map((ep) => (
                  <div
                    key={ep.key}
                    className={`p-4 rounded-2xl border transition-all ${ep.recommended
                      ? 'bg-blue-50/40 border-[#0071DC]/40 shadow-xs'
                      : 'bg-[#F8FAFC] border-slate-200'
                      }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <i className={`fa-solid ${ep.recommended ? 'fa-truck-fast text-[#0071DC]' : 'fa-link text-slate-400'} text-xs`}></i>
                        <span className="text-xs font-bold text-slate-800">{ep.label}</span>
                        {ep.recommended && (
                          <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-[#0071DC] text-white">
                            Recommended
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-500 hidden sm:inline">{ep.description}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        readOnly
                        value={ep.url}
                        className="flex-1 bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono text-[#004F9A] select-all focus:outline-none"
                      />
                      <button
                        onClick={() => handleCopy(ep.key, ep.url)}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold font-mono transition-all cursor-pointer ${ep.recommended
                          ? 'bg-[#0071DC] hover:bg-[#0057A8] text-white shadow-xs'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300'
                          }`}
                      >
                        <i className={`fa-solid ${copiedKey === ep.key ? 'fa-circle-check' : 'fa-copy'}`}></i>
                        <span>{copiedKey === ep.key ? 'Copied' : ep.recommended ? 'Copy for Aislexa' : 'Copy'}</span>
                      </button>
                      <a
                        href={ep.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 border border-slate-300 transition-colors"
                        title="View Raw JSON"
                      >
                        <i className="fa-solid fa-up-right-from-square text-xs"></i>
                      </a>
                    </div>
                  </div>
                ))}
              </div>

              {/* Instructions Box */}
              <div className="mt-4 p-4 bg-[#F8FAFC] border border-slate-200 rounded-2xl text-xs text-slate-700 flex items-start gap-3">
                <i className="fa-solid fa-circle-info text-[#0071DC] text-sm mt-0.5"></i>
                <div>
                  <strong className="text-slate-900">How Aislexa Connects:</strong> In Aislexa&apos;s navigation bar, paste the Peer Network URL (<code>{origin}/agents/shipvex_shipping</code>) into the peer connection input or click <strong>Connect ShipVex Peer</strong>. Aislexa will fetch the definition over CORS, prompt the user for third-party consent, and execute `rate_calculator` locally in the browser tab.
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Artifacts Inspector */}
          {activeTab === 'manifest' && (
            <div className="p-6 sm:p-8 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex gap-2">
                  <button
                    onClick={() => setArtifactTab('manifest')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${artifactTab === 'manifest'
                      ? 'bg-[#0071DC] text-white shadow-xs'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                  >
                    agent-manifest.json
                  </button>
                  <button
                    onClick={() => setArtifactTab('network')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${artifactTab === 'network'
                      ? 'bg-[#0071DC] text-white shadow-xs'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                  >
                    shipvex_shipping.network.json
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={loadArtifact}
                    disabled={isLoadingArtifact}
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
                    title="Reload"
                  >
                    <i className={`fa-solid fa-arrows-rotate text-xs ${isLoadingArtifact ? 'fa-spin' : ''}`}></i>
                  </button>
                  <button
                    onClick={handleCopyArtifact}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-mono font-semibold cursor-pointer border border-slate-300"
                  >
                    <i className={`fa-solid ${copiedArtifact ? 'fa-circle-check text-emerald-600' : 'fa-copy'}`}></i>
                    <span>{copiedArtifact ? 'Copied' : 'Copy JSON'}</span>
                  </button>
                </div>
              </div>

              {/* Code viewer container */}
              <div className="bg-slate-900 rounded-2xl p-4 overflow-hidden shadow-inner">
                <pre className="h-96 overflow-y-auto text-xs font-mono text-cyan-300 leading-relaxed whitespace-pre-wrap select-text">
                  {artifactContent}
                </pre>
              </div>
            </div>
          )}

          {/* Tab 3: Trust & Isolation Spec */}
          {activeTab === 'trust' && (
            <div className="p-6 sm:p-8 space-y-6">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Zero-Secret Trust &amp; Isolation Architecture</h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  The Worldwide Agentic Web specification enforces mathematical separation between callers and peer agents.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200 space-y-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-blue-100 text-[#0071DC] flex items-center justify-center">
                      <i className="fa-solid fa-microchip text-xs"></i>
                    </div>
                    <h5 className="text-xs font-bold text-slate-900">In-Browser Local Execution</h5>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed pl-10">
                    ShipVex does not execute code on an untrusted remote server. The caller site fetches this definition over CORS and instantiates our agents directly inside the user&apos;s browser tab.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200 space-y-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                      <i className="fa-solid fa-key text-xs"></i>
                    </div>
                    <h5 className="text-xs font-bold text-slate-900">Zero Caller Key Access</h5>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed pl-10">
                    Our peer network inherits the caller&apos;s active inference router and model. We NEVER ask for, receive, or store caller BYOK API keys.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200 space-y-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                      <i className="fa-solid fa-lock text-xs"></i>
                    </div>
                    <h5 className="text-xs font-bold text-slate-900">Deny-by-Default sly_data Isolation</h5>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed pl-10">
                    All private session tokens, credit card numbers, passwords, and sensitive store state are denied by default across the boundary. Only non-sensitive delivery fields are accepted.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200 space-y-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                      <i className="fa-solid fa-globe text-xs"></i>
                    </div>
                    <h5 className="text-xs font-bold text-slate-900">Permissive CORS for Discovery</h5>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed pl-10">
                    All public endpoints serve <code>Access-Control-Allow-Origin: *</code> with GET and OPTIONS methods, ensuring seamless discovery for any agentic caller site.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Tab 4: Sandbox Tester */}
          {activeTab === 'sandbox' && (
            <div className="p-6 sm:p-8 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Standalone Peer Network Sandbox</h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Simulate direct protocol invocation of <code>shipvex_shipping</code> (`rate_calculator` + `delivery_advisor`).
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="bg-slate-100 p-0.5 rounded-lg border border-slate-300 flex items-center text-xs font-mono">
                    <button
                      onClick={() => setSandboxMode('demo')}
                      className={`px-2.5 py-1 rounded cursor-pointer ${sandboxMode === 'demo' ? 'bg-[#0071DC] text-white font-bold' : 'text-slate-600'
                        }`}
                    >
                      Demo
                    </button>
                    <button
                      onClick={() => setSandboxMode('byok')}
                      className={`px-2.5 py-1 rounded cursor-pointer ${sandboxMode === 'byok' ? 'bg-[#004F9A] text-white font-bold' : 'text-slate-600'
                        }`}
                    >
                      BYOK
                    </button>
                  </div>
                </div>
              </div>

              {sandboxMode === 'byok' && (
                <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl flex items-center gap-2 text-xs font-mono">
                  <i className="fa-solid fa-key text-amber-600"></i>
                  <input
                    type="password"
                    value={sandboxKey}
                    onChange={(e) => {
                      setSandboxKey(e.target.value);
                      localStorage.setItem('shipvex_peer_tester_key', e.target.value);
                    }}
                    placeholder="Enter OpenAI API Key (origin localStorage only)"
                    className="flex-1 bg-white border border-amber-300 rounded px-2.5 py-1 text-xs"
                  />
                  <button
                    onClick={() => {
                      setSandboxKey('');
                      localStorage.removeItem('shipvex_peer_tester_key');
                    }}
                    className="text-rose-600 hover:text-rose-800 font-semibold cursor-pointer"
                  >
                    Wipe
                  </button>
                </div>
              )}

              {/* Execution stream container */}
              <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-4 h-64 overflow-y-auto space-y-3">
                {sandboxMessages.length === 0 && !isSandboxRunning ? (
                  <div className="h-full flex flex-col items-center justify-center text-center text-slate-400">
                    <i className="fa-solid fa-play text-2xl text-slate-300 mb-2"></i>
                    <p className="text-xs">Enter a prompt below and click Execute to test protocol consensus.</p>
                  </div>
                ) : (
                  sandboxMessages.map((m) => (
                    <div key={m.id} className="p-3 bg-white border border-slate-200 rounded-xl text-xs space-y-1 shadow-2xs">
                      <div className="flex items-center justify-between font-mono text-[10px] text-slate-500 pb-1 border-b border-slate-100">
                        <span className="font-bold text-[#0071DC]">
                          <i className="fa-solid fa-robot mr-1"></i> {m.agentId}
                        </span>
                        <span>{new Date(m.timestamp).toLocaleTimeString()}</span>
                      </div>
                      <div className="text-slate-700 whitespace-pre-wrap leading-relaxed">
                        {m.content}
                      </div>
                    </div>
                  ))
                )}

                {isSandboxRunning && (
                  <div className="flex items-center gap-2 text-xs font-mono text-[#0071DC] animate-pulse">
                    <i className="fa-solid fa-spinner fa-spin"></i>
                    <span>Running rate_calculator and delegating to delivery_advisor...</span>
                  </div>
                )}
              </div>

              {/* Sandbox Input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={sandboxPrompt}
                  onChange={(e) => setSandboxPrompt(e.target.value)}
                  disabled={isSandboxRunning}
                  placeholder="Task prompt for rate_calculator..."
                  className="flex-1 bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0071DC]"
                />
                <button
                  onClick={() => handleRunSandbox()}
                  disabled={isSandboxRunning || !sandboxPrompt.trim()}
                  className="px-4 py-2 rounded-xl bg-[#0071DC] hover:bg-[#0057A8] disabled:bg-slate-200 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
                >
                  <i className="fa-solid fa-play text-xs"></i>
                  <span>Execute</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
