import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Client } from '../types';
import { clientStore } from '../lib/storage';
import { useClients } from '../hooks/useDatabase';
import NewClientModal from './NewClientModal';
import ConfirmModal from './ui/ConfirmModal';

interface ClientsDashboardProps {
  onOpenClient: (id: string) => void;
}

export default function ClientsDashboard({ onOpenClient }: ClientsDashboardProps) {
  const { clients, loading } = useClients();
  const [searchQuery, setSearchQuery] = useState('');
  const [isNewClientModalOpen, setIsNewClientModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    await clientStore.deleteClient(id);
    setDeleteId(null);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(value);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 bg-surface-container rounded-[40px] border border-white/5 mx-6">
        <div className="w-12 h-12 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center animate-pulse mb-4">
           <span className="material-symbols-outlined text-accent text-3xl">corporate_fare</span>
        </div>
        <p className="text-[10px] font-black text-text-muted uppercase tracking-widest">Accessing Partner Vault...</p>
      </div>
    );
  }

  const filteredClients = clients.filter(c => 
    c.client_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.company_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const stats = {
    total: clients.length,
    activeLeads: clients.filter(c => c.status === 'lead' || c.status === 'contacted').length,
    totalValue: clients.reduce((sum, c) => sum + (c.deal_value || 0), 0)
  };

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* ─── DASHBOARD HEADER ─────────────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-white/5 pb-10">
        <div className="space-y-4">
           <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-accent shadow-[0_0_8px_rgba(124,156,255,0.6)]" />
              <p className="text-[10px] font-black text-accent uppercase tracking-widest">Enterprise Hub</p>
           </div>
           <h1 className="text-4xl md:text-5xl font-headline font-black text-white uppercase tracking-tighter leading-none">
              Partner <span className="text-accent underline decoration-accent/20 decoration-8 underline-offset-8">Vault</span>
           </h1>
           <p className="text-text-muted text-xs font-bold max-w-xl leading-relaxed">
              Managing {clients.length} strategic enterprise relationships. Each record is an intelligence anchor for multi-domain growth.
           </p>
        </div>
        
        <div className="flex items-center gap-4">
           <div className="relative group">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-text-muted text-sm transition-colors group-focus-within:text-accent">search</span>
              <input 
                 type="text"
                 placeholder="Search partners..."
                 value={searchQuery}
                 onChange={(e) => setSearchQuery(e.target.value)}
                 className="h-14 bg-surface-container border border-white/5 rounded-2xl pl-12 pr-6 text-xs font-bold text-white focus:outline-none focus:border-accent/40 w-48 md:w-64 transition-all"
              />
           </div>
           <button 
              onClick={() => setIsNewClientModalOpen(true)}
              className="h-14 px-8 bg-accent text-white font-black uppercase tracking-widest text-[11px] rounded-2xl shadow-xl shadow-accent/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
           >
              Initialize Partner
              <span className="material-symbols-outlined text-[18px]">person_add</span>
           </button>
        </div>
      </div>

      {/* ─── QUICK METRICS ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <MetricBox label="Global Pipeline" value={formatCurrency(stats.totalValue)} icon="payments" subtext="Total Projected LTV" />
         <MetricBox label="Strategic Leads" value={stats.activeLeads} icon="radar" subtext="High-value opportunities" />
         <MetricBox label="Closed Wins" value={clients.filter(c => c.status === 'won').length} icon="workspace_premium" subtext="Validation complete" />
      </div>

      {/* ─── CLIENTS LIST ───────────────────────────────────────────────────────── */}
      <div className="space-y-4">
         <div className="flex items-center justify-between mb-2">
            <h3 className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em] font-headline">Enterprise Portfolio</h3>
            <div className="h-px flex-1 bg-white/5 mx-6" />
         </div>
         
         <div className="grid grid-cols-1 gap-4">
            <AnimatePresence mode="popLayout">
               {filteredClients.map((client, idx) => (
                  <PartnerRow 
                     key={client.id} 
                     client={client} 
                     index={idx}
                     onOpen={onOpenClient} 
                     onDelete={() => setDeleteId(client.id)}
                  />
               ))}
            </AnimatePresence>
            
            {filteredClients.length === 0 && searchQuery && (
               <div className="py-24 text-center border-2 border-dashed border-white/5 rounded-[40px]">
                  <span className="material-symbols-outlined text-text-muted text-5xl mb-4">person_off</span>
                  <p className="text-text-muted font-black text-[10px] uppercase tracking-widest">No matching partners found</p>
               </div>
            )}
         </div>
      </div>

      {isNewClientModalOpen && (
        <NewClientModal
          onClose={() => setIsNewClientModalOpen(false)}
          onSuccess={() => setIsNewClientModalOpen(false)}
        />
      )}

      <ConfirmModal
        isOpen={!!deleteId}
        title="Sever Relationship"
        message="Are you sure you want to sever this relationship? Intelligence records will be decommissioned and archived data lost."
        confirmLabel="Confirm Sever"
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

