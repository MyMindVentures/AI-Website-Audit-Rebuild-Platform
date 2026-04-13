import React from 'react';
import { AuditData } from '../types';
import { useProjects } from '../hooks/useFirestore';
import { useLiveAnalysis } from '../hooks/useLiveAnalysis';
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

export default function LiveAnalysis({ projectId, onComplete }: LiveAnalysisProps) {
  const { projects } = useProjects();
  const project = projects.find(p => p.id === projectId);
  
  const {
    steps,
    currentStepIndex,
    insights,
    completedCount,
    progressPercentage
  } = useLiveAnalysis(project, onComplete);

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
