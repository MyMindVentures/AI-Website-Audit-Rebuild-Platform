import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Client, Project, ClientStatus, Stakeholder, BrandAsset } from '../types';
import { clientStore } from '../lib/storage';
import { useClients, useClientProjects, useProjects } from '../hooks/useDatabase';

interface ClientDetailViewProps {
  clientId: string;
  onBack: () => void;
  onOpenProject: (projectId: string) => void;
}

import ConfirmModal from './ui/ConfirmModal';

export default function ClientDetailView({ clientId, onBack, onOpenProject }: ClientDetailViewProps) {
  const { clients, loading: clientsLoading } = useClients();
  const { projects: linkedProjects, loading: projectsLoading } = useClientProjects(clientId);
  const { projects: allProjects, loading: allProjectsLoading } = useProjects();
  
  const [activeTab, setActiveTab] = useState<'overview' | 'portfolio' | 'reference'>('overview');
  const [isLinkingProject, setIsLinkingProject] = useState(false);
  const [newNoteContent, setNewNoteContent] = useState('');
  const [deleteNoteId, setDeleteNoteId] = useState<string | null>(null);
  const [unlinkProjectId, setUnlinkProjectId] = useState<string | null>(null);

  const client = useMemo(() => clients.find(c => c.id === clientId), [clients, clientId]);

  if (clientsLoading || projectsLoading || allProjectsLoading) {
    return (
      <div className="min-h-screen bg-app flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center animate-pulse">
            <span className="material-symbols-outlined text-accent animate-spin">sync</span>
          </div>
          <p className="text-text-muted text-[10px] font-black uppercase tracking-widest">Syncing Intelligence...</p>
        </div>
      </div>
    );
  }

  if (!client) return null;

  const handleStatusChange = async (newStatus: ClientStatus) => {
    await clientStore.updateClientStatus(clientId, newStatus);
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteContent.trim()) return;
    await clientStore.addClientNote(clientId, newNoteContent);
    setNewNoteContent('');
  };

  const handleDeleteNote = async (noteId: string) => {
    await clientStore.deleteClientNote(clientId, noteId);
    setDeleteNoteId(null);
  };

  const handleLinkProject = async (projectId: string) => {
    await clientStore.linkProjectToClient(clientId, projectId);
    setIsLinkingProject(false);
  };

  const handleUnlinkProject = async (projectId: string) => {
    await clientStore.unlinkProjectFromClient(projectId);
    setUnlinkProjectId(null);
  };

  const availableProjectsToLink = allProjects.filter(p => !linkedProjects.find(lp => lp.id === p.id));

  // --- Derived Metrics ---
  const confidenceScore = client.confidence_score || 85; 
  const portfolioValue = client.portfolio_value || (client.deal_value || 0);

  return (
    <div className="min-h-screen bg-app text-white font-sans selection:bg-accent/30 overflow-x-hidden">
      
      {/* ─── HUD HEADER ─────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 bg-app/80 backdrop-blur-xl border-b border-white/5 py-4 px-6 md:px-10">
        <div className="max-w-[1600px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <button 
              onClick={onBack}
              className="w-10 h-10 rounded-xl bg-surface-container border border-white/5 flex items-center justify-center hover:bg-surface-container-high transition-all group"
            >
              <span className="material-symbols-outlined text-text-muted group-hover:text-white transition-colors">arrow_back</span>
            </button>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-2xl md:text-3xl font-headline font-black tracking-tight uppercase tabular-nums">
                  {client.company_name}
                </h1>
                <div className="px-3 py-1 rounded-lg bg-accent/10 border border-accent/20 text-accent text-[10px] font-black uppercase tracking-widest animate-pulse">
                  Enterprise
                </div>
              </div>
              <div className="flex items-center gap-4 text-text-muted text-[11px] font-bold uppercase tracking-wider">
                <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]" /> REL_ID: {client.id.slice(0, 8)}</span>
                <span className="w-1 h-1 rounded-full bg-white/10" />
                <span className="flex items-center gap-1.5 uppercase leading-none">{client.location || 'Global Operations'}</span>
              </div>
            </div>
          </div>

          {/* Relationship HUD Metrics */}
          <div className="flex items-center gap-2 md:gap-4 overflow-x-auto pb-2 md:pb-0">
             <HUDMetric 
                label="Confidence Score" 
                value={`${confidenceScore}%`} 
                trend="Stable"
                icon="cognition"
                accent={confidenceScore > 90 ? 'cyan' : 'accent'}
                pulse
             />
             <HUDMetric 
                label="Portfolio Value" 
                value={`$${(portfolioValue / 1000).toFixed(1)}K`} 
                trend="High Weight"
                icon="account_balance_wallet"
             />
             <div className="px-5 py-3 h-14 bg-surface-container rounded-2xl border border-white/5 flex flex-col justify-center gap-1 min-w-[140px]">
                <span className="text-[9px] font-black text-text-muted uppercase tracking-widest leading-none">Status</span>
                <select 
                   value={client.status}
                   onChange={(e) => handleStatusChange(e.target.value as ClientStatus)}
                   className="bg-transparent text-sm font-black text-white hover:text-accent transition-colors outline-none cursor-pointer uppercase tracking-tight"
                >
                    <option value="lead">Lead Access</option>
                    <option value="contacted">Contacted</option>
                    <option value="interested">High Interest</option>
                    <option value="proposal_sent">Proposal Active</option>
                    <option value="negotiating">In Negotiation</option>
                    <option value="won">Partner Secured</option>
                    <option value="lost">Lost Cycle</option>
                </select>
             </div>
          </div>
        </div>
      </header>

      {/* ─── MAIN HUB LAYOUT ────────────────────────────────────────────────────── */}
      <main className="max-w-[1600px] mx-auto p-6 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* LEFT SIDEBAR: INTELLIGENCE & STAKEHOLDERS */}
        <aside className="lg:col-span-3 space-y-8 order-2 lg:order-1">
          
          {/* Company Intelligence */}
          <section className="bg-surface-container rounded-3xl border border-white/5 p-6 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 blur-3xl rounded-full" />
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xs font-black text-white uppercase tracking-[0.2em]">Intelligence</h3>
              <span className="material-symbols-outlined text-text-muted text-lg">info</span>
            </div>
            
            <div className="space-y-5">
               <InfoItem label="Dominant Niche" value={client.niche || 'Software Architecture'} icon="category" />
               <InfoItem label="Revenue Tier" value={client.revenue_tier || '$50M - $250M'} icon="payments" />
               <InfoItem label="Global Headcount" value={client.headcount || '250 - 500'} icon="groups" />
               <InfoItem label="Digital Surface" value={client.website_url ? new URL(client.website_url).hostname : 'No Primary URL'} icon="language" isLink href={client.website_url} />
            </div>
            
            <button className="w-full mt-8 py-3 bg-white/5 border border-white/5 rounded-xl text-[10px] font-black uppercase tracking-widest text-text-muted hover:bg-white/10 hover:text-white transition-all">
               Refresh Intelligence Scan
            </button>
          </section>

          {/* Stakeholders */}
          <section className="bg-surface-container rounded-3xl border border-white/5 p-6 shadow-xl">
             <div className="flex items-center justify-between mb-6">
                <h3 className="text-xs font-black text-white uppercase tracking-[0.2em]">Decision Makers</h3>
                <button className="w-8 h-8 rounded-lg bg-surface-container-high border border-white/5 flex items-center justify-center hover:bg-accent hover:border-accent transition-all">
                   <span className="material-symbols-outlined text-[16px]">person_add</span>
                </button>
             </div>
             
             <div className="space-y-4">
                {(client.stakeholders || [
                  { name: 'Marcus Sterling', role: 'Chief Executive Officer', avatar: '' },
                  { name: 'Elena Vance', role: 'Head of Growth / Marketing', avatar: '' }
                ]).map((sh: Stakeholder, idx: number) => (
                  <div key={idx} className="flex items-center gap-3 p-3 bg-app rounded-2xl border border-white/5 hover:border-accent/40 transition-all cursor-pointer group">
                     <div className="w-10 h-10 rounded-xl bg-surface-container-high border border-white/5 flex items-center justify-center group-hover:bg-accent/10 transition-colors">
                        <span className="material-symbols-outlined text-text-muted group-hover:text-accent transition-colors">person</span>
                     </div>
                     <div>
                        <div className="text-sm font-bold text-white leading-none mb-1 group-hover:text-accent transition-colors">{sh.name}</div>
                        <div className="text-[10px] font-black text-text-muted uppercase tracking-tighter italic">{sh.role}</div>
                     </div>
                  </div>
                ))}
             </div>
          </section>

          {/* Reference Vault */}
          <section className="bg-surface-container rounded-3xl border border-white/5 p-6 shadow-xl relative overflow-hidden">
             <div className="absolute top-0 right-0 w-4 h-full bg-accent/5 blur-xl" />
             <div className="flex items-center justify-between mb-6">
                <h3 className="text-xs font-black text-white uppercase tracking-[0.2em]">Reference Vault</h3>
                <span className="material-symbols-outlined text-text-muted text-lg">folder_open</span>
             </div>
             
             <div className="grid grid-cols-2 gap-3">
                {(client.brand_assets || [
                   { name: 'Brand Guide V2', type: 'PDF' },
                   { name: 'PRD October', type: 'DOCX' },
                   { name: 'Market Intel', type: 'JSON' }
                ]).map((asset: BrandAsset, idx: number) => (
                   <div key={idx} className="p-3 bg-app rounded-2xl border border-white/5 hover:bg-surface-container-high transition-all cursor-pointer text-center group">
                      <span className="material-symbols-outlined text-accent/40 mb-2 group-hover:text-accent group-hover:scale-110 transition-all block text-xl">description</span>
                      <div className="text-[10px] font-bold text-text-secondary truncate">{asset.name}</div>
                   </div>
                ))}
             </div>
          </section>
        </aside>

        {/* CENTER COLUMN: ACTIVITY, PORTFOLIO, NOTES */}
        <section className="lg:col-span-9 space-y-10 order-1 lg:order-2">
           
           {/* Hub Navigation Tabs */}
           <div className="flex items-center gap-1 p-1 bg-surface-container rounded-2xl border border-white/5 w-fit">
              {['overview', 'portfolio', 'reference'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab as any)}
                  className={`px-8 py-3 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all ${
                    activeTab === tab 
                      ? 'bg-accent text-white shadow-lg shadow-accent/20 scale-[1.05] z-10' 
                      : 'text-text-muted hover:text-white hover:bg-white/5'
                  }`}
                >
                  {tab}
                </button>
              ))}
           </div>

           <AnimatePresence mode="wait">
              {activeTab === 'overview' && (
                <motion.div 
                   key="overview"
                   initial={{ opacity: 0, y: 10 }}
                   animate={{ opacity: 1, y: 0 }}
                   exit={{ opacity: 0, y: -10 }}
                   className="grid grid-cols-1 xl:grid-cols-2 gap-10"
                >
                   {/* Neural Activity Feed */}
                   <section className="bg-surface-container rounded-[32px] border border-white/5 p-8 shadow-2xl relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-8">
                         <div className="w-2 h-2 rounded-full bg-accent animate-ping" />
                      </div>
                      <div className="flex items-center justify-between mb-8">
                         <div>
                            <h2 className="text-lg font-headline font-black text-white uppercase tracking-widest">Neural Feed</h2>
                            <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Synchronized Interaction Log</p>
                         </div>
                         <button className="flex items-center gap-2 px-4 py-2 bg-surface-container-high border border-white/5 rounded-xl text-[10px] font-black uppercase tracking-widest text-text-muted hover:text-white hover:bg-white/10 transition-all">
                            Filter
                            <span className="material-symbols-outlined text-[16px]">keyboard_arrow_down</span>
                         </button>
                      </div>

                      {/* Input Frame */}
                      <form onSubmit={handleAddNote} className="mb-10 relative group">
                         <div className="absolute -inset-1 bg-gradient-to-r from-accent/20 to-purple-500/20 rounded-[22px] blur opacity-0 group-focus-within:opacity-100 transition-opacity" />
                         <div className="relative bg-app rounded-3xl border border-white/10 p-1">
                            <textarea 
                               value={newNoteContent}
                               onChange={(e) => setNewNoteContent(e.target.value)}
                               placeholder="Input strategic note or relationship update..."
                               className="w-full bg-transparent p-5 text-sm text-white placeholder-text-muted/40 font-bold focus:ring-0 outline-none resize-none h-28"
                            />
                            <div className="flex items-center justify-between p-3 border-t border-white/5">
                               <div className="flex gap-2">
                                  <button type="button" className="w-8 h-8 rounded-lg hover:bg-white/5 flex items-center justify-center text-text-muted hover:text-accent transition-all">
                                     <span className="material-symbols-outlined text-lg">attach_file</span>
                                  </button>
                                  <button type="button" className="w-8 h-8 rounded-lg hover:bg-white/5 flex items-center justify-center text-text-muted hover:text-accent transition-all">
                                     <span className="material-symbols-outlined text-lg">alternate_email</span>
                                  </button>
                               </div>
                               <button 
                                  type="submit"
                                  disabled={!newNoteContent.trim()}
                                  className="px-6 py-2 bg-accent text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:brightness-110 active:scale-95 disabled:opacity-50 transition-all"
                               >
                                  Transmit
                               </button>
                            </div>
                         </div>
                      </form>

                      {/* Activity List */}
                      <div className="space-y-6 relative sm:pl-4">
                         <div className="absolute left-0 top-0 bottom-0 w-px bg-white/5 sm:left-4" />
                         
                         {client.notes && client.notes.length > 0 ? (
                           [...client.notes].sort((a,b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).map(note => (
                              <div key={note.id} className="relative group animate-in fade-in slide-in-from-left-4 duration-500">
                                 <div className="absolute left-[-20px] top-1 w-4 h-4 rounded-full bg-accent border-4 border-surface-container opacity-40 group-hover:opacity-100 transition-opacity sm:left-[-20px]" />
                                 <div className="bg-app/40 rounded-3xl border border-white/5 p-6 hover:bg-app/60 transition-all relative">
                                    <div className="flex items-center justify-between mb-3 text-text-muted">
                                       <div className="flex items-center gap-2">
                                          <div className="w-6 h-6 rounded-lg bg-surface-container-high border border-white/5 flex items-center justify-center">
                                             <span className="material-symbols-outlined text-[14px]">edit_note</span>
                                          </div>
                                          <span className="text-[10px] font-black uppercase tracking-widest tabular-nums">{new Date(note.created_at).toLocaleString()}</span>
                                       </div>
                                       <button onClick={() => setDeleteNoteId(note.id)} className="text-text-muted hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all">
                                          <span className="material-symbols-outlined text-sm">delete_outline</span>
                                       </button>
                                    </div>
                                    <p className="text-sm text-text-secondary font-bold leading-relaxed italic">{note.content}</p>
                                 </div>
                              </div>
                           ))
                         ) : (
                           <div className="text-center py-20 text-text-muted space-y-4">
                              <span className="material-symbols-outlined text-4xl block opacity-20">cloud_done</span>
                              <p className="text-[10px] font-black uppercase tracking-[0.2em]">All Systems Clear. Input intelligence to begin track.</p>
                           </div>
                         )}
                      </div>
                   </section>

                   {/* Digital Surface Analysis (Linked Projects) */}
                   <section className="space-y-8">
                      <div className="bg-surface-container rounded-[32px] border border-white/5 p-8 shadow-2xl">
                         <div className="flex items-center justify-between mb-8">
                            <div>
                               <h2 className="text-lg font-headline font-black text-white uppercase tracking-widest">Digital Surface</h2>
                               <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Active Strategic Nodes</p>
                            </div>
                            <button 
                               onClick={() => setIsLinkingProject(!isLinkingProject)}
                               className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all ${isLinkingProject ? 'bg-accent/20 border-accent text-accent' : 'bg-surface-container-high border-white/5 text-text-muted hover:text-white'}`}
                            >
                               <span className="material-symbols-outlined text-lg">{isLinkingProject ? 'close' : 'add'}</span>
                            </button>
                         </div>

                         <AnimatePresence>
                            {isLinkingProject && (
                               <motion.div 
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  exit={{ opacity: 0, height: 0 }}
                                  className="overflow-hidden mb-8"
                               >
                                  <div className="bg-app/50 border border-white/10 rounded-2xl p-4">
                                     <h3 className="text-[10px] font-black text-text-secondary uppercase tracking-widest mb-4">Link Existing Node</h3>
                                     <div className="space-y-2 max-h-60 overflow-y-auto">
                                        {availableProjectsToLink.map(p => (
                                          <button 
                                             key={p.id}
                                             onClick={() => handleLinkProject(p.id)}
                                             className="w-full p-3 flex items-center justify-between bg-surface-container border border-white/5 rounded-xl hover:border-accent transition-all group"
                                          >
                                             <span className="text-xs font-bold text-white italic group-hover:text-accent transition-colors">{p.project_name}</span>
                                             <span className="material-symbols-outlined text-xs text-text-muted">link</span>
                                          </button>
                                        ))}
                                        {availableProjectsToLink.length === 0 && (
                                          <p className="text-[10px] text-text-muted italic text-center py-4">No unlinked nodes detected in global scope.</p>
                                        )}
                                     </div>
                                  </div>
                               </motion.div>
                            )}
                         </AnimatePresence>

                         <div className="space-y-4">
                            {linkedProjects.map((project) => (
                              <ProjectCard 
                                 key={project.id} 
                                 project={project} 
                                 onOpen={onOpenProject} 
                                 onUnlink={() => setUnlinkProjectId(project.id)} 
                              />
                            ))}
                            {linkedProjects.length === 0 && (
                               <div className="text-center py-16 border border-white/5 border-dashed rounded-[24px]">
                                  <span className="material-symbols-outlined text-3xl text-text-muted opacity-20 block mb-3">grid_view</span>
                                  <p className="text-[10px] font-black text-text-muted uppercase tracking-widest">No Active Nodes</p>
                               </div>
                            )}
                         </div>
                      </div>

                      {/* Predictive Insights */}
                      <div className="relative overflow-hidden bg-gradient-to-br from-accent/20 to-purple-500/20 rounded-[32px] p-8 border border-accent/30 shadow-2xl shadow-accent/10">
                         <div className="absolute top-0 right-0 p-8 grayscale opacity-20">
                            <span className="material-symbols-outlined text-6xl">psychology</span>
                         </div>
                         <h4 className="text-[10px] font-black text-accent uppercase tracking-[0.3em] mb-4">AI Relationship Vector</h4>
                         <p className="text-sm font-bold text-white/90 leading-relaxed italic max-w-sm mb-6">
                            Client is displaying high retention signals. Proposed Upsell: Digital Surface expansion for 3 subsidiary domains.
                         </p>
                         <button className="px-6 py-2.5 bg-white text-black text-[10px] font-black uppercase tracking-widest rounded-xl hover:brightness-110 active:scale-95 transition-all">
                            Generate Strategic Deck
                         </button>
                      </div>
                   </section>
                </motion.div>
              )}

              {activeTab === 'portfolio' && (
                 <motion.div 
                    key="portfolio"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="bg-surface-container rounded-[40px] border border-white/5 p-10 min-h-[600px] flex flex-col items-center justify-center text-center space-y-6"
                 >
                    <div className="w-24 h-24 rounded-[40px] bg-accent/10 border border-accent/20 flex items-center justify-center shadow-2xl shadow-accent/10 animate-pulse">
                       <span className="material-symbols-outlined text-accent text-5xl">dashboard</span>
                    </div>
                    <div className="space-y-2">
                       <h2 className="text-2xl font-headline font-black text-white uppercase tracking-widest">Portfolio Hub</h2>
                       <p className="text-sm text-text-muted font-bold max-w-md mx-auto leading-relaxed">
                          Enterprise-level overview of all multi-domain environments and brand clusters associated with this entity.
                       </p>
                    </div>
                    <button className="px-10 py-4 bg-accent text-white font-black uppercase tracking-widest text-xs rounded-2xl shadow-xl shadow-accent/20 hover:scale-105 active:scale-95 transition-all">
                       Initialize Portfolio Expansion
                    </button>
                 </motion.div>
              )}
           </AnimatePresence>
        </section>
      </main>

      {/* --- Modals --- */}
      <ConfirmModal
        isOpen={!!deleteNoteId}
        title="Delete Intelligence Record"
        message="Are you sure you want to permanently erase this relationship data? This action cannot be reversed."
        confirmLabel="Erase Data"
        onConfirm={() => deleteNoteId && handleDeleteNote(deleteNoteId)}
        onCancel={() => setDeleteNoteId(null)}
      />

      <ConfirmModal
        isOpen={!!unlinkProjectId}
        title="Unlink Deployment Node"
        message="Are you sure you want to sever the link between this client and the project? The project data will remain in global scope."
        confirmLabel="Sever Link"
        onConfirm={() => unlinkProjectId && handleUnlinkProject(unlinkProjectId)}
        onCancel={() => setUnlinkProjectId(null)}
        variant="warning"
      />

    </div>
  );
}

// --- SUB-COMPONENTS ---

function HUDMetric({ label, value, trend, icon, accent = 'accent', pulse = false }: any) {
   const colors: any = {
      accent: 'text-accent border-accent/20 shadow-accent/10 bg-accent/5',
      cyan: 'text-cyan-400 border-cyan-400/20 shadow-cyan-400/10 bg-cyan-400/5'
   };
   
   return (
      <div className="px-5 py-3 h-14 bg-surface-container rounded-2xl border border-white/5 flex flex-col justify-center gap-1 min-w-[140px] relative overflow-hidden group">
         <div className="flex items-center justify-between">
            <span className="text-[9px] font-black text-text-muted uppercase tracking-widest leading-none">{label}</span>
            <span className={`material-symbols-outlined text-[14px] ${colors[accent].split(' ')[0]}`}>{icon}</span>
         </div>
         <div className="flex items-end justify-between gap-3">
            <span className="text-xl font-black text-white tabular-nums tracking-tight leading-none">{value}</span>
            <span className="text-[10px] font-bold text-text-muted italic leading-none whitespace-nowrap">{trend}</span>
         </div>
         {pulse && <div className={`absolute bottom-0 left-0 h-[2px] w-full ${colors[accent].split(' ')[0].replace('text-', 'bg-')} animate-pulse opacity-50`} />}
      </div>
   );
}

function InfoItem({ label, value, icon, isLink = false, href = '#' }: any) {
   const Content = () => (
      <>
         <div className="w-8 h-8 rounded-lg bg-black/20 border border-white/5 flex items-center justify-center flex-shrink-0 group-hover:bg-accent/10 transition-colors">
            <span className="material-symbols-outlined text-text-muted text-lg group-hover:text-accent transition-colors">{icon}</span>
         </div>
         <div className="flex-1 min-w-0">
            <div className="text-[9px] font-black text-text-muted uppercase tracking-[0.15em] mb-0.5">{label}</div>
            <div className="text-xs font-bold text-white truncate italic">{value}</div>
         </div>
      </>
   );

   if (isLink) {
      return (
         <a href={href} target="_blank" rel="noreferrer" className="flex items-center gap-4 group cursor-pointer">
            <Content />
            <span className="material-symbols-outlined text-[14px] text-text-muted group-hover:text-accent translate-x-[-4px] group-hover:translate-x-0 transition-all opacity-0 group-hover:opacity-100">north_east</span>
         </a>
      );
   }

   return (
      <div className="flex items-center gap-4 group">
         <Content />
      </div>
   );
}

function ProjectCard({ project, onOpen, onUnlink }: { project: Project; onOpen: any; onUnlink: any }) {
   const healthColor = project.health_score && project.health_score > 80 ? 'bg-green-500' : 'bg-amber-500';
   
   return (
      <div className="bg-surface-container-high rounded-[24px] border border-white/10 p-5 group/card hover:bg-surface-container-high/80 transition-all">
         <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-3">
               <div className="w-2 h-10 rounded-full bg-accent" />
               <div>
                  <h4 className="text-sm font-black text-white uppercase tracking-tight">{project.project_name}</h4>
                  <div className="flex items-center gap-2">
                     <span className="text-[10px] text-text-muted font-bold italic">{project.website_url ? new URL(project.website_url).hostname : ''}</span>
                     <span className="w-1 h-1 rounded-full bg-white/10" />
                     <span className="text-[10px] font-black text-accent uppercase tracking-widest">{project.status.replace('_', ' ')}</span>
                  </div>
               </div>
            </div>
            <div className="flex gap-2">
               <button 
                  onClick={onUnlink}
                  className="w-8 h-8 rounded-lg bg-black/20 border border-white/5 flex items-center justify-center text-text-muted hover:text-red-400 hover:bg-red-500/10 transition-all opacity-0 group-hover/card:opacity-100"
               >
                  <span className="material-symbols-outlined text-lg">link_off</span>
               </button>
            </div>
         </div>
         
         <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-app/40 rounded-2xl p-3 border border-white/5">
                <span className="text-[9px] font-black text-text-muted uppercase tracking-widest block mb-1">Health Score</span>
                <div className="flex items-center gap-2">
                   <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div className={`h-full ${healthColor} shadow-[0_0_8px_rgba(255,255,255,0.1)]`} style={{ width: `${project.health_score || 0}%` }} />
                   </div>
                   <span className="text-[11px] font-black text-white tabular-nums">{project.health_score || 0}%</span>
                </div>
            </div>
            <div className="bg-app/40 rounded-2xl p-3 border border-white/5">
                <span className="text-[9px] font-black text-text-muted uppercase tracking-widest block mb-1">Status</span>
                <div className="flex items-center gap-1.5">
                   <span className="material-symbols-outlined text-[14px] text-green-400">check_circle</span>
                   <span className="text-[11px] font-black text-white uppercase tracking-tight">{project.domain_status || 'Optimized'}</span>
                </div>
            </div>
         </div>
         
         <button 
            onClick={() => onOpen(project.id)}
            className="w-full py-3 bg-accent text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:brightness-110 active:scale-95 transition-all shadow-lg shadow-accent/10"
         >
            Access Core Workspace
         </button>
      </div>
   );
}
