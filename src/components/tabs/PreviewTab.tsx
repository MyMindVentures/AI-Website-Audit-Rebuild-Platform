import React, { useState } from 'react';
import { AuditData } from '../../types';
import { Rocket, ExternalLink, Loader2, Globe, CheckCircle2 } from 'lucide-react';

interface PreviewTabProps {
  data: AuditData;
  url: string;
  onDeploy: (url: string) => void;
  deployedUrl?: string;
}

export default function PreviewTab({ data, url, onDeploy, deployedUrl }: PreviewTabProps) {
  const [isDeploying, setIsDeploying] = useState(false);

  const allCompleted = data.stitch_prompts.every(p => p.status === 'completed');
  const someCompleted = data.stitch_prompts.some(p => p.status === 'completed');

  const handleDeploy = () => {
    setIsDeploying(true);
    // Simulate deployment
    setTimeout(() => {
      setIsDeploying(false);
      const newUrl = `https://rebuild-${Math.random().toString(36).substring(7)}.preview.app`;
      onDeploy(newUrl);
    }, 3500);
  };

  return (
    <div className="max-w-3xl mx-auto py-8">
      <div className="text-center mb-10">
        <div className="mx-auto w-16 h-16 bg-accent/20 rounded-2xl flex items-center justify-center mb-4">
          <Rocket className="w-8 h-8 text-accent" />
        </div>
        <h2 className="text-2xl font-bold text-content-primary mb-2">Deploy Rebuilt Website</h2>
        <p className="text-content-tertiary">
          Assemble your generated Stitch components into a live preview environment.
        </p>
      </div>

      <div className="bg-surface border border-border-default rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-border-subtle bg-surface-2">
          <h3 className="font-semibold text-content-primary mb-4">Assembly Status</h3>
          <div className="space-y-3">
            {data.stitch_prompts.map(prompt => (
              <div key={prompt.id} className="flex items-center justify-between">
                <span className="text-sm text-content-secondary">{prompt.page_name}</span>
                {prompt.status === 'completed' ? (
                  <span className="text-xs font-medium text-success bg-success/10 px-2 py-1 rounded-full">Ready</span>
                ) : (
                  <span className="text-xs font-medium text-warning bg-warning/10 px-2 py-1 rounded-full">Pending Generation</span>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="p-8 text-center">
          {!someCompleted ? (
            <div className="text-sm text-content-tertiary mb-6">
              You need to generate at least one page in the Stitch tab before deploying.
            </div>
          ) : !deployedUrl ? (
            <>
              {!allCompleted && (
                <div className="text-sm text-warning mb-6 bg-warning/10 p-3 rounded-lg inline-block">
                  Note: Not all pages have been generated. The preview will only include completed pages.
                </div>
              )}
              <button
                onClick={handleDeploy}
                disabled={isDeploying}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 text-base font-medium text-white bg-accent hover:bg-accent/90 rounded-xl transition-colors disabled:opacity-70"
              >
                {isDeploying ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Deploying to Edge...
                  </>
                ) : (
                  <>
                    <Globe className="w-5 h-5" />
                    Deploy Live Preview
                  </>
                )}
              </button>
            </>
          ) : (
            <div className="space-y-6">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-success/20 mb-2">
                <CheckCircle2 className="w-8 h-8 text-success" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-content-primary mb-1">Deployment Successful!</h3>
                <p className="text-sm text-content-tertiary">Your rebuilt website is now live.</p>
              </div>
              
              <div className="bg-surface-2 border border-border-default rounded-xl p-4 flex items-center justify-between">
                <code className="text-sm text-accent font-mono">{deployedUrl}</code>
                <a
                  href={deployedUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 px-4 py-2 bg-surface border border-border-default rounded-lg text-sm font-medium text-content-primary hover:bg-surface-2 transition-colors"
                >
                  Open <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

