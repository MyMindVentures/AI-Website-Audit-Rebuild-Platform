import React from 'react';
import { AuditData } from '../types';

interface ScoresAnalysisProps {
  data: AuditData;
}

export default function ScoresAnalysis({ data }: ScoresAnalysisProps) {
  const { scores } = data;

  const scoreItems = [
    { label: 'UX Architecture', value: scores.ux, icon: 'architecture', description: 'User journey fluidity and cognitive load.' },
    { label: 'Neural Design', value: scores.ui, icon: 'draw', description: 'Visual hierarchy and aesthetic precision.' },
    { label: 'Search Authority', value: scores.seo, icon: 'travel_explore', description: 'Technical SEO and crawlability benchmarks.' },
    { label: 'Conversion Velocity', value: scores.cro, icon: 'bolt', description: 'Call-to-action efficacy and funnel friction.' },
    { label: 'Narrative Logic', value: scores.copy, icon: 'history_edu', description: 'Persuasion mechanics and value prop clarity.' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Primary Score Module */}
      <div className="relative overflow-hidden bg-surface-container rounded-3xl border border-white/5 p-8 md:p-12 flex flex-col md:flex-row items-center gap-12 group">
        {/* Glow effect */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent/10 rounded-full blur-[100px] -mr-32 -mt-32 group-hover:bg-accent/20 transition-all duration-1000" />
        
        <div className="relative w-48 h-48 md:w-64 md:h-64 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90 filter drop-shadow-[0_0_15px_rgba(173,198,255,0.2)]">
            <circle
              className="text-white/5"
              strokeWidth="12"
              stroke="currentColor"
              fill="transparent"
              r="45%"
              cx="50%"
              cy="50%"
            />
            <circle
              className="text-accent transition-all duration-1500 ease-out"
              strokeWidth="12"
              strokeDasharray="283"
              strokeDashoffset={283 - (scores.overall / 100) * 283}
              strokeLinecap="round"
              stroke="currentColor"
              fill="transparent"
              r="45%"
              cx="50%"
              cy="50%"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-6xl md:text-8xl font-black text-white tracking-tighter uppercase tabular-nums">
              {scores.overall}
            </span>
            <span className="text-[10px] md:text-xs font-black uppercase tracking-[0.3em] text-accent mt-[-4px]">
              Platform Meta Score
            </span>
          </div>
        </div>

        <div className="flex-1 space-y-4 text-center md:text-left relative z-10">
          <div className="inline-flex items-center gap-2 bg-accent/10 px-3 py-1 rounded-full border border-accent/20 mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-widest text-accent">Analysis Verified</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-headline font-black text-white leading-tight">
            Diagnostic Integrity
          </h2>
          <p className="text-text-muted text-sm md:text-base max-w-xl leading-relaxed">
            Our neural engine has benchmarked this project against top-tier performance standards. 
            The current score indicates a <span className="text-white font-bold">{scores.overall < 50 ? 'critical need for intervention' : 'significant opportunity for optimization'}</span> to achieve market parity.
          </p>
          <div className="flex flex-wrap gap-3 pt-4">
            <div className="bg-surface-container-high px-4 py-2 rounded-xl border border-white/5 text-xs font-bold text-text-muted">
              Stability: <span className="text-white">94%</span>
            </div>
            <div className="bg-surface-container-high px-4 py-2 rounded-xl border border-white/5 text-xs font-bold text-text-muted">
              Market Percentile: <span className="text-white">Top 22%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Metric Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {scoreItems.map((item) => (
          <div key={item.label} className="bg-surface border border-white/5 rounded-2xl p-6 hover:bg-surface-container-low transition-all duration-300 group">
            <div className="flex justify-between items-start mb-6">
              <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center group-hover:bg-accent/10 group-hover:text-accent transition-all">
                <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
              </div>
              <div className="text-right">
                <span className="text-2xl font-black text-white group-hover:text-accent transition-colors">{item.value}%</span>
                <p className="text-[9px] uppercase tracking-widest text-text-muted font-bold">Accuracy</p>
              </div>
            </div>
            
            <h3 className="font-headline font-black text-white uppercase tracking-tighter text-sm mb-1">{item.label}</h3>
            <p className="text-[11px] text-text-muted leading-relaxed mb-6 h-8 line-clamp-2">{item.description}</p>
            
            <div className="relative h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
              <div 
                className="absolute top-0 left-0 h-full bg-accent rounded-full transition-all duration-1000 delay-500 shadow-[0_0_10px_rgba(124,156,255,0.4)]"
                style={{ width: `${item.value}%` }}
              />
            </div>
          </div>
        ))}

        {/* Action Card */}
        <div className="bg-gradient-to-br from-accent to-accent/60 rounded-2xl p-6 flex flex-col justify-between shadow-xl shadow-accent/20 group hover:scale-[1.02] transition-all cursor-pointer overflow-hidden relative">
          <div className="absolute -top-12 -right-12 w-32 h-32 bg-white/10 rounded-full blur-3xl group-hover:scale-125 transition-transform duration-1000" />
          <div className="relative z-10">
            <h3 className="text-xl font-black text-white leading-tight mb-2 uppercase tracking-tighter">Scale Intelligence</h3>
            <p className="text-[11px] text-white/80 leading-relaxed font-bold">Run a deep-dive neural analysis to unlock secondary optimization layers.</p>
          </div>
          <button className="mt-8 bg-white text-accent text-[10px] font-black uppercase tracking-widest py-3 rounded-xl shadow-lg flex items-center justify-center gap-2 group-hover:gap-4 transition-all relative z-10">
            Increase Depth
            <span className="material-symbols-outlined text-[14px]">trending_up</span>
          </button>
        </div>
      </div>
    </div>
  );
}
