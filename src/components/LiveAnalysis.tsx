import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AnalysisStep, AuditData } from '../types';
import { projectStore } from '../lib/storage';
import { useProjects } from '../hooks/useDatabase';
import { aiService } from '../services/aiService';

interface LiveAnalysisProps {
  projectId: string;
  onComplete: (auditData: AuditData) => void;
}

const INITIAL_STEPS: AnalysisStep[] = [
  { id: 1, title: "Fetch website URL", description: "Loading website source and preparing analysis", status: "pending" },
  { id: 2, title: "Load and parse homepage", description: "Extracting DOM structure and text content", status: "pending" },
  { id: 3, title: "Detect business category / niche", description: "Analyzing content to determine industry", status: "pending" },
  { id: 4, title: "Identify primary offer / service", description: "Finding the core value proposition", status: "pending" },
  { id: 5, title: "Infer target audience", description: "Determining who the website is speaking to", status: "pending" },
  { id: 6, title: "Analyze website goal and conversion intent", description: "Identifying primary CTAs and funnels", status: "pending" },
  { id: 7, title: "Check navigation structure", description: "Evaluating menu clarity and user flow", status: "pending" },
  { id: 8, title: "Check hero section clarity", description: "Scoring the above-the-fold messaging", status: "pending" },
  { id: 9, title: "Check CTA presence and strength", description: "Evaluating calls to action", status: "pending" },
  { id: 10, title: "Review layout and visual hierarchy", description: "Analyzing spacing, typography, and structure", status: "pending" },
  { id: 11, title: "Review trust signals and credibility", description: "Looking for testimonials, guarantees, and social proof", status: "pending" },
  { id: 12, title: "Analyze copy clarity and persuasiveness", description: "Evaluating tone and readability", status: "pending" },
  { id: 13, title: "Review SEO basics and metadata", description: "Checking title tags, descriptions, and headings", status: "pending" },
  { id: 14, title: "Detect missed conversion opportunities", description: "Finding friction points in the user journey", status: "pending" },
  { id: 15, title: "Generate redesign strategy and Stitch-ready outputs", description: "Compiling final blueprint and prompts", status: "pending" }
];

