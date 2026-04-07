import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { useClients, useProjects } from '../hooks/useDatabase';
import { Client, Project } from '../types';

interface EnterprisePulseDashboardProps {
  onNewProject: () => void;
  onOpenProject: (id: string) => void;
  onOpenClient: (id: string) => void;
}

export default function EnterprisePulseDashboard({ 
  onNewProject, 
  onOpenProject, 
  onOpenClient 
}: EnterprisePulseDashboardProps) {
  const { clients, loading: clientsLoading } = useClients();
  const { projects, loading: projectsLoading } = useProjects();

  const metrics = useMemo(() => {
    if (!clients || !projects) return null;

    const totalPortfolioValue = clients.reduce((acc, c) => acc + (c.portfolio_value || c.deal_value || 0), 0);
    const activeProjects = projects.filter(p => p.status !== 'completed' && p.status !== 'error').length;
    const avgHealth = projects.length > 0 
      ? Math.round(projects.reduce((acc, p) => acc + (p.health_score || 0), 0) / projects.length) 
      : 0;
    const conversionWins = projects.filter(p => (p.overall_score || 0) > 80).length;

    return {
      totalPortfolioValue,
      activeProjects,
      avgHealth,
      conversionWins
    };
  }, [clients, projects]);

  if (clientsLoading || projectsLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <div className="w-12 h-12 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center animate-pulse">
           <span className="material-symbols-outlined text-accent animate-spin">sync</span>
        </div>
        <p className="text-[10px] font-black text-text-muted uppercase tracking-widest">Aggregating Pulse Data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      
      {/* ─── GLOBAL PULSE HUB ─────────────────────────────────────────────────── */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
         <PulseMetric 
            label="Portfolio Value" 
            value={`$${((metrics?.totalPortfolioValue || 0) / 1000).toFixed(1)}k`} 
            trend="+12.4%" 
            icon="payments" 
            accent="accent"
         />
         <PulseMetric 
            label="Active Nodes" 
            value={metrics?.activeProjects || 0} 
            trend="Stable" 
            icon="hub" 
            accent="cyan"
         />
         <PulseMetric 
            label="System Health" 
            value={`${metrics?.avgHealth || 0}%`} 
            trend="Nominal" 
            icon="health_and_safety" 
            accent="green"
            pulse
         />
         <PulseMetric 
            label="Conversion Wins" 
            value={metrics?.conversionWins || 0} 
            trend="+3 New" 
            icon="auto_awesome" 
            accent="purple"
         />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
         
         {/* HIGH-VALUE TARGETS & CLIENTS */}
         <div className="lg:col-span-2 space-y-8">
            <div className="bg-surface-container rounded-[32px] border border-white/5 p-8 shadow-2xl relative overflow-hidden group">
               <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
               <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-xl font-headline font-black text-white uppercase tracking-tight">Relationship Command</h2>
                    <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Top Enterprise Partnerships</p>
                  </div>
                  <button onClick={() => onOpenClient('list')} className="text-[10px] font-black text-accent hover:text-white uppercase tracking-widest transition-colors flex items-center gap-2">
                     View All <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                  </button>
               </div>

               <div className="space-y-4">
                  {clients?.slice(0, 5).map((client: Client) => (
                    <div 
                       key={client.id} 
                       onClick={() => onOpenClient(client.id)}
                       className="flex items-center justify-between p-4 bg-app/40 rounded-2xl border border-white/5 hover:border-accent/40 transition-all cursor-pointer group/item"
                    >
                       <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-surface-container-high border border-white/5 flex items-center justify-center text-text-muted group-hover/item:text-accent group-hover/item:bg-accent/10 transition-all">
                             <span className="material-symbols-outlined">corporate_fare</span>
                          </div>
                          <div>
                             <div className="text-sm font-bold text-white mb-0.5 group-hover/item:text-accent transition-colors">{client.company_name}</div>
                             <div className="flex items-center gap-2 text-[10px] text-text-muted font-bold uppercase tracking-tighter">
                                <span>{client.niche}</span>
                                <span className="w-1 h-1 rounded-full bg-white/10" />
                                <span>{client.status.replace('_', ' ')}</span>
                             </div>
                          </div>
                       </div>
                       <div className="text-right">
                          <div className="text-sm font-black text-white tabular-nums">${((client.portfolio_value || client.deal_value || 0) / 1000).toFixed(1)}k</div>
                          <div className="text-[9px] font-bold text-text-muted uppercase tracking-widest">Weight</div>
                       </div>
                    </div>
                  ))}
               </div>
            </div>

            {/* RECENT INTELLIGENCE NODES (Projects) */}
            <div className="bg-surface-container rounded-[32px] border border-white/5 p-8 shadow-2xl">
               <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-xl font-headline font-black text-white uppercase tracking-tight">Recent Intelligence</h2>
                    <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Active Audit Cycles</p>
                  </div>
                  <button onClick={onNewProject} className="px-6 py-2 bg-accent text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:brightness-110 active:scale-95 transition-all">
                     Initialize New Scan
                  </button>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {projects?.slice(0, 4).map((project: Project) => (
                    <div 
                       key={project.id} 
                       onClick={() => onOpenProject(project.id)}
                       className="p-5 bg-app/40 rounded-3xl border border-white/5 hover:bg-surface-container-high transition-all cursor-pointer group"
                    >
                       <div className="flex items-center justify-between mb-4">
                          <span className="material-symbols-outlined text-text-muted group-hover:text-accent transition-colors">rocket_launch</span>
                          <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md ${project.status === 'completed' ? 'text-green-400 bg-green-500/10' : 'text-accent bg-accent/10'}`}>
                             {project.status.replace('_', ' ')}
                          </span>
                       </div>
                       <h3 className="text-sm font-bold text-white mb-4 group-hover:text-accent transition-colors truncate">{project.project_name}</h3>
                       <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                             <div className="w-8 h-1 bg-white/5 rounded-full overflow-hidden">
                                <div className="h-full bg-accent" style={{ width: `${project.overall_score || 0}%` }} />
                             </div>
                             <span className="text-[10px] font-black text-white tabular-nums">{project.overall_score || 0}%</span>
                          </div>
                          <span className="material-symbols-outlined text-text-muted text-lg group-hover:translate-x-1 transition-transform">arrow_forward</span>
                       </div>
                    </div>
                  ))}
               </div>
            </div>
         </div>

         {/* RIGHT SIDEBAR: AI INSIGHTS & ACTIONS */}
         <aside className="space-y-8">
            
            {/* AI Strategic Intelligence */}
            <div className="bg-gradient-to-br from-accent/20 to-purple-500/20 rounded-[32px] p-8 border border-accent/20 shadow-xl relative overflow-hidden group">
               <div className="absolute -top-4 -right-4 w-24 h-24 bg-white/5 rotate-12 blur-2xl" />
               <div className="flex items-center gap-3 mb-6">
                  <span className="material-symbols-outlined text-accent animate-pulse">psychology</span>
                  <h3 className="text-xs font-black text-white uppercase tracking-[0.2em]">Strategic Vector</h3>
               </div>
               <p className="text-sm font-bold text-white/90 leading-relaxed italic mb-8">
                  \"Portfolio value has expanded by 18% this month. Recommended action: Initialize retention sequence for top 3 partners.\"
               </p>
               <button className="w-full py-4 bg-white text-black text-[10px] font-black uppercase tracking-widest rounded-2xl hover:scale-[1.02] active:scale-95 transition-all shadow-lg">
                  Execute Optimized Strategy
               </button>
            </div>

            {/* Quick Actions */}
            <div className="bg-surface-container rounded-[32px] border border-white/5 p-8">
               <h3 className="text-xs font-black text-white uppercase tracking-[0.2em] mb-6">Operations</h3>
               <div className="grid grid-cols-2 gap-4">
                  <ActionButton icon="radar" label="Prospect" color="accent" />
                  <ActionButton icon="add_card" label="Invoices" color="cyan" />
                  <ActionButton icon="analytics" label="Reports" color="purple" />
                  <ActionButton icon="settings_suggest" label="Settings" color="text-muted" />
               </div>
            </div>

            {/* System Status */}
            <div className="bg-black/20 rounded-3xl border border-white/5 p-6 flex items-center justify-between">
               <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
                  <span className="text-[10px] font-black text-text-muted uppercase tracking-widest">Neural Link Active</span>
               </div>
               <span className="text-[10px] font-mono text-text-muted">v2.4.0-kinetic</span>
            </div>
         </aside>

      </div>
    </div>
  );
}

function PulseMetric({ label, value, trend, icon, accent, pulse = false }: any) {
  const accentColors: any = {
    accent: 'text-accent border-accent/20 bg-accent/5',
    cyan: 'text-cyan-400 border-cyan-400/20 bg-cyan-400/5',
    green: 'text-green-400 border-green-400/20 bg-green-400/5',
    purple: 'text-purple-400 border-purple-400/20 bg-purple-400/5'
  };

  return (
    <div className="bg-surface-container rounded-3xl border border-white/5 p-6 shadow-xl relative overflow-hidden group hover:border-white/10 transition-all">
       <div className="flex items-center justify-between mb-4">
          <span className="text-[10px] font-black text-text-muted uppercase tracking-widest">{label}</span>
          <div className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all group-hover:scale-110 ${accentColors[accent]}`}>
             <span className={`material-symbols-outlined text-xl ${pulse ? 'animate-pulse' : ''}`}>{icon}</span>
          </div>
       </div>
       <div className="flex items-end justify-between">
          <h2 className="text-3xl font-black text-white tracking-tight tabular-nums">{value}</h2>
          <span className={`text-[10px] font-bold ${trend.startsWith('+') ? 'text-green-400' : 'text-text-muted'} italic mb-1 uppercase tracking-tighter`}>{trend}</span>
       </div>
       <div className="absolute bottom-0 left-0 h-[3px] bg-gradient-to-r from-transparent via-accent/20 to-transparent w-full opacity-0 group-hover:opacity-100 transition-opacity" />
    </div>
  );
}

function ActionButton({ icon, label, color }: any) {
  return (
    <button className="flex flex-col items-center justify-center aspect-square bg-app rounded-2xl border border-white/5 hover:border-accent hover:bg-accent/5 transition-all group">
       <span className={`material-symbols-outlined text-${color} text-2xl mb-2 group-hover:scale-110 transition-transform`}>{icon}</span>
       <span className="text-[9px] font-black text-text-muted group-hover:text-white uppercase tracking-widest">{label}</span>
    </button>
  );
}
