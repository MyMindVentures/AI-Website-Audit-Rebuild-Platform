import React from 'react';
import { AuditData } from '../types';

interface AuditFindingsDetailProps {
  data: AuditData;
}

export default function AuditFindingsDetail({ data }: AuditFindingsDetailProps) {
  const categories = [
    { 
      title: 'Structural Criticalities', 
      items: data.critical_issues, 
      icon: 'warning', 
      color: 'text-red-400', 
      bg: 'bg-red-500/10',
      description: 'Blocking failures that require immediate architectural remediation.'
    },
    { 
      title: 'Acceleration Wins', 
      items: data.quick_wins, 
      icon: 'bolt', 
      color: 'text-amber-400', 
      bg: 'bg-amber-500/10',
      description: 'High-impact deployments with minimal technical overhead.'
    },
    { 
      title: 'Capital Opportunities', 
      items: data.revenue_opportunities, 
      icon: 'trending_up', 
      color: 'text-accent', 
      bg: 'bg-accent/10',
      description: 'Strategic growth vectors identified by neural analysis.'
    },
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {categories.map((cat, idx) => (
          <div key={idx} className="flex flex-col h-full space-y-4">
            {/* Column Header */}
            <div className="bg-surface-container rounded-2xl p-6 border border-white/5 relative overflow-hidden group">
              {/* Decorative accent */}
              <div className={`absolute -top-4 -right-4 w-12 h-12 ${cat.bg} rounded-full blur-2xl group-hover:scale-150 transition-transform duration-1000`} />
              
              <div className="flex items-center gap-3 mb-2 relative z-10">
                <div className={`w-8 h-8 rounded-lg ${cat.bg} ${cat.color} flex items-center justify-center`}>
                  <span className="material-symbols-outlined text-[18px]">{cat.icon}</span>
                </div>
                <h3 className="font-headline font-black text-white uppercase tracking-tighter text-sm">{cat.title}</h3>
              </div>
              <p className="text-[10px] text-text-muted font-bold leading-relaxed relative z-10">{cat.description}</p>
            </div>

            {/* Findings List */}
            <div className="flex-1 space-y-3">
              {cat.items.map((item, i) => (
                <div 
                  key={i} 
                  className="bg-surface border border-white/5 rounded-xl p-5 hover:bg-surface-container-low hover:translate-x-1 transition-all duration-300 group cursor-default"
                >
                  <div className="flex gap-4">
                    <div className="mt-1 flex-shrink-0 w-1.5 h-1.5 rounded-full bg-white/20 group-hover:bg-accent transition-colors shadow-[0_0_8px_transparent] group-hover:shadow-accent/40" />
                    <p className="text-xs text-text-secondary leading-relaxed font-medium group-hover:text-white transition-colors italic">
                       {item}
                    </p>
                  </div>
                  
                  {/* Mock Evidence/Action */}
                  <div className="mt-4 flex items-center justify-between pt-4 border-t border-white/5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="text-[9px] font-black uppercase tracking-widest text-accent flex items-center gap-1 hover:brightness-125">
                      Explore Issue
                      <span className="material-symbols-outlined text-[12px]">open_in_new</span>
                    </button>
                    <span className="text-[9px] font-black uppercase tracking-widest text-text-tertiary">Priority Map: High</span>
                  </div>
                </div>
              ))}
              
              {cat.items.length === 0 && (
                <div className="bg-white/5 border border-dashed border-white/10 rounded-xl p-10 flex flex-col items-center justify-center text-center opacity-40">
                  <span className="material-symbols-outlined text-text-muted text-3xl mb-2">check_circle</span>
                  <p className="text-[10px] font-black uppercase tracking-widest text-text-muted">No anomalies detected</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Intelligence Summary Footer */}
      <div className="bg-surface-container-high rounded-2xl p-8 border border-white/5 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-accent/5 to-transparent pointer-events-none" />
        <div className="relative z-10 max-w-2xl">
          <h4 className="text-white font-headline font-black uppercase tracking-tighter mb-2">Neural Recommendation Sequence</h4>
          <p className="text-text-muted text-xs leading-relaxed font-bold">
            Based on the identified criticalities, we recommend initializing the <span className="text-accent underline decoration-accent/20 cursor-pointer">Blueprint Engine</span> immediately. 
            Addressing these findings through a structural rebuild will yield an estimated 14% increase in conversion velocity.
          </p>
        </div>
        <button className="relative z-10 px-8 py-4 bg-accent text-white font-black uppercase tracking-widest text-xs rounded-xl shadow-xl shadow-accent/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-2 whitespace-nowrap">
          Execute System Rebuild
          <span className="material-symbols-outlined text-[16px]">bolt</span>
        </button>
      </div>
    </div>
  );
}
