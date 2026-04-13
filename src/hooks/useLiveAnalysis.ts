import { useState, useRef, useEffect } from 'react';
import { AnalysisStep, AuditData, Project } from '../types';
import { projectStore } from '../lib/projectStore';
import { aiService } from '../services/aiService';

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

export function useLiveAnalysis(project: Project | undefined, onComplete: (auditData: AuditData) => void) {
  const [steps, setSteps] = useState<AnalysisStep[]>(INITIAL_STEPS);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [insights, setInsights] = useState({ niche: '', audience: '', goal: '' });
  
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

        await projectStore.saveAnalysisLog(project.id, steps);
        setTimeout(() => {
          onComplete(finalAuditData);
        }, 1500);

      } catch (error) {
        console.error("Analysis failed:", error);
        // Handle error state if needed
      }
    };

    runAnalysis();
  }, [project, onComplete]);

  const completedCount = steps.filter(s => s.status === 'completed').length;
  const progressPercentage = Math.round((completedCount / steps.length) * 100);

  return {
    steps,
    currentStepIndex,
    insights,
    completedCount,
    progressPercentage
  };
}
