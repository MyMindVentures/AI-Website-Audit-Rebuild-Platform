import React, { useState } from 'react';

interface ProspectingToolProps {
  onBack: () => void;
  onStartAnalysis: (url: string) => void;
}

interface ProspectResult {
  id: string;
  domain: string;
  company: string;
  issues: string[];
  score: number;
  founded?: string;
  industry: string;
  status: 'pending' | 'analyzing' | 'done';
}

const MOCK_RESULTS: ProspectResult[] = [
  { id: '1', domain: 'acmeplumbing.com', company: 'Acme Plumbing Co.', issues: ['No mobile optimization', 'Flash-era layout', 'No SSL'], score: 14, industry: 'Trades', founded: '2004' },
  { id: '2', domain: 'lawsonaccounting.net', company: 'Lawson & Associates CPA', issues: ['Static HTML only', 'No CTA visible', 'Slow load (8s)'], score: 21, industry: 'Finance', founded: '1998' },
  { id: '3', domain: 'sunsetdental.biz', company: 'Sunset Family Dental', issues: ['No reviews section', 'Desktop-only layout', 'Outdated fonts'], score: 30, industry: 'Healthcare', founded: '2009' },
  { id: '4', domain: 'mapleleafroofing.ca', company: 'Maple Leaf Roofing', issues: ['No contact form', 'No Google Maps embed', 'Broken images'], score: 18, industry: 'Trades', founded: '2001' },
  { id: '5', domain: 'brightstarrealty.org', company: 'Brightstar Realty Group', issues: ['Dated listings UI', 'No IDX integration', 'Poor typography'], score: 37, industry: 'Real Estate', founded: '2006' },
];

const INDUSTRIES = ['All Industries', 'Trades', 'Finance', 'Healthcare', 'Real Estate', 'Legal', 'Retail', 'Hospitality'];
const SCORE_LABELS: Record<string, string> = {
  critical: 'Critical (< 25)',
  poor: 'Poor (25–49)',
  fair: 'Fair (50–69)',
};

function ScoreBadge({ score }: { score: number }) {
  if (score < 25) return <span className="text-[10px] font-black uppercase tracking-widest text-red-400 bg-red-500/10 px-2 py-0.5 rounded border border-red-500/20">Score: {score}</span>;
  if (score < 50) return <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">Score: {score}</span>;
  return <span className="text-[10px] font-black uppercase tracking-widest text-green-400 bg-green-500/10 px-2 py-0.5 rounded border border-green-500/20">Score: {score}</span>;
}

