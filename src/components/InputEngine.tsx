import React, { useState } from 'react';
import { motion } from 'motion/react';
import { AnalysisDepth } from '../types';
import { useClients } from '../hooks/useDatabase';

interface InputEngineProps {
  onStartAnalysis: (url: string, depth: AnalysisDepth, niche: string, audience: string, clientId?: string) => void;
  onCancel: () => void;
}

export default function InputEngine({ onStartAnalysis, onCancel }: InputEngineProps) {
  const [url, setUrl] = useState('');
  const [niche, setNiche] = useState('');
  const [audience, setAudience] = useState('');
  const [depth, setDepth] = useState<AnalysisDepth>('Quick');
  const [clientId, setClientId] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { clients } = useClients();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;
    
    setIsAnalyzing(true);
    onStartAnalysis(url, depth, niche, audience, clientId || undefined);
  };

  const depthOptions: { value: AnalysisDepth, label: string, desc: string, icon: string }[] = [
    { value: 'Quick', label: 'Standard Scan', desc: 'Core UI/UX alignment audit.', icon: 'bolt' },
    { value: 'Deep', label: 'Enterprise Audit', desc: 'Full semantic & CRO mapping.', icon: 'radar' },
    { value: 'Enterprise', label: 'Neural Blueprint', desc: 'Recursive rebuild strategy.', icon: 'psychology' }
  ];

  return (
    <div className="min-h-screen bg-app text-white relative overflow-hidden flex flex-col items-center justify-center p-6">
      {/* Dynamic Background Glows */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-accent/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-purple-500/5 blur-[100px] rounded-full pointer-events-none" />

      <motion.header 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="fixed top-0 w-full z-50 bg-app/40 backdrop-blur-xl border-b border-white/5 h-16 flex items-center justify-between px-8"
      >
        <div className="flex items-center gap-4">
          <button 
            onClick={onCancel}
            className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-text-muted hover:text-white hover:bg-white/10 transition-all active:scale-90"
          >
            <span className="material-symbols-outlined text-sm">arrow_back</span>
          </button>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center">
              <span className="material-symbols-outlined text-accent text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>bolt</span>
            </div>
            <span className="font-headline font-black text-lg tracking-tight uppercase tabular-nums">Reweb AI</span>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
           <div className="hidden md:flex flex-col items-end mr-2">
              <span className="text-[10px] font-bold text-accent uppercase tracking-widest">Operator Active</span>
              <span className="text-[10px] text-text-muted">Vault Node: Alpha-1</span>
           </div>
           <div className="w-9 h-9 rounded-full border border-white/10 p-0.5 bg-surface-2">
              <div className="w-full h-full rounded-full bg-accent/20 flex items-center justify-center">
                 <span className="material-symbols-outlined text-accent text-sm">person</span>
              </div>
           </div>
        </div>
      </motion.header>

      <main className="w-full max-w-2xl relative z-10 pt-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-accent text-[10px] font-black uppercase tracking-widest mb-4">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-accent"></span>
            </span>
            Neural Intelligence Node
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter text-white mb-4">
             Initialize <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-purple-400">Analysis</span>
          </h1>
          <p className="text-text-muted max-w-lg mx-auto text-sm leading-relaxed">
             Deploy autonomous intelligence to scrape, audit, and blueprint the target entity. Estimate completion: 4-6 neural cycles.
          </p>
        </motion.div>

        <motion.form 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          onSubmit={handleSubmit}
          className="bg-surface/40 backdrop-blur-2xl border border-white/10 rounded-[32px] p-8 md:p-12 shadow-[0_32px_64px_rgba(0,0,0,0.4)] relative"
        >
          {/* Glass Overlay Effect */}
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
          
          <div className="space-y-8">
            {/* Primary Logic Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-widest text-text-muted flex items-center gap-2">
                     <span className="material-symbols-outlined text-xs">link</span> Target Domain
                  </label>
                  <input 
                    required
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://client-landing.com"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 text-white placeholder:text-white/20 focus:bg-white/10 focus:border-accent/50 outline-none transition-all"
                  />
               </div>

               <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-widest text-text-muted flex items-center gap-2">
                     <span className="material-symbols-outlined text-xs">business</span> Link Partner
                  </label>
                  <div className="relative">
                    <select 
                      value={clientId}
                      onChange={(e) => setClientId(e.target.value)}
                      className="w-full appearance-none bg-white/5 border border-white/10 rounded-2xl p-5 text-white focus:bg-white/10 focus:border-accent/50 outline-none transition-all"
                    >
                      <option value="" className="bg-surface">Anonymous Node</option>
                      {clients.map(c => (
                        <option key={c.id} value={c.id} className="bg-surface">{c.company_name}</option>
                      ))}
                    </select>
                    <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none">expand_more</span>
                  </div>
               </div>
            </div>

            {/* Context Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-widest text-text-muted flex items-center gap-2">
                     <span className="material-symbols-outlined text-xs">category</span> Market Niche
                  </label>
                  <input 
                    type="text"
                    value={niche}
                    onChange={(e) => setNiche(e.target.value)}
                    placeholder="e.g. Fintech, MedTech"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 text-white placeholder:text-white/20 focus:bg-white/10 focus:border-accent/50 outline-none transition-all"
                  />
               </div>
               <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-widest text-text-muted flex items-center gap-2">
                     <span className="material-symbols-outlined text-xs">group</span> Target Segment
                  </label>
                  <input 
                    type="text"
                    value={audience}
                    onChange={(e) => setAudience(e.target.value)}
                    placeholder="e.g. Fortune 500 decision makers"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 text-white placeholder:text-white/20 focus:bg-white/10 focus:border-accent/50 outline-none transition-all"
                  />
               </div>
            </div>

            {/* Depth Selector */}
            <div className="space-y-4">
               <label className="text-[10px] font-black uppercase tracking-widest text-text-muted flex items-center gap-2">
                  <span className="material-symbols-outlined text-xs">layers</span> Neural Depth Level
               </label>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {depthOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setDepth(opt.value)}
                      className={`relative text-left p-4 rounded-2xl border transition-all duration-300 group ${
                        depth === opt.value 
                          ? 'bg-accent/10 border-accent/50 shadow-[0_0_30px_rgba(124,156,255,0.1)]' 
                          : 'bg-white/5 border-white/5 hover:border-white/20'
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-xl mb-3 flex items-center justify-center transition-all ${
                        depth === opt.value ? 'bg-accent text-white' : 'bg-white/5 text-text-muted'
                      }`}>
                         <span className="material-symbols-outlined text-sm">{opt.icon}</span>
                      </div>
                      <div className={`font-black text-xs uppercase tracking-widest ${depth === opt.value ? 'text-white' : 'text-text-muted'}`}>{opt.label}</div>
                      <div className="text-[10px] text-text-tertiary mt-1 leading-tight">{opt.desc}</div>
                    </button>
                  ))}
               </div>
            </div>

            <button 
              type="submit"
              disabled={!url || isAnalyzing}
              className="w-full group bg-white text-black font-headline font-black text-lg py-5 rounded-3xl shadow-[0_0_40px_rgba(255,255,255,0.1)] hover:shadow-accent/40 hover:bg-accent hover:text-white active:scale-[0.98] transition-all duration-500 flex items-center justify-center gap-3 disabled:opacity-50"
            >
              {isAnalyzing ? (
                <>
                  <span className="material-symbols-outlined animate-spin">sync</span>
                  Initializing...
                </>
              ) : (
                <>
                  DEPLOY INTELLIGENCE ENGINE
                  <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">bolt</span>
                </>
              )}
            </button>
          </div>
        </motion.form>

        <div className="mt-12 grid grid-cols-3 gap-8">
           {[
             { icon: 'psychology', label: 'Neural', value: '15M+ Nodes' },
             { icon: 'security', label: 'Vault', value: 'AES-256' },
             { icon: 'share_reviews', label: 'Social', value: '98% Conf' }
           ].map(stat => (
             <div key={stat.label} className="text-center group">
                <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-3 group-hover:border-accent/50 transition-colors">
                   <span className="material-symbols-outlined text-text-muted text-lg group-hover:text-accent group-hover:fill-current">{stat.icon}</span>
                </div>
                <div className="text-[10px] font-black uppercase tracking-widest text-text-muted mb-0.5">{stat.label}</div>
                <div className="text-[11px] font-bold text-white">{stat.value}</div>
             </div>
           ))}
        </div>
      </main>
    </div>
  );
}

