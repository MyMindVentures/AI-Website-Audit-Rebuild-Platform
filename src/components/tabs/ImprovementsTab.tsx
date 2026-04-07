import React from 'react';
import { AuditData } from '../../types';
import { CheckCircle2, AlertCircle, TrendingUp } from 'lucide-react';

export default function ImprovementsTab({ data }: { data: AuditData }) {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Quick Wins Column */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-border-subtle">
            <CheckCircle2 className="w-5 h-5 text-success" />
            <h3 className="font-semibold text-content-primary">Quick Wins</h3>
          </div>
          <div className="space-y-3">
            {data.quick_wins.map((item, i) => (
              <div key={i} className="p-4 bg-surface border border-border-subtle rounded-xl shadow-sm hover:shadow-md transition-shadow">
                <p className="text-sm text-content-secondary">{item}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Critical Issues Column */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-border-subtle">
            <AlertCircle className="w-5 h-5 text-danger" />
            <h3 className="font-semibold text-content-primary">Critical Fixes</h3>
          </div>
          <div className="space-y-3">
            {data.critical_issues.map((item, i) => (
              <div key={i} className="p-4 bg-surface border border-border-subtle rounded-xl shadow-sm hover:shadow-md transition-shadow">
                <p className="text-sm text-content-secondary">{item}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Revenue Opps Column */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-border-subtle">
            <TrendingUp className="w-5 h-5 text-accent" />
            <h3 className="font-semibold text-content-primary">Revenue Opps</h3>
          </div>
          <div className="space-y-3">
            {data.revenue_opportunities.map((item, i) => (
              <div key={i} className="p-4 bg-surface border border-border-subtle rounded-xl shadow-sm hover:shadow-md transition-shadow">
                <p className="text-sm text-content-secondary">{item}</p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