function PartnerRow({ client, onOpen, onDelete, index }: { client: Client; onOpen: any; onDelete: any; index: number; key?: React.Key }) {
   const confidenceColor = (client.confidence_score || 0) > 80 ? 'text-green-400' : 'text-amber-400';
   
   return (
      <motion.div 
         initial={{ opacity: 0, x: -20 }}
         animate={{ opacity: 1, x: 0 }}
         transition={{ delay: index * 0.03 }}
         onClick={() => onOpen(client.id)}
         className="group bg-surface-container hover:bg-surface-container-high transition-all duration-300 rounded-[32px] border border-white/5 p-6 flex flex-col md:flex-row md:items-center gap-8 cursor-pointer relative overflow-hidden"
      >
         <div className="absolute top-0 right-0 w-40 h-full bg-accent/5 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
         
         <div className="flex items-center gap-6 md:w-1/4">
            <div className="w-16 h-16 rounded-2xl bg-app border border-white/5 flex items-center justify-center shadow-lg group-hover:border-accent/40 transition-colors">
               <span className="text-2xl font-black text-white">{client.company_name.charAt(0)}</span>
            </div>
            <div>
               <h4 className="text-lg font-headline font-black text-white uppercase tracking-tight group-hover:text-accent transition-colors truncate">{client.company_name}</h4>
               <p className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em]">{client.niche || 'Strategic Partner'}</p>
            </div>
         </div>

         <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 flex-1">
            <DataPoint label="Confidence" value={`${client.confidence_score || 0}%`} valueClass={confidenceColor} icon="shield" />
            <DataPoint label="Revenue Tier" value={client.revenue_tier || 'N/A'} icon="signal_cellular_alt" />
            <DataPoint label="Portfolio Nodes" value={client.linked_project_ids.length} icon="hub" />
            <DataPoint label="Projected LTV" value={new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(client.deal_value || 0)} icon="payments" />
         </div>

         <div className="flex items-center gap-3">
            <button 
               onClick={(e) => { e.stopPropagation(); onDelete(); }}
               className="w-10 h-10 rounded-xl bg-red-500/5 hover:bg-red-500/10 text-red-500 opacity-0 group-hover:opacity-100 transition-all border border-transparent hover:border-red-500/20 flex items-center justify-center"
            >
               <span className="material-symbols-outlined text-sm">link_off</span>
            </button>
            <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center text-text-muted group-hover:text-accent group-hover:border-accent group-hover:bg-accent/10 transition-all">
               <span className="material-symbols-outlined text-[20px] group-hover:translate-x-1 transition-transform">arrow_forward</span>
            </div>
         </div>
      </motion.div>
   );
}

function DataPoint({ label, value, valueClass = "text-white", icon }: any) {
   return (
      <div className="space-y-1">
         <div className="flex items-center gap-1.5 opacity-40">
            <span className="material-symbols-outlined text-[12px]">{icon}</span>
            <span className="text-[9px] font-black uppercase tracking-widest font-headline">{label}</span>
         </div>
         <div className={`text-[13px] font-black uppercase tracking-tight ${valueClass}`}>{value}</div>
      </div>
   );
}
