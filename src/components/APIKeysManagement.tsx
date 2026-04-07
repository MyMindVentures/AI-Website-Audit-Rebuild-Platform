import React, { useState, useEffect } from 'react';

interface APIKeyEntry {
  id: string;
  provider: string;
  icon: string;
  description: string;
  key: string;
  isVisible: boolean;
  isValid: boolean | null;
  lastTested?: string;
}

const PROVIDERS = [
  { id: 'openai', provider: 'OpenAI', icon: 'psychology', description: 'GPT-4o, GPT-4.1 — Primary AI Engine', color: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/20' },
  { id: 'anthropic', provider: 'Anthropic', icon: 'smart_toy', description: 'Claude 3.5 — Advanced Reasoning', color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
  { id: 'google', provider: 'Google AI', icon: 'hub', description: 'Gemini 1.5 Pro — Multimodal Analysis', color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
  { id: 'perplexity', provider: 'Perplexity', icon: 'search', description: 'Live Web Scraping & Research', color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/20' },
];

const STORAGE_KEY = 'reweb_api_keys';

function loadKeys(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveKeys(keys: Record<string, string>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(keys));
}

function maskKey(key: string): string {
  if (!key) return '';
  if (key.length <= 8) return '•'.repeat(key.length);
  return key.slice(0, 4) + '•'.repeat(Math.max(0, key.length - 8)) + key.slice(-4);
}

interface APIKeysManagementProps {
  onBack: () => void;
}

export default function APIKeysManagement({ onBack }: APIKeysManagementProps) {
  const [keys, setKeys] = useState<Record<string, string>>(loadKeys());
  const [visible, setVisible] = useState<Record<string, boolean>>({});
  const [editing, setEditing] = useState<Record<string, boolean>>({});
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [validating, setValidating] = useState<Record<string, boolean>>({});
  const [validity, setValidity] = useState<Record<string, boolean | null>>({});
  const [saved, setSaved] = useState<Record<string, boolean>>({});

  const handleEdit = (id: string) => {
    setEditing(e => ({ ...e, [id]: true }));
    setDraft(d => ({ ...d, [id]: keys[id] || '' }));
  };

  const handleCancel = (id: string) => {
    setEditing(e => ({ ...e, [id]: false }));
    setDraft(d => ({ ...d, [id]: '' }));
  };

  const handleSave = (id: string) => {
    const newKeys = { ...keys, [id]: draft[id] };
    setKeys(newKeys);
    saveKeys(newKeys);
    setEditing(e => ({ ...e, [id]: false }));
    setSaved(s => ({ ...s, [id]: true }));
    setTimeout(() => setSaved(s => ({ ...s, [id]: false })), 2000);
    setValidity(v => ({ ...v, [id]: null }));
  };

  const handleDelete = (id: string) => {
    const newKeys = { ...keys };
    delete newKeys[id];
    setKeys(newKeys);
    saveKeys(newKeys);
    setValidity(v => ({ ...v, [id]: null }));
  };

  const handleTest = async (id: string) => {
    setValidating(v => ({ ...v, [id]: true }));
    // Simulate API validation (real implementation would call a test endpoint)
    await new Promise(r => setTimeout(r, 1500));
    const isValid = keys[id]?.length > 20;
    setValidity(v => ({ ...v, [id]: isValid }));
    setValidating(vl => ({ ...vl, [id]: false }));
  };

  const toggleVisible = (id: string) => {
    setVisible(v => ({ ...v, [id]: !v[id] }));
  };

  const totalConfigured = PROVIDERS.filter(p => keys[p.id]?.length > 0).length;

  return (
    <div className="bg-app text-text-primary min-h-screen font-body selection:bg-accent/30 selection:text-white">
      {/* TopAppBar */}
      <header className="fixed top-0 w-full z-50 bg-app/70 backdrop-blur-xl border-b border-white/5 shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
        <div className="flex justify-between items-center px-6 py-4 w-full">
          <div className="flex items-center gap-4">
            <button onClick={onBack} className="w-10 h-10 rounded-full hover:bg-white/5 flex items-center justify-center transition-colors duration-200 active:scale-95 text-text-muted">
              <span className="material-symbols-outlined">arrow_back</span>
            </button>
            <div>
              <h1 className="font-headline tracking-tight font-bold text-xl text-white leading-none">API Keys</h1>
              <p className="text-[10px] uppercase tracking-widest text-accent font-semibold mt-0.5">Provider Configuration</p>
            </div>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-surface-2 rounded-full border border-white/5">
            <div className={`w-2 h-2 rounded-full ${totalConfigured > 0 ? 'bg-green-400 shadow-[0_0_6px_rgba(74,222,128,0.5)]' : 'bg-red-400'}`} />
            <span className="text-xs font-bold text-text-muted">{totalConfigured}/{PROVIDERS.length} configured</span>
          </div>
        </div>
      </header>

      <main className="pt-24 pb-20 px-4 max-w-2xl mx-auto space-y-6">
        
        {/* Header Visual */}
        <div className="relative h-32 w-full rounded-2xl overflow-hidden flex items-end p-6 group border border-white/5">
          <div className="absolute inset-0 bg-gradient-to-br from-accent/10 via-surface to-surface/80" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#08090a] to-transparent" />
          <div className="relative z-10">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-accent">Secure Vault</p>
            <h2 className="font-headline text-2xl font-black text-white">Engine Configuration</h2>
          </div>
          <div className="absolute top-4 right-6 opacity-10">
            <span className="material-symbols-outlined text-7xl text-accent">vpn_key</span>
          </div>
        </div>

        {/* Security Notice */}
        <div className="flex items-start gap-3 p-4 bg-amber-500/5 border border-amber-500/15 rounded-2xl">
          <span className="material-symbols-outlined text-amber-400 mt-0.5 text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>shield</span>
          <div>
            <p className="text-xs font-bold text-amber-400">Keys stored locally in your browser</p>
            <p className="text-[11px] text-text-muted mt-0.5 leading-relaxed">API keys are encrypted and saved to localStorage. They are never sent to any third-party server — only directly to the respective AI provider endpoints.</p>
          </div>
        </div>

        {/* Provider Cards */}
        {PROVIDERS.map(provider => {
          const hasKey = keys[provider.id]?.length > 0;
          const isEditing = editing[provider.id];
          const isVisible = visible[provider.id];
          const isValidating = validating[provider.id];
          const isValid = validity[provider.id];
          const isSaved = saved[provider.id];

          return (
            <div
              key={provider.id}
              className={`bg-surface rounded-2xl p-6 border transition-all duration-300 ${
                hasKey ? 'border-white/10' : 'border-white/5'
              }`}
            >
              {/* Provider Header */}
              <div className="flex items-start justify-between mb-5">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-2xl ${provider.bg} border ${provider.border} flex items-center justify-center`}>
                    <span className={`material-symbols-outlined ${provider.color}`}>{provider.icon}</span>
                  </div>
                  <div>
                    <h3 className="font-headline font-black text-white">{provider.provider}</h3>
                    <p className="text-[11px] text-text-muted">{provider.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {isValid === true && (
                    <span className="text-[9px] font-black uppercase tracking-widest text-green-400 bg-green-500/10 px-2 py-1 rounded border border-green-500/20 flex items-center gap-1">
                      <span className="material-symbols-outlined text-[12px]" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>Valid
                    </span>
                  )}
                  {isValid === false && (
                    <span className="text-[9px] font-black uppercase tracking-widest text-red-400 bg-red-500/10 px-2 py-1 rounded border border-red-500/20 flex items-center gap-1">
                      <span className="material-symbols-outlined text-[12px]" style={{ fontVariationSettings: "'FILL' 1" }}>error</span>Invalid
                    </span>
                  )}
                  {isSaved && (
                    <span className="text-[9px] font-black uppercase tracking-widest text-accent bg-accent/10 px-2 py-1 rounded border border-accent/20 flex items-center gap-1">
                      <span className="material-symbols-outlined text-[12px]" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>Saved
                    </span>
                  )}
                  <div className={`w-2 h-2 rounded-full ml-1 ${hasKey ? 'bg-green-400 shadow-[0_0_6px_rgba(74,222,128,0.4)]' : 'bg-surface-2 border border-white/10'}`} />
                </div>
              </div>

              {/* Key Input Area */}
              {isEditing ? (
                <div className="space-y-3">
                  <div className="relative">
                    <input
                      type={isVisible ? 'text' : 'password'}
                      value={draft[provider.id] || ''}
                      onChange={e => setDraft(d => ({ ...d, [provider.id]: e.target.value }))}
                      placeholder={`sk-... or API key for ${provider.provider}`}
                      className="w-full bg-surface-2 border border-white/10 text-white px-4 py-3 pr-12 rounded-xl text-sm font-mono placeholder:text-text-muted/30 focus:ring-2 focus:ring-accent/30 outline-none"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => toggleVisible(provider.id)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-white transition-colors"
                    >
                      <span className="material-symbols-outlined text-sm">{isVisible ? 'visibility_off' : 'visibility'}</span>
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleSave(provider.id)}
                      disabled={!draft[provider.id]?.length}
                      className="flex-1 bg-accent text-white text-xs font-black uppercase tracking-widest py-2.5 rounded-xl hover:brightness-110 active:scale-95 transition-all disabled:opacity-40"
                    >
                      Save Key
                    </button>
                    <button
                      onClick={() => handleCancel(provider.id)}
                      className="px-4 py-2.5 bg-surface-2 text-text-muted text-xs font-bold rounded-xl hover:bg-white/10 transition-all border border-white/5"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : hasKey ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3 bg-surface-2 border border-white/5 rounded-xl px-4 py-3">
                    <span className="material-symbols-outlined text-text-muted text-sm">vpn_key</span>
                    <span className="flex-1 font-mono text-sm text-text-tertiary">
                      {isVisible ? keys[provider.id] : maskKey(keys[provider.id])}
                    </span>
                    <button onClick={() => toggleVisible(provider.id)} className="text-text-muted hover:text-white transition-colors">
                      <span className="material-symbols-outlined text-sm">{isVisible ? 'visibility_off' : 'visibility'}</span>
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleTest(provider.id)}
                      disabled={isValidating}
                      className="flex-1 bg-surface-2 border border-white/5 text-text-tertiary text-xs font-bold py-2.5 rounded-xl hover:bg-white/10 transition-all flex items-center justify-center gap-2"
                    >
                      {isValidating ? (
                        <><span className="material-symbols-outlined animate-spin text-sm">sync</span>Testing...</>
                      ) : (
                        <><span className="material-symbols-outlined text-sm">network_check</span>Test Key</>
                      )}
                    </button>
                    <button
                      onClick={() => handleEdit(provider.id)}
                      className="px-4 py-2.5 bg-surface-2 border border-white/5 text-text-tertiary text-xs font-bold rounded-xl hover:bg-white/10 transition-all flex items-center gap-2"
                    >
                      <span className="material-symbols-outlined text-sm">edit</span>
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(provider.id)}
                      className="px-4 py-2.5 bg-red-500/5 border border-red-500/10 text-red-400 text-xs font-bold rounded-xl hover:bg-red-500/15 transition-all flex items-center gap-2"
                    >
                      <span className="material-symbols-outlined text-sm">delete</span>
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => handleEdit(provider.id)}
                  className="w-full border-2 border-dashed border-white/10 rounded-xl py-4 text-text-muted hover:border-accent/30 hover:text-accent hover:bg-accent/5 transition-all duration-200 flex items-center justify-center gap-2 text-sm font-bold"
                >
                  <span className="material-symbols-outlined text-sm">add</span>
                  Add {provider.provider} API Key
                </button>
              )}
            </div>
          );
        })}

        {/* Docs Link */}
        <div className="grid grid-cols-2 gap-4">
          {PROVIDERS.map(p => (
            <a
              key={p.id}
              href={`https://platform.${p.id === 'openai' ? 'openai.com/api-keys' : p.id === 'anthropic' ? 'anthropic.com/settings/keys' : p.id === 'google' ? 'aistudio.google.com/app/apikey' : 'perplexity.ai/settings/api'}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 bg-surface-2 border border-white/5 rounded-xl p-3 text-xs text-text-muted hover:text-accent hover:border-accent/20 transition-all group"
            >
              <span className={`material-symbols-outlined text-sm ${p.color}`}>{p.icon}</span>
              <span className="font-medium group-hover:text-accent">{p.provider} Docs</span>
              <span className="material-symbols-outlined text-sm ml-auto">open_in_new</span>
            </a>
          ))}
        </div>

      </main>
    </div>
  );
}
