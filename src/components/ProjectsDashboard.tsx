import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Project } from '../types';
import { projectStore } from '../lib/storage';
import { useProjects } from '../hooks/useDatabase';
import ConfirmModal from './ui/ConfirmModal';

interface ProjectsDashboardProps {
  onNewProject: () => void;
  onOpenProject: (id: string) => void;
}

export default function ProjectsDashboard({ onNewProject, onOpenProject }: ProjectsDashboardProps) {
  const { projects, loading } = useProjects();
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    await projectStore.deleteProject(id);
    setDeleteId(null);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 bg-surface-container rounded-[40px] border border-white/5 mx-6">
        <div className="w-12 h-12 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center animate-pulse mb-4">
           <span className="material-symbols-outlined text-accent text-3xl">hub</span>
        </div>
        <p className="text-[10px] font-black text-text-muted uppercase tracking-widest">Mapping Intelligence Nodes...</p>
      </div>
    );
  }

  const filteredProjects = projects.filter(p => 
    p.project_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.website_url.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const stats = {
    total: projects.length,
    analyzing: projects.filter(p => p.status === 'analyzing').length,
    ready: projects.filter(p => p.status === 'preview_ready').length
  };

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* ─── DASHBOARD HEADER ─────────────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-white/5 pb-10">
        <div className="space-y-4">
           <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-accent shadow-[0_0_8px_rgba(124,156,255,0.6)]" />
              <p className="text-[10px] font-black text-accent uppercase tracking-widest">Global Ecosystem</p>
           </div>
           <h1 className="text-4xl md:text-5xl font-headline font-black text-white uppercase tracking-tighter leading-none">
              Project <span className="text-accent underline decoration-accent/20 decoration-8 underline-offset-8">Nodes</span>
           </h1>
           <p className="text-text-muted text-xs font-bold max-w-xl leading-relaxed">
              Managing {projects.length} neural anchors across your client landscape. Each node represents a strategic digital surface analysis.
           </p>
        </div>
        
        <div className="flex items-center gap-4">
           <div className="relative group">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-text-muted text-sm transition-colors group-focus-within:text-accent">search</span>
              <input 
                 type="text"
                 placeholder="Search nodes..."
                 value={searchQuery}
                 onChange={(e) => setSearchQuery(e.target.value)}
                 className="h-14 bg-surface-container border border-white/5 rounded-2xl pl-12 pr-6 text-xs font-bold text-white focus:outline-none focus:border-accent/40 w-48 md:w-64 transition-all"
              />
           </div>
           <button 
              onClick={onNewProject}
              className="h-14 px-8 bg-accent text-white font-black uppercase tracking-widest text-[11px] rounded-2xl shadow-xl shadow-accent/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
           >
              Deploy Node
              <span className="material-symbols-outlined text-[18px]">add_circle</span>
           </button>
        </div>
      </div>

      {/* ─── QUICK METRICS ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <MetricBox label="Active Nodes" value={stats.total} icon="hub" />
         <MetricBox label="Analyzing" value={stats.analyzing} icon="psychology" subtext="Computational cycles active" />
         <MetricBox label="Ready for Rebuild" value={stats.ready} icon="rocket_launch" subtext="Validation complete" />
      </div>

      {/* ─── PROJECTS GRID ──────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
         <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, idx) => (
               <ProjectNodeCard 
                  key={project.id} 
                  project={project} 
                  index={idx}
                  onOpen={onOpenProject} 
                  onDelete={() => setDeleteId(project.id)}
               />
            ))}
         </AnimatePresence>
         
         {filteredProjects.length === 0 && searchQuery && (
            <div className="col-span-full py-24 text-center border-2 border-dashed border-white/5 rounded-[40px]">
               <span className="material-symbols-outlined text-text-muted text-5xl mb-4">search_off</span>
               <p className="text-text-muted font-black text-[10px] uppercase tracking-widest">No matching intelligence nodes found</p>
            </div>
         )}
      </div>

      <ConfirmModal
        isOpen={!!deleteId}
        title="Decommission Node"
        message="Are you sure you want to decommission this project node? All neural analysis data will be incinerated."
        confirmLabel="Confirm Decommission"
        onConfirm={() => deleteId && handleDelete(deleteId)}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

function MetricBox({ label, value, icon, subtext }: any) {
   return (
      <div className="bg-surface-container rounded-[32px] p-8 border border-white/5 relative overflow-hidden group">
         <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
            <span className="material-symbols-outlined text-6xl text-white">{icon}</span>
         </div>
         <div className="relative z-10 space-y-4">
            <div className="flex items-center gap-3">
               <div className="w-8 h-8 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center">
                  <span className="material-symbols-outlined text-accent text-sm">{icon}</span>
               </div>
               <span className="text-[10px] font-black text-text-muted uppercase tracking-widest">{label}</span>
            </div>
            <div>
               <div className="text-4xl font-headline font-black text-white">{value}</div>
               {subtext && <p className="text-[9px] font-bold text-text-muted uppercase tracking-widest mt-1 italic">{subtext}</p>}
            </div>
         </div>
      </div>
   );
}

function ProjectNodeCard({ project, onOpen, onDelete, index }: { project: Project; onOpen: any; onDelete: any; index: number; key?: React.Key }) {
   const healthColor = (project.health_score || 0) > 80 ? 'text-green-400' : 'text-amber-400';
   const statusColor = project.status === 'analyzing' ? 'bg-blue-500' : 'bg-accent';

   return (
      <motion.div 
         initial={{ opacity: 0, y: 20 }}
         animate={{ opacity: 1, y: 0 }}
         transition={{ delay: index * 0.05 }}
         className="group relative"
      >
         <div className="bg-surface-container rounded-[40px] border border-white/5 p-1 h-full hover:shadow-2xl hover:shadow-accent/5 transition-all duration-500">
            <div className="bg-app rounded-[38px] p-8 h-full flex flex-col relative overflow-hidden">
               {/* Health Indicator */}
               <div className="absolute top-6 right-6 flex items-center gap-2">
                  <div className={`text-[9px] font-black uppercase tracking-widest ${healthColor}`}>
                     Health {project.health_score || 0}%
                  </div>
                  <div className="flex gap-0.5">
                     {[1, 2, 3].map(i => (
                        <div key={i} className={`w-1 h-1.5 rounded-full ${i <= (project.health_score || 0) / 33 ? 'bg-accent' : 'bg-white/10'}`} />
                     ))}
                  </div>
               </div>

               {/* Project Info */}
               <div className="space-y-1 mb-8">
                  <h3 className="text-xl font-headline font-black text-white uppercase tracking-tight group-hover:text-accent transition-colors truncate pr-20">
                     {project.project_name}
                  </h3>
                  <div className="flex items-center gap-2 text-[10px] font-mono font-bold text-text-muted italic truncate">
                     <span className="material-symbols-outlined text-[12px]">language</span>
                     {project.website_url.replace(/^https?:\/\//, '')}
                  </div>
               </div>

               {/* Stats Grid */}
               <div className="grid grid-cols-2 gap-6 mb-10 pt-8 border-t border-white/5">
                  <div className="space-y-1">
                     <span className="text-[9px] font-black text-white/20 uppercase tracking-widest block font-headline">Status</span>
                     <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${statusColor} ${project.status === 'analyzing' ? 'animate-pulse' : ''}`} />
                        <span className="text-[10px] font-black text-white uppercase tracking-tight">{project.status.replace(/_/g, ' ')}</span>
                     </div>
                  </div>
                  <div className="space-y-1">
                     <span className="text-[9px] font-black text-white/20 uppercase tracking-widest block font-headline">Intelligence</span>
                     <span className="text-[10px] font-black text-text-secondary uppercase tracking-tight flex items-center gap-1.5 italic">
                        <span className="material-symbols-outlined text-[12px] text-accent">radar</span>
                        {project.overall_score || 0} Points
                     </span>
                  </div>
               </div>

               {/* Actions */}
               <div className="mt-auto flex items-center gap-3">
                  <button 
                     onClick={() => onOpen(project.id)}
                     className="flex-1 py-4 bg-white/5 border border-white/5 rounded-2xl text-[10px] font-black uppercase tracking-widest text-text-muted group-hover:bg-accent group-hover:text-white group-hover:border-accent transition-all flex items-center justify-center gap-2"
                  >
                     Open Node
                     <span className="material-symbols-outlined text-[16px] group-hover:translate-x-1 transition-transform">rocket_launch</span>
                  </button>
                  <button 
                     onClick={onDelete}
                     className="w-14 h-14 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-center text-text-muted hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/20 transition-all"
                  >
                     <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
               </div>
            </div>
         </div>
      </motion.div>
   );
}
