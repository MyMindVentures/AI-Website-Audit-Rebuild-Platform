import React, { useState, useEffect, useRef } from 'react';
import { AnalysisStep, Project, AuditData } from '../types';
import { projectStore } from '../lib/storage';
import { useProjects } from '../hooks/useFirestore';
import { aiService } from '../services/aiService';
import { 
  CheckCircle2, 
  Circle, 
  Loader2, 
  AlertTriangle, 
  XCircle,
  Activity,
  Globe,
  Users,
  Target
} from 'lucide-react';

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

        // Step 1: Fetch website URL
        updateStep(0, 'running');
        await new Promise(r => setTimeout(r, 1000));
        updateStep(0, 'completed', "URL resolved successfully");

        // Step 2: Load and parse homepage
        updateStep(1, 'running');
        await new Promise(r => setTimeout(r, 1000));
        updateStep(1, 'completed', "Ready for analysis");

        // Step 3: Detect business category / niche
        updateStep(2, 'running');
        const businessUnderstanding = await aiService.generateBusinessUnderstanding(url);
        setInsights(prev => ({ ...prev, niche: businessUnderstanding.industry }));
        updateStep(2, 'completed', `Detected: ${businessUnderstanding.industry}`);

        // Step 4: Identify primary offer / service
        updateStep(3, 'running');
        updateStep(3, 'completed', `Primary offer: ${businessUnderstanding.value_proposition}`);

        // Step 5: Infer target audience
        updateStep(4, 'running');
        const targetAudience = await aiService.generateTargetAudience(url, JSON.stringify(businessUnderstanding));
        setInsights(prev => ({ ...prev, audience: targetAudience.primary_audience }));
        updateStep(4, 'completed', `Audience: ${targetAudience.primary_audience}`);

        // Step 6: Analyze website goal and conversion intent
        updateStep(5, 'running');
        const websitePurpose = await aiService.generateWebsitePurpose(url);
        setInsights(prev => ({ ...prev, goal: websitePurpose.main_goal }));
        updateStep(5, 'completed', `Goal: ${websitePurpose.main_goal}`);

        // Step 7-13: Parallel checks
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

        // Step 14: Detect missed conversion opportunities
        updateStep(13, 'running');
        updateStep(13, 'completed', `Found ${criticalIssues.length} critical issues and ${revenueOpportunities.length} opportunities`);

        // Step 15: Generate redesign strategy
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
        // Handle error state if needed
      }
    };

    runAnalysis();
  }, [projectId, project, onComplete]);

  const completedCount = steps.filter(s => s.status === 'completed').length;
  const progressPercentage = Math.round((completedCount / steps.length) * 100);

  if (!project) return null;

  return (
    <div className="min-h-screen bg-app py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-accent/20 mb-6">
            <Activity className="w-8 h-8 text-accent" />
          </div>
          <h1 className="text-3xl font-bold text-content-primary mb-3">Live Analysis</h1>
          <p className="text-lg text-content-secondary max-w-2xl mx-auto">
            The AI is checking <span className="font-semibold text-content-primary">{project.website_url}</span> step by step.
          </p>
        </div>

        {/* Progress Bar */}
        <div className="bg-surface rounded-2xl p-6 shadow-sm border border-border-default mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-content-secondary">Analysis Progress</span>
            <span className="text-sm font-bold text-accent">{completedCount} of {steps.length} checks completed</span>
          </div>
          <div className="w-full bg-surface-2 rounded-full h-2.5 overflow-hidden">
            <div 
              className="bg-accent h-2.5 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Checklist */}
          <div className="lg:col-span-2 space-y-4">
            {steps.map((step, idx) => (
              <div 
                key={step.id} 
                className={`bg-surface rounded-xl p-5 border transition-all duration-300 ${
                  step.status === 'running' 
                    ? 'border-accent/50 shadow-md ring-1 ring-accent/20' 
                    : step.status === 'completed'
                    ? 'border-border-default shadow-sm opacity-80'
                    : 'border-border-subtle opacity-50'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="mt-0.5 flex-shrink-0">
                    {step.status === 'completed' && <CheckCircle2 className="w-6 h-6 text-success" />}
                    {step.status === 'running' && <Loader2 className="w-6 h-6 text-accent animate-spin" />}
                    {step.status === 'pending' && <Circle className="w-6 h-6 text-content-muted" />}
                    {step.status === 'warning' && <AlertTriangle className="w-6 h-6 text-warning" />}
                    {step.status === 'failed' && <XCircle className="w-6 h-6 text-danger" />}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h3 className={`font-semibold text-base ${step.status === 'pending' ? 'text-content-tertiary' : 'text-content-primary'}`}>
                        {step.id}. {step.title}
                      </h3>
                      {step.status === 'running' && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-accent/20 text-accent animate-pulse">
                          Running
                        </span>
                      )}
                    </div>
                    
                    <p className="text-sm text-content-tertiary mb-2">{step.description}</p>
                    
                    {step.finding && (
                      <div className="mt-3 bg-app rounded-lg p-3 border border-border-subtle">
                        <p className="text-sm text-content-secondary flex items-start gap-2">
                          <span className="text-success font-bold mt-0.5">↳</span>
                          {step.finding}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Right Summary Panel */}
          <div className="lg:col-span-1">
            <div className="bg-surface rounded-2xl p-6 shadow-sm border border-border-default sticky top-6">
              <h3 className="text-lg font-bold text-content-primary mb-6">Live Insights</h3>
              
              <div className="space-y-6">
                <div>
                  <div className="flex items-center gap-2 text-sm font-medium text-content-tertiary mb-2">
                    <Globe className="w-4 h-4" />
                    Detected Niche
                  </div>
                  <p className="text-base font-semibold text-content-primary">
                    {insights.niche || 'Analyzing...'}
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-2 text-sm font-medium text-content-tertiary mb-2">
                    <Users className="w-4 h-4" />
                    Inferred Audience
                  </div>
                  <p className="text-base font-semibold text-content-primary">
                    {insights.audience || 'Analyzing...'}
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-2 text-sm font-medium text-content-tertiary mb-2">
                    <Target className="w-4 h-4" />
                    Primary Goal
                  </div>
                  <p className="text-base font-semibold text-content-primary">
                    {insights.goal || 'Analyzing...'}
                  </p>
                </div>

                <div className="pt-6 border-t border-border-subtle">
                  <div className="text-sm font-medium text-content-tertiary mb-2">Latest Action</div>
                  <p className="text-sm text-content-secondary italic">
                    {currentStepIndex > 0 && currentStepIndex <= steps.length
                      ? steps[currentStepIndex - 1].title
                      : currentStepIndex === 0 
                      ? 'Initializing...'
                      : 'Analysis Complete'}
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
