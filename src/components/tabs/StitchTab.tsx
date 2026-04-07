import React, { useState } from 'react';
import { AuditData, StitchPrompt } from '../../types';
import { Copy, Play, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';

interface StitchTabProps {
  data: AuditData;
  onUpdateData: (data: AuditData) => void;
}

export default function StitchTab({ data, onUpdateData }: StitchTabProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleGenerate = (id: string) => {
    // Update status to generating
    const updatedPrompts = data.stitch_prompts.map(p => 
      p.id === id ? { ...p, status: 'generating' as const } : p
    );
    onUpdateData({ ...data, stitch_prompts: updatedPrompts });

    // Simulate async generation
    setTimeout(() => {
      const completedPrompts = data.stitch_prompts.map(p => 
        p.id === id ? { 
          ...p, 
          status: 'completed' as const,
          preview_url: `https://preview.stitch.dev/${id}-${Math.random().toString(36).substring(7)}` 
        } : p
      );
      onUpdateData({ ...data, stitch_prompts: completedPrompts });
    }, 3000);
  };

  const getStatusBadge = (status: StitchPrompt['status']) => {
    switch (status) {
      case 'pending':
        return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-surface-2 text-content-secondary border border-border-default">Ready</span>;
      case 'generating':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-accent/10 text-accent border border-accent/20 flex items-center gap-1.5">
            <Loader2 className="w-3 h-3 animate-spin" />
            Generating UI...
          </span>
        );
      case 'completed':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-success/10 text-success border border-success/20 flex items-center gap-1.5">
            <CheckCircle2 className="w-3 h-3" />
            Generated
          </span>
        );
      case 'failed':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-danger/10 text-danger border border-danger/20 flex items-center gap-1.5">
            <AlertCircle className="w-3 h-3" />
            Failed
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-surface-2 border border-border-default rounded-xl p-6 mb-8">
        <h2 className="text-lg font-semibold text-content-primary mb-2">Google Stitch Integration</h2>
        <p className="text-content-secondary text-sm">
          These prompts are optimized for Google Stitch. You can copy them manually or send them directly to the Stitch MCP to generate the UI components.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {data.stitch_prompts.map((prompt) => (
          <div key={prompt.id} className="border border-border-default rounded-xl overflow-hidden bg-surface shadow-sm">
            <div className="bg-surface-2 px-6 py-4 border-b border-border-default flex items-center justify-between">
              <div className="flex items-center gap-4">
                <h3 className="font-bold text-content-primary">{prompt.page_name}</h3>
                {getStatusBadge(prompt.status)}
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleCopy(prompt.id, prompt.prompt_text || prompt.prompt || '')}
                  className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-content-secondary hover:text-content-primary hover:bg-surface-2 rounded-lg transition-colors"
                >
                  {copiedId === prompt.id ? <CheckCircle2 className="w-4 h-4 text-success" /> : <Copy className="w-4 h-4" />}
                  {copiedId === prompt.id ? 'Copied!' : 'Copy Prompt'}
                </button>
                <button
                  onClick={() => handleGenerate(prompt.id)}
                  disabled={prompt.status === 'generating' || prompt.status === 'completed'}
                  className="flex items-center gap-2 px-4 py-1.5 text-sm font-medium text-white bg-accent hover:bg-accent/90 disabled:bg-accent/50 rounded-lg transition-colors"
                >
                  <Play className="w-4 h-4" />
                  Send to Stitch
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-4">
                  <div>
                    <h4 className="text-xs font-bold text-content-muted uppercase tracking-wider mb-2">Generated Prompt</h4>
                    <div className="bg-surface-2 border border-border-subtle rounded-lg p-4 font-mono text-sm text-content-primary leading-relaxed">
                      {prompt.prompt_text || prompt.prompt}
                    </div>
                  </div>
                  {prompt.preview_url && (
                    <div className="bg-success/10 border border-success/20 rounded-lg p-3 flex items-center justify-between">
                      <span className="text-sm text-success font-medium">UI Generated Successfully</span>
                      <a href={prompt.preview_url} target="_blank" rel="noreferrer" className="text-sm text-accent hover:underline">
                        View Component
                      </a>
                    </div>
                  )}
                </div>
                
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-bold text-content-muted uppercase tracking-wider mb-2">Design Style</h4>
                    <p className="text-sm text-content-secondary">{prompt.design_style}</p>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-content-muted uppercase tracking-wider mb-2">Conversion Goal</h4>
                    <p className="text-sm text-content-secondary">{prompt.conversion_goal}</p>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-content-muted uppercase tracking-wider mb-2">Sections</h4>
                    <div className="flex flex-wrap gap-2">
                      {prompt.sections.map((section, idx) => (
                        <span key={idx} className="px-2 py-1 bg-surface-2 text-content-secondary text-xs rounded-md border border-border-default">
                          {section}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
