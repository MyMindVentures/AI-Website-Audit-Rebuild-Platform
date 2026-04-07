import React from 'react';
import { AnalysisStep } from '../../types';
import { CheckCircle2, Circle, AlertTriangle, XCircle, Activity } from 'lucide-react';

interface AnalysisLogTabProps {
  log?: AnalysisStep[];
}

export default function AnalysisLogTab({ log }: AnalysisLogTabProps) {
  if (!log || log.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 bg-surface-2 rounded-2xl flex items-center justify-center mb-6">
          <Activity className="w-8 h-8 text-content-muted" />
        </div>
        <h2 className="text-2xl font-bold text-content-primary mb-2">No Analysis Log</h2>
        <p className="text-content-tertiary max-w-md">
          The analysis log for this project is not available.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2 bg-accent/20 rounded-lg">
          <Activity className="w-5 h-5 text-accent" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-content-primary">Analysis Log</h2>
          <p className="text-sm text-content-tertiary">Review the step-by-step checks performed by the AI.</p>
        </div>
      </div>

      <div className="space-y-4">
        {log.map((step) => (
          <div 
            key={step.id} 
            className="bg-surface rounded-xl p-5 border border-border-default shadow-sm"
          >
            <div className="flex items-start gap-4">
              <div className="mt-0.5 flex-shrink-0">
                {step.status === 'completed' && <CheckCircle2 className="w-6 h-6 text-success" />}
                {step.status === 'pending' && <Circle className="w-6 h-6 text-content-muted" />}
                {step.status === 'warning' && <AlertTriangle className="w-6 h-6 text-warning" />}
                {step.status === 'failed' && <XCircle className="w-6 h-6 text-danger" />}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <h3 className="font-semibold text-base text-content-primary">
                    {step.id}. {step.title}
                  </h3>
                  {step.timestamp && (
                    <span className="text-xs text-content-muted">
                      {new Date(step.timestamp).toLocaleTimeString()}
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
    </div>
  );
}