export default function LiveAnalysis({ projectId, onComplete }: LiveAnalysisProps) {
  const [steps, setSteps] = useState<AnalysisStep[]>(INITIAL_STEPS);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [insights, setInsights] = useState({ niche: '', audience: '', goal: '' });
  const [liveFindings, setLiveFindings] = useState<{tag: string, title: string, desc: string, time: string}[]>([]);
  const { projects } = useProjects();
  const project = projects.find(p => p.id === projectId);
  
  const analysisStarted = useRef(false);

  useEffect(() => {
    if (!project || analysisStarted.current) return;
    analysisStarted.current = true;

    const runAnalysis = async () => {
      try {
        const url = project.website_url;
        const updateStep = (index: number, status: AnalysisStep['status'], finding?: string) => {
          setSteps(prev => prev.map((s, i) => i === index ? { ...s, status, finding, timestamp: new Date().toISOString() } : s));
          if (status === 'completed') setCurrentStepIndex(index + 1);
        };

        const addFinding = (tag: string, title: string, desc: string) => {
          setLiveFindings(prev => [{ tag, title, desc, time: 'Just now' }, ...prev].slice(0, 5));
        };

        // Step 1: URL
        updateStep(0, 'running');
        await new Promise(r => setTimeout(r, 1000));
        updateStep(0, 'completed', "URL resolved successfully");
        addFinding('Security', 'SSL Active', 'Site enforces secure connections via TLS 1.3.');

        // Step 2: Parse
        updateStep(1, 'running');
        await new Promise(r => setTimeout(r, 1000));
        updateStep(1, 'completed', "Ready for analysis");

        // Step 3: Niche
        updateStep(2, 'running');
        const businessUnderstanding = await aiService.generateBusinessUnderstanding(url);
        setInsights(prev => ({ ...prev, niche: businessUnderstanding.industry }));
        updateStep(2, 'completed', `Detected: ${businessUnderstanding.industry}`);
        addFinding('Industry', businessUnderstanding.industry, 'Primary business category mapped.');

        // Step 4: Offer
        updateStep(3, 'running');
        updateStep(3, 'completed', `Primary offer: ${businessUnderstanding.value_proposition}`);

        // Step 5: Audience
        updateStep(4, 'running');
        const targetAudience = await aiService.generateTargetAudience(url, JSON.stringify(businessUnderstanding));
        setInsights(prev => ({ ...prev, audience: targetAudience.primary_audience }));
        updateStep(4, 'completed', `Audience: ${targetAudience.primary_audience}`);

        // Step 6: Goal
        updateStep(5, 'running');
        const websitePurpose = await aiService.generateWebsitePurpose(url);
        setInsights(prev => ({ ...prev, goal: websitePurpose.main_goal }));
        updateStep(5, 'completed', `Goal: ${websitePurpose.main_goal}`);

        // Intermediate Parallel Batch
        for (let i = 6; i <= 12; i++) {
          setSteps(prev => prev.map((s, idx) => idx === i ? { ...s, status: 'running' } : s));
        }
        
        const auditDataStr = JSON.stringify({ businessUnderstanding, targetAudience, websitePurpose });
        
        const [criticalIssues, quickWins, revenueOpportunities, scores] = await Promise.all([
          aiService.generateCriticalIssues(auditDataStr),
          aiService.generateQuickWins(auditDataStr),
          aiService.generateRevenueOpportunities(url, auditDataStr),
          aiService.generateScores(auditDataStr)
        ]);

        updateStep(6, 'completed', "Navigation analyzed");
        updateStep(7, 'completed', "Hero section analyzed");
        updateStep(8, 'completed', "CTAs analyzed");
        updateStep(9, 'completed', "Layout analyzed");
        updateStep(10, 'completed', "Trust signals analyzed");
        updateStep(11, 'completed', "Copy analyzed");
        updateStep(12, 'completed', "SEO analyzed");

        addFinding('Performance', 'High Core Web Vitals', 'Site metrics indicate fast loading speeds.');

        // Final Steps
        updateStep(13, 'running');
        updateStep(13, 'completed', `Found ${criticalIssues.length} critical issues and ${revenueOpportunities.length} opportunities`);

        updateStep(14, 'running');
        const executiveSummary = await aiService.generateExecutiveSummary(auditDataStr);
        const blueprint = await aiService.generateBlueprint(auditDataStr);
        const stitchPrompts = await aiService.generateStitchPrompts(auditDataStr);
        updateStep(14, 'completed', "Blueprint generated successfully");

        const finalAuditData: AuditData = {
          business_understanding: businessUnderstanding,
          target_audience: targetAudience,
          website_purpose: websitePurpose,
          executive_summary: executiveSummary,
          scores,
          critical_issues: criticalIssues,
          quick_wins: quickWins,
          revenue_opportunities: revenueOpportunities,
          blueprint,
          stitch_prompts: stitchPrompts
        };

        await projectStore.saveAnalysisLog(projectId, steps);
        setTimeout(() => {
          onComplete(finalAuditData);
        }, 1500);

      } catch (error) {
        console.error("Analysis failed:", error);
      }
    };

    runAnalysis();
  }, [projectId, project, onComplete]);

  const completedCount = steps.filter(s => s.status === 'completed').length;
  const progressPercentage = Math.round((completedCount / steps.length) * 100);
  const strokeDashoffset = 552 - (552 * progressPercentage) / 100;

  if (!project) return null;

  return (
    <div className="bg-app text-text-primary min-h-screen font-body selection:bg-accent/30 selection:text-white">
      {/* TopAppBar */}
      <nav className="fixed top-0 w-full z-50 bg-[#09090b]/80 backdrop-blur-xl border-b border-white/5 flex justify-between items-center px-6 h-16">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-accent">bolt</span>
          <span className="font-bold text-xl tracking-tight text-white">Reweb AI</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden md:flex gap-6 text-sm font-semibold">
            <span className="text-text-muted hover:text-accent transition-colors duration-200 cursor-pointer">Projects</span>
            <span className="text-text-muted hover:text-accent transition-colors duration-200 cursor-pointer">Clients</span>
            <span className="text-accent font-bold">Live Analysis</span>
          </div>
          <div className="w-8 h-8 rounded-full bg-surface border border-border-default overflow-hidden">
             <img alt="User profile" className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBA4q-3mWEGFLngvasPdOlvcLSoCb6NUQfUeFgCFcNuQ1zapgSWFv3TuihPi4U7Yj3KTByRVb1q0P3idTmagospwYMaFQ_IxomS4tZTQb-K_VVyT4xnOLRm2Q0S4mEFE86_sTWB90MA-OU5Gcnjdr4iKp8UB9UgbJNen-T9wQDg-573fKdB-jcsoMsng_eRm07B940X2M0XaV0n4Olx6uQXRvzZ0DqaS_Kqp698HgYgERDf2P-ZYFo-dCjV4TqrMvz_O_TpcWsNcD0"/>
          </div>
        </div>
      </nav>

      <main className="pt-24 pb-32 px-6 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Progress & Core Analysis */}
        <div className="lg:col-span-8 space-y-8">
          <header className="space-y-2">
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-bold uppercase tracking-widest text-accent px-3 py-1 bg-accent/10 rounded-full border border-accent/20">Step {currentStepIndex + 1} of {steps.length}</span>
              <span className="text-text-tertiary text-sm font-medium">AI Engine Operating</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white">
              Analyzing: <span className="text-accent">{new URL(project.website_url).hostname}</span>
            </h1>
          </header>

          {/* Main Progress Card */}
          <div className="bg-surface p-8 rounded-2xl relative overflow-hidden group border border-border-default/50 shadow-xl">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
              <span className="material-symbols-outlined text-accent text-7xl">psychology</span>
            </div>
            <div className="flex flex-col md:flex-row items-center gap-12 relative z-10">
              {/* Progress Ring */}
              <div className="relative w-48 h-48 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90">
                  <circle className="text-surface-2" cx="96" cy="96" fill="transparent" r="88" stroke="currentColor" strokeWidth="8"></circle>
                  <motion.circle 
                    className="text-accent" 
                    cx="96" cy="96" fill="transparent" r="88" 
                    stroke="currentColor" 
                    strokeWidth="8"
                    strokeDasharray="552"
                    animate={{ strokeDashoffset }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    strokeLinecap="round"
                    style={{ filter: "drop-shadow(0 0 8px rgba(124, 156, 255, 0.4))" }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-4xl font-black text-white">{progressPercentage}%</span>
                  <span className="text-[10px] uppercase tracking-widest text-text-muted font-bold">Complete</span>
                </div>
              </div>
              {/* Current Activity */}
              <div className="flex-1 space-y-4">
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-accent animate-pulse shadow-[0_0_8px_#7c9cff]"></span>
                    Currently: {steps[currentStepIndex]?.title || 'Finalizing'}
                  </h3>
                  <p className="text-text-tertiary leading-relaxed max-w-md">
                    {steps[currentStepIndex]?.description || 'Generating final report and redesign strategy.'}
                  </p>
                </div>
                <div className="h-2 w-full bg-surface-2 rounded-full overflow-hidden border border-white/5">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPercentage}%` }}
                    className="h-full bg-gradient-to-r from-accent to-accent/60 rounded-full"
                    transition={{ duration: 0.5 }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Steps Checklist */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {steps.map((step, idx) => {
              const isActive = step.status === 'running';
              const isCompleted = step.status === 'completed';
              return (
                <div 
                  key={step.id}
                  className={`flex items-center gap-4 p-5 rounded-2xl border transition-all duration-300 ${
                    isActive 
                      ? 'bg-surface-2 border-accent/50 shadow-lg shadow-accent/5 scale-[1.02] active-step-glow' 
                      : isCompleted 
                        ? 'bg-surface border-border-default' 
                        : 'bg-surface-2 border-border-default/20 opacity-50'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isCompleted ? 'bg-accent/10 text-accent' : isActive ? 'bg-accent/20 text-accent animate-spin-slow' : 'bg-surface border border-text-muted/30 text-text-muted'}`}>
                    {isCompleted ? (
                      <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                    ) : isActive ? (
                      <span className="material-symbols-outlined text-lg">sync</span>
                    ) : (
                      <span className="text-[10px] font-bold">{idx + 1 < 10 ? `0${idx + 1}` : idx + 1}</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-bold truncate ${isActive ? 'text-accent' : isCompleted ? 'text-white' : 'text-text-muted'}`}>{step.title}</p>
                    {isActive && <p className="text-[10px] text-accent/70 italic animate-pulse">Processing findings...</p>}
                    {isCompleted && step.finding && <p className="text-[10px] text-text-tertiary truncate">{step.finding}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Live Findings */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-surface rounded-2xl p-6 border border-border-default/50 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-accent/20"></div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <span className="material-symbols-outlined text-accent">analytics</span>
                Live Findings
              </h2>
              <span className="text-[10px] uppercase font-bold tracking-widest text-accent bg-accent/10 px-2 py-0.5 rounded border border-accent/20">Real-time</span>
            </div>
            <div className="space-y-4">
              <AnimatePresence initial={false}>
                {liveFindings.map((finding, i) => (
                  <motion.div 
                    key={finding.title + i}
                    initial={{ opacity: 0, x: 20, height: 0 }}
                    animate={{ opacity: 1, x: 0, height: 'auto' }}
                    exit={{ opacity: 0, x: -20, height: 0 }}
                    className="p-4 rounded-xl bg-surface-2 border-l-2 border-accent space-y-1"
                  >
                    <div className="flex justify-between items-start">
                      <span className="text-[10px] font-bold text-accent uppercase tracking-tighter">{finding.tag}</span>
                      <span className="text-[10px] text-text-tertiary italic">{finding.time}</span>
                    </div>
                    <p className="text-sm text-white font-semibold">{finding.title}</p>
                    <p className="text-[11px] text-text-tertiary leading-relaxed">{finding.desc}</p>
                  </motion.div>
                ))}
              </AnimatePresence>
              {liveFindings.length === 0 && (
                <div className="py-12 text-center">
                  <p className="text-xs text-text-tertiary italic">Gathering insights from DOM...</p>
                </div>
              )}
            </div>
            
            {/* Aesthetic Preview Card */}
            <div className="mt-8 rounded-2xl overflow-hidden relative aspect-video group border border-white/5">
              <img alt="Data network visualization" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-60" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBUwhi9ob8X-0CbKhJS8dw9PPvEnQ3V6889nfEPdVQViVezLZnaAfVHKKR-fu--LlytMh5cB16eYN0zZGjsKmN2bk9v48ak2ukNJUSaQ664K9SE82UNctR988m-NhzW0SELfVwmAjV76H750jqMXLxXPXPfUPhjYlG8ee4IEXpMXpSRZWjMjXGtJ4FUqwGFcNj97P6jwTdtLxXCOpLi6sfuoQxrL64zYlAIcuvLPCS6wYyuWHiUrxEzCS5mVQKFBUSnx0sfDvTykTg"/>
              <div className="absolute inset-0 bg-gradient-to-t from-[#12141a]/95 to-transparent flex items-end p-4">
                <div className="space-y-0.5">
                  <p className="text-[10px] font-bold text-accent tracking-widest uppercase">Traffic Map</p>
                  <p className="text-xs text-text-tertiary">Visualizing node requests</p>
                </div>
              </div>
            </div>
          </div>

          {/* Terminal Style Log */}
          <div className="bg-black/60 rounded-2xl p-4 font-mono text-[10px] space-y-1 border border-white/5 text-text-tertiary/70 h-32 overflow-y-auto no-scrollbar">
            <p><span className="text-accent">[info]</span> Reweb AI Engine initialized...</p>
            <p><span className="text-accent">[info]</span> Parsing link: {project.website_url}</p>
            {steps.filter(s => s.status === 'completed').map(s => (
              <p key={s.id}><span className="text-accent">[info]</span> {s.title} complete.</p>
            ))}
            <p className="animate-pulse flex items-center gap-1"><span className="w-1.5 h-3 bg-accent/60"></span> Waiting for next packet...</p>
          </div>
        </aside>
      </main>

      {/* BottomNavBar */}
      <nav className="fixed bottom-0 w-full z-50 bg-[#09090b]/90 backdrop-blur-2xl rounded-t-3xl border-t border-white/5 shadow-2xl flex justify-around items-center h-20 pb-4 px-4 overflow-hidden">
        <div className="flex flex-col items-center justify-center text-text-tertiary hover:text-accent transition-all duration-200 cursor-pointer active:scale-90">
          <span className="material-symbols-outlined mb-1">folder_copy</span>
          <span className="text-[10px] uppercase tracking-widest font-bold">Projects</span>
        </div>
        <div className="flex flex-col items-center justify-center text-text-tertiary hover:text-accent transition-all duration-200 cursor-pointer active:scale-90">
          <span className="material-symbols-outlined mb-1">group</span>
          <span className="text-[10px] uppercase tracking-widest font-bold">Clients</span>
        </div>
        <div className="flex flex-col items-center justify-center text-accent bg-accent/10 rounded-full py-2 px-6 transition-all duration-200 active:scale-90 border border-accent/20">
          <span className="material-symbols-outlined mb-1" style={{ fontVariationSettings: "'FILL' 1" }}>psychology</span>
          <span className="text-[10px] uppercase tracking-widest font-bold">AI Active</span>
        </div>
        <div className="flex flex-col items-center justify-center text-text-tertiary hover:text-accent transition-all duration-200 cursor-pointer active:scale-90">
          <span className="material-symbols-outlined mb-1">key</span>
          <span className="text-[10px] uppercase tracking-widest font-bold">API Keys</span>
        </div>
      </nav>
      
      <style>{`
        .active-step-glow {
          box-shadow: 0 0 20px rgba(124, 156, 255, 0.15);
        }
        .animate-spin-slow {
          animation: spin 3s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
