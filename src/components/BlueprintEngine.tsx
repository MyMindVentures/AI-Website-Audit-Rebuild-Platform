import React from 'react';
import { AuditData } from '../types';

interface BlueprintEngineProps {
  data: AuditData;
}

export default function BlueprintEngine({ data }: BlueprintEngineProps) {
  const { blueprint } = data;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'needs_rebuild': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      case 'new': return 'text-green-400 bg-green-500/10 border-green-500/20';
      case 'keep': return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
      default: return 'text-text-muted bg-white/5 border-white/10';
    }
  };

  const getStatusLabel = (status: string) => {
    return status.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  };

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      
      {/* Sitemap Section */}
      <section className="relative group">
        <div className="absolute -inset-4 bg-accent/5 rounded-[40px] blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-2xl bg-accent/10 text-accent flex items-center justify-center shadow-[0_0_20px_rgba(124,156,255,0.1)]">
                <span className="material-symbols-outlined text-[20px]">architecture</span>
              </div>
              <h2 className="text-2xl md:text-3xl font-headline font-black text-white uppercase tracking-tighter">System Blueprint</h2>
            </div>
            <p className="text-text-muted text-xs font-bold leading-relaxed max-w-xl">
              Proposed architectural hierarchy for the legacy environment. Each node is prioritized based on conversion weight and SEO integrity.
            </p>
          </div>
          <button className="h-12 px-6 bg-surface-container rounded-xl border border-white/5 text-[10px] font-black uppercase tracking-widest text-white hover:bg-surface-container-high transition-all flex items-center gap-2">
            Export JSON Architecture
            <span className="material-symbols-outlined text-[16px]">file_download</span>
          </button>
        </div>

        <div className="relative overflow-hidden bg-surface-container rounded-3xl border border-white/5 shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-high border-b border-white/5">
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-text-muted">Node Name</th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-text-muted">Slug Path</th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-text-muted">Intervention Status</th>
                  <th className="px-8 py-5 text-right text-[10px] font-black uppercase tracking-widest text-text-muted">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {blueprint.sitemap.map((item, idx) => (
                  <tr key={idx} className="hover:bg-white/[0.02] transition-colors group/row">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                        <div className="w-1.5 h-1.5 rounded-full bg-accent/40 group-hover/row:bg-accent group-hover/row:scale-150 transition-all shadow-[0_0_8px_rgba(124,156,255,0)] group-hover/row:shadow-accent/40" />
                        <span className="text-sm font-bold text-white group-hover/row:text-accent transition-colors italic">{item.name}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                       <span className="text-[11px] font-mono font-black text-text-muted bg-black/20 px-2 py-0.5 rounded-lg border border-white/5">{item.path}</span>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`px-4 py-1.5 inline-flex text-[9px] font-black uppercase tracking-[0.1em] rounded-full border shadow-lg ${getStatusColor(item.status)}`}>
                        {getStatusLabel(item.status)}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-right">
                       <button className="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center opacity-0 group-hover/row:opacity-100 transition-opacity hover:bg-accent hover:text-white transition-all transform hover:scale-110">
                         <span className="material-symbols-outlined text-[18px]">settings</span>
                       </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Page Structures Section */}
      <section className="relative">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-2xl bg-accent/10 text-accent flex items-center justify-center shadow-[0_0_20px_rgba(124,156,255,0.1)]">
            <span className="material-symbols-outlined text-[20px]">layers</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-headline font-black text-white uppercase tracking-tighter">Diagnostic Modules</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {blueprint.page_structures.map((page, idx) => (
            <div key={idx} className="relative overflow-hidden bg-surface rounded-3xl p-8 border border-white/5 hover:border-accent/30 transition-all duration-500 group shadow-lg">
              {/* Background gradient */}
              <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
              
              <div className="relative z-10 flex items-center justify-between mb-8 pb-4 border-b border-white/5">
                <h3 className="text-lg font-headline font-black text-white tracking-widest uppercase">{page.page}</h3>
                <span className="text-[10px] font-black uppercase tracking-widest text-text-muted">{page.sections.length} Elements</span>
              </div>
              
              <ol className="relative z-10 space-y-4">
                {page.sections.map((section, sIdx) => (
                  <li key={sIdx} className="flex items-start gap-4 group/item">
                    <span className="mt-0.5 flex-shrink-0 w-5 h-5 rounded-lg bg-surface-container-high text-accent flex items-center justify-center text-[10px] font-black font-mono border border-white/5 group-hover/item:bg-accent group-hover/item:text-white transition-all">
                      {String(sIdx + 1).padStart(2, '0')}
                    </span>
                    <div className="space-y-1">
                      <p className="text-xs text-text-secondary leading-relaxed font-bold transition-colors group-hover/item:text-white italic">{section}</p>
                      <div className="h-[1px] w-0 bg-accent/40 group-hover/item:w-full transition-all duration-500" />
                    </div>
                  </li>
                ))}
              </ol>

              <div className="mt-8 pt-6 border-t border-white/5 relative z-10 flex justify-between items-center opacity-20 group-hover:opacity-100 transition-opacity duration-500">
                <p className="text-[9px] font-black uppercase tracking-widest text-text-muted">Analysis Vector: CRO-Optimization</p>
                <div className="flex gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                  <div className="w-1.5 h-1.5 rounded-full bg-accent" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Blueprint CTA */}
      <div className="bg-app border border-white/10 rounded-[40px] p-1 shadow-[0_0_50px_rgba(0,0,0,0.5)]">
        <div className="bg-surface-container rounded-[38px] p-8 md:p-12 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
           <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_20%_20%,rgba(124,156,255,0.05),transparent_50%)]" />
           <div className="relative z-10 space-y-3">
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-accent">Neural Engine</span>
              <h2 className="text-3xl md:text-5xl font-black text-white leading-none tracking-tighter uppercase tabular-nums">1.2K Lines of Logic</h2>
              <p className="text-text-muted text-xs md:text-sm font-bold max-w-lg leading-relaxed">
                The current architecture is finalized. All design tokens are synchronized and content blocks have been prioritized. You are ready for the production environment.
              </p>
           </div>
           <div className="relative z-10 flex-shrink-0">
             <button className="px-10 py-5 bg-accent text-white font-black uppercase tracking-widest text-sm rounded-full shadow-2xl shadow-accent/40 hover:scale-105 active:scale-95 transition-all flex items-center gap-3">
               Launch Content Forge
               <span className="material-symbols-outlined text-[18px]">bolt</span>
             </button>
           </div>
        </div>
      </div>

    </div>
  );
}
