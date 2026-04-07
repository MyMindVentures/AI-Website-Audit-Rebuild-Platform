import React, { useState } from 'react';
import { Project } from '../types';

interface ContentCreatorProps {
  project: Project;
  onUpdateProject: (updates: Partial<Project>) => void;
}

export default function ContentCreator({ project, onUpdateProject }: ContentCreatorProps) {
  const [selectedPageIndex, setSelectedPageIndex] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);

  const pages = project.audit_data?.blueprint.page_structures || [];
  const currentPage = pages[selectedPageIndex];

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => setIsGenerating(false), 2500);
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-screen overflow-hidden mt-[-32px] pt-8">
      
      {/* Page Navigation Sidebar */}
      <aside className="w-full lg:w-72 bg-surface/30 backdrop-blur-xl border border-white/5 rounded-3xl p-4 flex flex-col gap-2 overflow-y-auto max-h-[70vh] lg:max-h-full">
         <div className="px-3 py-2 mb-2">
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-accent">Architecture Nodes</h3>
            <p className="text-xs text-text-muted font-bold italic">Select a page to forge</p>
         </div>
         {pages.map((page, idx) => (
           <button
             key={idx}
             onClick={() => setSelectedPageIndex(idx)}
             className={`w-full text-left p-4 rounded-2xl transition-all duration-300 flex items-center justify-between group ${
               selectedPageIndex === idx 
                 ? 'bg-accent/10 border-l-4 border-l-accent border border-white/5 shadow-lg' 
                 : 'hover:bg-white/5 border border-transparent'
             }`}
           >
             <div className="flex flex-col gap-0.5">
               <span className={`text-[11px] font-black uppercase tracking-tighter transition-colors ${selectedPageIndex === idx ? 'text-white' : 'text-text-secondary group-hover:text-text-primary'}`}>
                 {page.page}
               </span>
               <span className="text-[9px] text-text-tertiary">14 Blocks</span>
             </div>
             {selectedPageIndex === idx && (
               <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse shadow-[0_0_8px_rgba(124,156,255,0.6)]" />
             )}
           </button>
         ))}

         <div className="mt-auto p-4 bg-accent/5 rounded-2xl border border-dashed border-accent/20 text-center space-y-3">
            <p className="text-[9px] font-black uppercase tracking-widest text-text-muted leading-relaxed">
              Generate full sitemap content in a single sequence.
            </p>
            <button className="w-full py-3 bg-accent/10 text-accent text-[9px] font-black uppercase tracking-widest rounded-xl border border-accent/20 hover:bg-accent hover:text-white transition-all">
              Forge All Nodes
            </button>
         </div>
      </aside>

      {/* Main Content Workspace */}
      <main className="flex-1 flex flex-col bg-surface-container rounded-3xl border border-white/5 overflow-hidden relative shadow-2xl">
         
         {/* Top Bar */}
         <header className="px-8 py-6 border-b border-white/5 flex flex-col md:flex-row items-center justify-between gap-4 bg-surface-container-high/60 backdrop-blur-md sticky top-0 z-20">
            <div className="flex items-center gap-4">
               <div className="w-1.5 h-10 bg-accent rounded-full" />
               <div>
                 <h2 className="text-2xl font-black text-white tracking-tighter uppercase tabular-nums">
                   {currentPage?.page || 'Neural Forge'}
                 </h2>
                 <p className="text-[10px] font-black uppercase tracking-widest text-text-muted mt-1">Status: <span className="text-green-400">Content Verified</span></p>
               </div>
            </div>
            
            <div className="flex items-center gap-3">
               <div className="flex bg-black/30 p-1 rounded-xl border border-white/5 mr-4">
                  <button className="px-3 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest text-white bg-accent shadow-lg shadow-accent/20">Edit</button>
                  <button className="px-3 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest text-text-muted hover:text-text-secondary">Preview</button>
               </div>
               <button 
                 onClick={handleGenerate}
                 disabled={isGenerating}
                 className="px-6 h-12 bg-accent text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-xl shadow-accent/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50 disabled:scale-100"
               >
                 {isGenerating ? (
                   <>
                     <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                     Forging...
                   </>
                 ) : (
                   <>
                     Rewrite Node
                     <span className="material-symbols-outlined text-[16px]">psychology</span>
                   </>
                 )}
               </button>
            </div>
         </header>

         {/* Content Blocks */}
         <div className="flex-1 overflow-y-auto p-8 space-y-10 custom-scrollbar">
            
            {/* Meta Information Section */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="space-y-2">
                 <label className="text-[10px] font-black uppercase tracking-widest text-accent">Meta Title <span className="text-text-muted italic">(55-60 Characters)</span></label>
                 <div className="bg-black/20 border border-white/5 p-4 rounded-xl text-xs text-white font-medium italic select-all cursor-text focus-within:border-accent/40 transition-colors">
                   {currentPage?.page} Reimagined | Scalable Solutions for Modern Business
                 </div>
               </div>
               <div className="space-y-2">
                 <label className="text-[10px] font-black uppercase tracking-widest text-accent">Meta Description <span className="text-text-muted italic">(150-160 Characters)</span></label>
                 <div className="bg-black/20 border border-white/5 p-4 rounded-xl text-xs text-white font-medium italic select-all cursor-text focus-within:border-accent/40 transition-colors">
                   Discover the future of digital architecture. We help innovative companies build high-performance systems that drive growth and security.
                 </div>
               </div>
            </section>

            {/* Individual blocks */}
            {currentPage?.sections.map((section, idx) => (
              <section key={idx} className="relative group/section animate-in fade-in slide-in-from-bottom-2 duration-500" style={{ animationDelay: `${idx * 100}ms` }}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-black font-mono text-accent bg-accent/10 w-6 h-6 rounded flex items-center justify-center border border-accent/20">{idx + 1}</span>
                    <h4 className="text-[11px] font-headline font-black text-white uppercase tracking-widest">{section}</h4>
                  </div>
                  <div className="flex items-center gap-4 opacity-0 group-hover/section:opacity-100 transition-opacity duration-300">
                    <button className="text-[10px] font-black uppercase tracking-widest text-text-muted hover:text-white flex items-center gap-1 transition-colors">
                      Copy
                      <span className="material-symbols-outlined text-[14px]">content_copy</span>
                    </button>
                    <button className="text-[10px] font-black uppercase tracking-widest text-text-muted hover:text-accent flex items-center gap-1 transition-colors">
                      Regen
                      <span className="material-symbols-outlined text-[14px]">cached</span>
                    </button>
                  </div>
                </div>

                <div className="relative overflow-hidden bg-app border border-white/5 rounded-2xl p-6 group-hover/section:border-accent/20 transition-all duration-300">
                  <p className="text-sm text-text-secondary leading-relaxed font-bold italic group-hover/section:text-white transition-colors">
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aliquam nec ex at massa scelerisque efficitur. 
                    Vivamus auctor ligula sit amet varius dictum. Nullam vehicula sapien vel arcu feugiat feugiat. 
                    Vivamus euismod, velit quis sodales placerat, sapien nisi hendrerit tellus, sed gravida mi erat porta nunc.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="text-[9px] font-black uppercase tracking-widest bg-white/5 text-text-muted px-2 py-0.5 rounded border border-white/5">H2 Heading</span>
                    <span className="text-[9px] font-black uppercase tracking-widest bg-white/5 text-text-muted px-2 py-0.5 rounded border border-white/5">Persuasive Tone</span>
                    <span className="text-[9px] font-black uppercase tracking-widest bg-white/5 text-text-muted px-2 py-0.5 rounded border border-white/5">48 Words</span>
                  </div>
                </div>
              </section>
            ))}

            {/* Bottom Padding */}
            <div className="h-24" />
         </div>

         {/* Right Control Floating Panel */}
         <div className="absolute bottom-10 right-10 flex flex-col gap-4 items-end">
            <div className="bg-surface-container-highest/90 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-2xl flex flex-col gap-3 min-w-[200px] animate-in zoom-in duration-500 delay-700">
               <div className="space-y-1">
                 <p className="text-[10px] font-black uppercase tracking-widest text-text-muted">Narrative Personality</p>
                 <div className="flex gap-2">
                    <div className="w-2 h-2 rounded-full bg-accent" />
                    <span className="text-xs font-bold text-white uppercase tabular-nums">Aggressive-Pro</span>
                 </div>
               </div>
               <div className="h-[1px] bg-white/5 w-full" />
               <div className="space-y-1">
                 <p className="text-[10px] font-black uppercase tracking-widest text-text-muted">Neural Confidence</p>
                 <div className="flex gap-2 items-center">
                    <div className="h-1 flex-1 bg-white/10 rounded-full overflow-hidden">
                       <div className="h-full bg-green-400 w-[92%]" />
                    </div>
                    <span className="text-[10px] font-black font-mono text-green-400">92%</span>
                 </div>
               </div>
            </div>
            <button className="w-16 h-16 rounded-full bg-accent text-white shadow-2xl shadow-accent/40 flex items-center justify-center hover:scale-110 active:scale-95 transition-all group overflow-hidden">
               <div className="absolute inset-0 bg-white/20 translate-y-16 group-hover:translate-y-0 transition-transform duration-500" />
               <span className="material-symbols-outlined relative z-10 text-2xl">auto_fix_high</span>
            </button>
         </div>

      </main>
    </div>
  );
}
