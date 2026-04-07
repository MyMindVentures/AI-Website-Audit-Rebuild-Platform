import React from 'react';
import { motion } from 'motion/react';
import { Client, Project } from '../types';
import { useClientProjects } from '../hooks/useDatabase';

interface ClientPortfolioHubProps {
  client: Client;
  onOpenProject: (id: string) => void;
  onBack: () => void;
}

export default function ClientPortfolioHub({ client, onOpenProject, onBack }: ClientPortfolioHubProps) {
  const { projects, loading } = useClientProjects(client.id);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 bg-app rounded-[40px] border border-white/5">
        <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center animate-pulse">
           <span className="material-symbols-outlined text-accent animate-spin">hub</span>
        </div>
        <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mt-4">Mapping Digital Surface...</p>
      </div>
    );
  }

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* ─── HUB HEADER ─────────────────────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-white/5 pb-10">
        <div className="space-y-4">
           <button onClick={onBack} className="flex items-center gap-2 text-[10px] font-black text-text-muted uppercase tracking-widest hover:text-white transition-colors group">
              <span className="material-symbols-outlined text-[14px] group-hover:-translate-x-1 transition-transform">arrow_back</span>
              Back to Command Center
           </button>
           <h1 className="text-4xl md:text-5xl font-headline font-black text-white uppercase tracking-tighter leading-none">
              Surface <span className="text-accent underline decoration-accent/20 decoration-8 underline-offset-8">Ecosystem</span>
           </h1>
           <p className="text-text-muted text-xs font-bold max-w-xl leading-relaxed">
              Consolidated intelligence for {client.company_name}'s multi-domain landscape. Each node represents a strategic conversion vector.
           </p>
        </div>
        
        <div className="flex items-center gap-4">
           <div className="px-6 py-3 bg-surface-container rounded-2xl border border-white/5 text-center">
              <div className="text-[9px] font-black text-text-muted uppercase tracking-widest mb-1">Total Nodes</div>
              <div className="text-2xl font-black text-white tabular-nums">{projects.length}</div>
           </div>
           <button className="h-14 px-8 bg-accent text-white font-black uppercase tracking-widest text-[11px] rounded-2xl shadow-xl shadow-accent/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-2">
              Deploy New Node
              <span className="material-symbols-outlined text-[18px]">add_circle</span>
           </button>
        </div>
      </div>

      {/* ─── ECOSYSTEM GRID ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
         {projects.map((project: Project) => (
            <PortfolioNodeCard key={project.id} project={project} onOpen={onOpenProject} />
         ))}
         
         {/* Placeholder for expansion */}
         <div className="h-full min-h-[300px] rounded-[40px] border-2 border-dashed border-white/5 flex flex-col items-center justify-center p-10 text-center group hover:border-accent/40 transition-all cursor-pointer">
            <div className="w-16 h-16 rounded-[24px] bg-white/5 border border-white/10 flex items-center justify-center mb-6 group-hover:bg-accent/10 group-hover:border-accent/20 transition-all">
               <span className="material-symbols-outlined text-text-muted text-3xl group-hover:text-accent group-hover:scale-110 transition-all">add_link</span>
            </div>
            <h3 className="text-sm font-black text-white uppercase tracking-widest mb-2">Initialize Node</h3>
            <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest leading-relaxed">Expand the {client.company_name} digital footprint via AI-driven replication.</p>
         </div>
      </div>

      {/* ─── SHARED ASSETS & BRAND DNA ─────────────────────────────────────────── */}
      <section className="bg-surface-container rounded-[40px] border border-white/5 p-10 shadow-2xl relative overflow-hidden">
         <div className="absolute top-0 right-0 p-10 opacity-10">
            <span className="material-symbols-outlined text-9xl">dna</span>
         </div>
         <div className="relative z-10">
            <h2 className="text-xl font-headline font-black text-white uppercase tracking-widest mb-8">Shared Brand DNA</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
               <SharedAsset label="SVG Logos" icon="image" count="12 Files" />
               <SharedAsset label="PRD Docs" icon="description" count="4 Docs" />
               <SharedAsset label="Style Scale" icon="palette" count="V3.1" />
               <SharedAsset label="Copy Vault" icon="rebase_edit" count="24 Blks" />
               <SharedAsset label="SEO Target" icon="radar" count="Active" />
               <SharedAsset label="Fonts / UI" icon="font_download" count="Manrope" />
            </div>
         </div>
      </section>
    </div>
  );
}

