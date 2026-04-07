import React, { useState } from 'react';
import { Globe, Target, Users, Zap, Loader2, ArrowLeft, Building2 } from 'lucide-react';
import { AnalysisDepth, Client } from '../types';
import { useClients } from '../hooks/useFirestore';

interface InputEngineProps {
  onStartAnalysis: (url: string, depth: AnalysisDepth, niche: string, audience: string, clientId?: string) => void;
  onCancel: () => void;
}

export default function InputEngine({ onStartAnalysis, onCancel }: InputEngineProps) {
  const [url, setUrl] = useState('');
  const [niche, setNiche] = useState('');
  const [audience, setAudience] = useState('');
  const [depth, setDepth] = useState<AnalysisDepth>('Quick');
  const [clientId, setClientId] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { clients } = useClients();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;
    
    setIsAnalyzing(true);
    onStartAnalysis(url, depth, niche, audience, clientId || undefined);
  };

  return (
    <div className="min-h-screen bg-app flex flex-col items-center justify-center p-4">
      <div className="max-w-xl w-full mb-4">
        <button 
          onClick={onCancel}
          className="flex items-center gap-2 text-content-tertiary hover:text-content-primary transition-colors text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Projects
        </button>
      </div>
      <div className="max-w-xl w-full bg-surface rounded-2xl shadow-xl overflow-hidden border border-border-subtle">
        <div className="bg-surface-2 p-8 text-content-primary text-center border-b border-border-subtle">
          <div className="mx-auto bg-accent/10 w-16 h-16 rounded-2xl flex items-center justify-center mb-6">
            <Zap className="w-8 h-8 text-accent" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">AI Website Audit & Rebuild</h1>
          <p className="text-content-secondary">Transform any URL into a complete redesign blueprint in seconds.</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div>
            <label htmlFor="url" className="block text-sm font-medium text-content-secondary mb-1">
              Website URL *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Globe className="h-5 w-5 text-content-muted" />
              </div>
              <input
                type="url"
                id="url"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="block w-full pl-10 pr-3 py-3 bg-app border border-border-default text-content-primary rounded-xl focus:ring-2 focus:ring-accent focus:border-accent transition-colors placeholder-content-muted"
                placeholder="https://example.com"
              />
            </div>
          </div>

          <div>
            <label htmlFor="client" className="block text-sm font-medium text-content-secondary mb-1">
              Link to Client (Optional)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Building2 className="h-5 w-5 text-content-muted" />
              </div>
              <select
                id="client"
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                className="block w-full pl-10 pr-3 py-3 bg-app border border-border-default text-content-primary rounded-xl focus:ring-2 focus:ring-accent focus:border-accent transition-colors appearance-none"
              >
                <option value="">No Client Linked</option>
                {clients.map(c => (
                  <option key={c.id} value={c.id}>{c.company_name} ({c.client_name})</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="niche" className="block text-sm font-medium text-content-secondary mb-1">
                Industry / Niche (Optional)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Target className="h-5 w-5 text-content-muted" />
                </div>
                <input
                  type="text"
                  id="niche"
                  value={niche}
                  onChange={(e) => setNiche(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 bg-app border border-border-default text-content-primary rounded-xl focus:ring-2 focus:ring-accent focus:border-accent transition-colors placeholder-content-muted"
                  placeholder="e.g. SaaS, E-commerce"
                />
              </div>
            </div>
            <div>
              <label htmlFor="audience" className="block text-sm font-medium text-content-secondary mb-1">
                Target Audience (Optional)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Users className="h-5 w-5 text-content-muted" />
                </div>
                <input
                  type="text"
                  id="audience"
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 bg-app border border-border-default text-content-primary rounded-xl focus:ring-2 focus:ring-accent focus:border-accent transition-colors placeholder-content-muted"
                  placeholder="e.g. Enterprise B2B"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-content-secondary mb-3">
              Analysis Depth
            </label>
            <div className="grid grid-cols-3 gap-3">
              {(['Quick', 'Deep', 'Enterprise'] as AnalysisDepth[]).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setDepth(option)}
                  className={`py-2 px-4 text-sm font-medium rounded-xl border transition-all ${
                    depth === option
                      ? 'bg-accent/10 border-accent/20 text-accent shadow-sm'
                      : 'bg-surface border-border-default text-content-secondary hover:bg-surface-2'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={!url || isAnalyzing}
            className="w-full flex justify-center items-center py-4 px-4 border border-transparent rounded-xl shadow-sm text-base font-medium text-app bg-accent hover:bg-accent-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent disabled:opacity-70 disabled:cursor-not-allowed transition-all"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="animate-spin -ml-1 mr-2 h-5 w-5" />
                Analyzing Website...
              </>
            ) : (
              'Start Analysis'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