export default function ProspectingTool({ onBack, onStartAnalysis }: ProspectingToolProps) {
  const [industry, setIndustry] = useState('All Industries');
  const [location, setLocation] = useState('');
  const [keyword, setKeyword] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [results, setResults] = useState<ProspectResult[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleScan = () => {
    setIsScanning(true);
    setResults([]);
    // Simulate network delay then populate mock results
    setTimeout(() => {
      const filtered = industry === 'All Industries'
        ? MOCK_RESULTS
        : MOCK_RESULTS.filter(r => r.industry === industry);
      setResults(filtered);
      setIsScanning(false);
    }, 2200);
  };

  const selected = results.find(r => r.id === selectedId);

  return (
    <div className="bg-app text-text-primary min-h-screen font-body selection:bg-accent/30 selection:text-white flex flex-col">
      {/* TopAppBar */}
      <header className="fixed top-0 w-full z-50 bg-app/70 backdrop-blur-xl border-b border-white/5 shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
        <div className="flex justify-between items-center px-6 py-4 w-full">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => (window as any).setCurrentView?.('leads_archive')}
                className="px-4 py-2 bg-surface-2 border border-white/5 rounded-xl text-[10px] font-black uppercase tracking-widest text-text-muted hover:text-accent transition-all flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[16px]">archive</span>
                Lead Vault
              </button>
              <button onClick={onBack} className="w-10 h-10 rounded-full hover:bg-white/5 flex items-center justify-center transition-all text-text-muted">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div>
              <h1 className="font-headline tracking-tight font-bold text-xl text-white leading-none">Prospect Finder</h1>
              <p className="text-[10px] uppercase tracking-widest text-accent font-semibold mt-0.5">Outdated Website Scanner</p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse shadow-[0_0_8px_rgba(74,222,128,0.6)]"></div>
            <span className="text-xs font-bold text-text-muted uppercase tracking-widest">Engine Ready</span>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col lg:flex-row pt-[72px] overflow-hidden h-screen">

        {/* Left: Scan Panel */}
        <aside className="w-full lg:w-80 bg-surface border-r border-white/5 flex flex-col p-6 gap-6 overflow-y-auto">
          {/* Hero Banner */}
          <div className="relative rounded-2xl overflow-hidden h-36 group border border-white/5">
            <img
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuBUwhi9ob8X-0CbKhJS8dw9PPvEnQ3V6889nfEPdVQViVezLZnaAfVHKKR-fu--LlytMh5cB16eYN0zZGjsKmN2bk9v48ak2ukNJUSaQ664K9SE82UNctR988m-NhzW0SELfVwmAjV76H750jqMXLxXPXPfUPhjYlG8ee4IEXpMXpSRZWjMjXGtJ4FUqwGFcNj97P6jwTdtLxXCOpLi6sfuoQxrL64zYlAIcuvLPCS6wYyuWHiUrxEzCS5mVQKFBUSnx0sfDvTykTg"
              alt="Prospecting"
              className="w-full h-full object-cover opacity-40 group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#14171d] to-transparent" />
            <div className="absolute bottom-4 left-4">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-accent">AI-Powered</p>
              <h2 className="font-headline text-xl font-black text-white">Lead Discovery</h2>
            </div>
          </div>

          {/* Scan Parameters */}
          <div className="space-y-4">
            <p className="text-[10px] font-black uppercase tracking-widest text-text-muted">Scan Parameters</p>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted flex items-center gap-2">
                <span className="material-symbols-outlined text-accent" style={{ fontSize: '14px' }}>category</span>
                Industry
              </label>
              <div className="relative">
                <select
                  value={industry}
                  onChange={e => setIndustry(e.target.value)}
                  className="w-full appearance-none bg-surface-2 border border-white/5 text-white px-4 py-3 rounded-xl text-sm focus:ring-2 focus:ring-accent/30 outline-none"
                >
                  {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
                </select>
                <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-text-muted text-sm">expand_more</span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted flex items-center gap-2">
                <span className="material-symbols-outlined text-accent" style={{ fontSize: '14px' }}>location_on</span>
                Location (Optional)
              </label>
              <input
                type="text"
                value={location}
                onChange={e => setLocation(e.target.value)}
                placeholder="e.g. Chicago, IL"
                className="w-full bg-surface-2 border border-white/5 text-white px-4 py-3 rounded-xl text-sm placeholder:text-text-muted/40 focus:ring-2 focus:ring-accent/30 outline-none"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted flex items-center gap-2">
                <span className="material-symbols-outlined text-accent" style={{ fontSize: '14px' }}>search</span>
                Keyword (Optional)
              </label>
              <input
                type="text"
                value={keyword}
                onChange={e => setKeyword(e.target.value)}
                placeholder="e.g. plumber, dentist"
                className="w-full bg-surface-2 border border-white/5 text-white px-4 py-3 rounded-xl text-sm placeholder:text-text-muted/40 focus:ring-2 focus:ring-accent/30 outline-none"
              />
            </div>

            <button
              onClick={handleScan}
              disabled={isScanning}
              className="w-full bg-gradient-to-br from-accent to-accent/60 text-white font-headline font-extrabold text-sm py-4 rounded-xl shadow-lg hover:shadow-accent/20 active:scale-[0.98] transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {isScanning ? (
                <>
                  <span className="material-symbols-outlined animate-spin text-sm">sync</span>
                  Scanning Web...
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-sm">radar</span>
                  Start Prospect Scan
                </>
              )}
            </button>
          </div>

          {/* Score Legend */}
          <div className="space-y-2 pt-2 border-t border-white/5">
            <p className="text-[10px] font-black uppercase tracking-widest text-text-muted mb-3">Score Legend</p>
            {Object.entries(SCORE_LABELS).map(([key, label]) => (
              <div key={key} className="flex items-center gap-2 text-xs text-text-tertiary">
                <div className={`w-2 h-2 rounded-full ${key === 'critical' ? 'bg-red-400' : key === 'poor' ? 'bg-amber-400' : 'bg-green-400'}`} />
                {label}
              </div>
            ))}
          </div>
        </aside>

        {/* Middle: Results List */}
        <div className="flex-1 flex flex-col bg-app overflow-hidden">
          {/* Results header */}
          <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between bg-surface/50">
            <div>
              <h3 className="font-headline font-black text-white text-sm">Scan Results</h3>
              <p className="text-[10px] text-text-muted">
                {isScanning ? 'Scanning...' : results.length > 0 ? `${results.length} outdated sites found` : 'Run a scan to discover leads'}
              </p>
            </div>
            {results.length > 0 && (
              <span className="text-[10px] font-bold uppercase tracking-widest text-accent bg-accent/10 px-3 py-1 rounded-full border border-accent/20">
                {results.length} Leads
              </span>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {isScanning && (
              <div className="flex flex-col items-center justify-center h-48 gap-4">
                <div className="relative w-16 h-16">
                  <div className="absolute inset-0 rounded-full border-2 border-accent/20 animate-ping" />
                  <div className="absolute inset-2 rounded-full border-2 border-accent/40 animate-ping" style={{ animationDelay: '0.2s' }} />
                  <div className="absolute inset-4 rounded-full border-2 border-accent animate-ping" style={{ animationDelay: '0.4s' }} />
                  <span className="absolute inset-0 flex items-center justify-center material-symbols-outlined text-accent text-2xl">radar</span>
                </div>
                <p className="text-sm text-text-tertiary animate-pulse">Scraping the web for outdated sites...</p>
              </div>
            )}

            {!isScanning && results.length === 0 && (
              <div className="flex flex-col items-center justify-center h-64 gap-4 text-center">
                <span className="material-symbols-outlined text-5xl text-text-muted/30">language</span>
                <div className="space-y-1">
                  <p className="text-sm font-bold text-text-tertiary">No results yet</p>
                  <p className="text-xs text-text-muted">Configure your scan parameters and click Start Prospect Scan.</p>
                </div>
              </div>
            )}

            {results.map(result => (
              <button
                key={result.id}
                onClick={() => setSelectedId(result.id === selectedId ? null : result.id)}
                className={`w-full text-left p-5 rounded-2xl border transition-all duration-200 ${
                  selectedId === result.id
                    ? 'bg-accent/5 border-accent/30 shadow-[0_0_20px_rgba(99,102,241,0.1)]'
                    : 'bg-surface border-white/5 hover:border-white/10'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-bold text-white text-sm truncate">{result.company}</h4>
                      <ScoreBadge score={result.score} />
                    </div>
                    <p className="text-[11px] text-text-muted mb-2">{result.domain} · {result.industry}{result.founded ? ` · Est. ${result.founded}` : ''}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {result.issues.map(issue => (
                        <span key={issue} className="text-[9px] font-bold uppercase tracking-wider bg-red-500/10 text-red-400 px-2 py-0.5 rounded border border-red-500/10">
                          {issue}
                        </span>
                      ))}
                    </div>
                  </div>
                  <span className={`material-symbols-outlined text-sm mt-1 transition-transform ${selectedId === result.id ? 'text-accent rotate-180' : 'text-text-muted'}`}>expand_more</span>
                </div>

                {selectedId === result.id && (
                  <div className="mt-4 pt-4 border-t border-white/5 flex items-center gap-3">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onStartAnalysis(`https://${result.domain}`);
                      }}
                      className="flex-1 bg-accent text-white text-xs font-black uppercase tracking-widest py-2.5 rounded-xl hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2"
                    >
                      <span className="material-symbols-outlined text-sm">bolt</span>
                      Run AI Audit
                    </button>
                    <button
                      onClick={(e) => e.stopPropagation()}
                      className="px-4 py-2.5 bg-surface-2 text-text-tertiary text-xs font-bold rounded-xl hover:bg-white/10 transition-all border border-white/5 flex items-center gap-2"
                    >
                      <span className="material-symbols-outlined text-sm">person_add</span>
                      Add as Client
                    </button>
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

      </main>
    </div>
  );
}