function PortfolioNodeCard({ project, onOpen }: { project: Project; onOpen: any }) {
   const healthColor = (project.health_score || 0) > 80 ? 'text-green-400' : 'text-amber-400';
   const healthBg = (project.health_score || 0) > 80 ? 'bg-green-500/10 border-green-500/20' : 'bg-amber-500/10 border-amber-500/20';

   return (
      <div className="bg-surface-container rounded-[40px] border border-white/5 p-1 overflow-hidden group hover:shadow-2xl hover:shadow-accent/5 transition-all">
         <div className="bg-app rounded-[38px] p-8 h-full flex flex-col relative overflow-hidden">
            <div className="absolute top-0 right-0 w-40 h-40 bg-accent/5 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
            
            <div className="flex items-center justify-between mb-8">
               <div className={`px-4 py-1.5 rounded-full border text-[9px] font-black uppercase tracking-[0.1em] ${healthBg} ${healthColor}`}>
                  Health: {project.health_score || 0}%
               </div>
               <span className="material-symbols-outlined text-text-muted group-hover:text-white transition-colors">more_horiz</span>
            </div>

            <div className="space-y-2 mb-8">
               <h3 className="text-lg font-headline font-black text-white uppercase tracking-tight group-hover:text-accent transition-colors truncate" title={project.project_name}>
                  {project.project_name}
               </h3>
               <p className="text-[11px] font-mono font-bold text-text-muted italic truncate">{project.website_url || 'deployment.reweb.ai'}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-10">
               <div className="space-y-1">
                  <span className="text-[9px] font-black text-white/20 uppercase tracking-widest block">Status</span>
                  <span className="text-[10px] font-black text-text-secondary uppercase tracking-tight flex items-center gap-1.5">
                     <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                     {project.status.replace('_', ' ')}
                  </span>
               </div>
               <div className="space-y-1">
                  <span className="text-[9px] font-black text-white/20 uppercase tracking-widest block">Domain Status</span>
                  <span className="text-[10px] font-black text-text-secondary uppercase tracking-tight flex items-center gap-1.5 italic">
                     <span className="material-symbols-outlined text-[12px] text-green-400">language</span>
                     {project.domain_status || 'Active'}
                  </span>
               </div>
            </div>

            <button 
               onClick={() => onOpen(project.id)}
               className="mt-auto w-full py-4 bg-white/5 border border-white/5 rounded-2xl text-[10px] font-black uppercase tracking-widest text-text-muted group-hover:bg-accent group-hover:text-white group-hover:border-accent transition-all flex items-center justify-center gap-2"
            >
               Access Workspace
               <span className="material-symbols-outlined text-[16px] translate-x-2 group-hover:translate-x-0 opacity-0 group-hover:opacity-100 transition-all">rocket_launch</span>
            </button>
         </div>
      </div>
   );
}

function SharedAsset({ label, icon, count }: any) {
   return (
      <div className="p-4 bg-app rounded-2xl border border-white/5 hover:border-accent/40 transition-all cursor-pointer group text-center space-y-3">
         <div className="w-10 h-10 rounded-xl bg-surface-container-high border border-white/5 flex items-center justify-center mx-auto group-hover:bg-accent/10 transition-colors">
            <span className="material-symbols-outlined text-text-muted group-hover:text-accent transition-colors">{icon}</span>
         </div>
         <div>
            <div className="text-[9px] font-black text-white uppercase tracking-widest mb-0.5">{label}</div>
            <div className="text-[10px] font-bold text-text-muted italic">{count}</div>
         </div>
      </div>
   );
}
