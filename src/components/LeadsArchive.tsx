import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

interface Lead {
  id: string;
  company_name: string;
  website_url: string;
  niche: string;
  location: string;
  status: string;
  created_at: string;
}

interface LeadsArchiveProps {
  onBack: () => void;
  onAnalyze: (url: string) => void;
}

export default function LeadsArchive({ onBack, onAnalyze }: LeadsArchiveProps) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchLeads();
  }, []);

  async function fetchLeads() {
    setLoading(true);
    // In a real app, we'd fetch from Supabase
    // const { data, error } = await supabase.from('clients').select('*').eq('status', 'lead');
    
    // Mock data for now to ensure UI works
    const mockLeads: Lead[] = [
      { id: '1', company_name: 'Acme Plumbing Co.', website_url: 'acmeplumbing.com', niche: 'Trades', location: 'Chicago, IL', status: 'new', created_at: new Date().toISOString() },
      { id: '2', company_name: 'Lawson & Associates', website_url: 'lawsonaccounting.net', niche: 'Finance', location: 'New York, NY', status: 'contacted', created_at: new Date().toISOString() },
      { id: '3', company_name: 'Sunset Dental', website_url: 'sunsetdental.biz', niche: 'Healthcare', location: 'Miami, FL', status: 'new', created_at: new Date().toISOString() },
    ];
    
    setTimeout(() => {
      setLeads(mockLeads);
      setLoading(false);
    }, 800);
  }

  const filteredLeads = filter === 'all' ? leads : leads.filter(l => l.status === filter);

  return (
    <div className="bg-app text-text-primary min-h-screen font-body flex flex-col">
      {/* Header */}
      <header className="fixed top-0 w-full z-50 bg-app/70 backdrop-blur-xl border-b border-white/5 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="w-10 h-10 rounded-full hover:bg-white/5 flex items-center justify-center transition-colors text-text-muted">
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <div>
            <h1 className="font-headline font-black text-xl text-white tracking-tight">Leads Archive</h1>
            <p className="text-[10px] uppercase tracking-[0.2em] text-accent font-bold mt-0.5">Neural Vault · Prospects</p>
          </div>
        </div>
        <div className="flex bg-surface-2 p-1 rounded-xl border border-white/5">
          {['all', 'new', 'contacted'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                filter === f ? 'bg-accent text-white shadow-lg shadow-accent/20' : 'text-text-muted hover:text-text-secondary'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </header>

      <main className="flex-1 pt-[88px] p-6 max-w-6xl mx-auto w-full">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
            <div className="w-12 h-12 border-2 border-accent/20 border-t-accent rounded-full animate-spin" />
            <p className="text-xs text-text-muted uppercase tracking-widest animate-pulse font-bold">Accessing Secure Vault...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredLeads.map((lead) => (
              <div 
                key={lead.id}
                className="group relative bg-surface border border-white/5 rounded-2xl p-6 hover:bg-surface-2 transition-all duration-500 hover:scale-[1.02] hover:shadow-[0_20px_40px_rgba(0,0,0,0.3)] overflow-hidden"
              >
                {/* Status Dot */}
                <div className="absolute top-4 right-4 flex items-center gap-2 bg-black/20 backdrop-blur-md px-2 py-1 rounded-full border border-white/5">
                  <div className={`w-1.5 h-1.5 rounded-full ${lead.status === 'new' ? 'bg-green-400 animate-pulse' : 'bg-blue-400'}`} />
                  <span className="text-[9px] font-black uppercase tracking-widest text-text-muted">{lead.status}</span>
                </div>

                <div className="mb-6">
                  <h3 className="font-headline font-black text-white text-lg group-hover:text-accent transition-colors leading-tight mb-1">{lead.company_name}</h3>
                  <p className="text-xs text-text-muted flex items-center gap-1.5 italic font-medium">
                    <span className="material-symbols-outlined text-[14px]">public</span>
                    {lead.website_url}
                  </p>
                </div>

                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-accent">
                      <span className="material-symbols-outlined text-[18px]">category</span>
                    </div>
                    <div>
                      <p className="text-[9px] uppercase tracking-widest text-text-muted font-bold">Niche</p>
                      <p className="text-xs text-text-secondary font-bold">{lead.niche}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-accent">
                      <span className="material-symbols-outlined text-[18px]">location_on</span>
                    </div>
                    <div>
                      <p className="text-[9px] uppercase tracking-widest text-text-muted font-bold">Location</p>
                      <p className="text-xs text-text-secondary font-bold">{lead.location}</p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button 
                  onClick={() => onAnalyze(lead.website_url)}
                  className="flex-1 bg-gradient-to-br from-accent to-accent/60 text-white text-[10px] font-black uppercase tracking-widest py-3 rounded-xl shadow-lg hover:shadow-accent/30 transition-all active:scale-95 flex items-center justify-center gap-2">
                    <span className="material-symbols-outlined text-[14px]">bolt</span>
                    Analyze Site
                  </button>
                  <button className="w-12 bg-white/5 hover:bg-white/10 text-white rounded-xl flex items-center justify-center transition-all border border-white/5">
                    <span className="material-symbols-outlined text-[18px]">more_vert</span>
                  </button>
                </div>
                
                {/* Decorative Accent */}
                <div className="absolute -bottom-12 -right-12 w-24 h-24 bg-accent/5 rounded-full blur-3xl group-hover:bg-accent/20 transition-all duration-700" />
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
