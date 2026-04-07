import React from 'react';
import { AuditData } from '../../types';
import { AlertCircle, CheckCircle2, TrendingUp } from 'lucide-react';

export default function ReportTab({ data }: { data: AuditData }) {
  return (
    <div className="space-y-8">
      {/* Executive Summary */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-content-primary">
            {typeof data.executive_summary === 'object' ? data.executive_summary?.summary_title : "Executive Summary"}
          </h2>
          {typeof data.executive_summary === 'object' && data.executive_summary?.confidence && (
            <span className={`px-2.5 py-1 text-xs font-bold uppercase tracking-wider rounded-full border ${
              data.executive_summary.confidence === 'high' ? 'bg-success/10 text-success border-success/20' :
              data.executive_summary.confidence === 'medium' ? 'bg-warning/10 text-warning border-warning/20' :
              'bg-danger/10 text-danger border-danger/20'
            }`}>
              {data.executive_summary.confidence} Confidence
            </span>
          )}
        </div>
        <div className="bg-accent/10 border border-accent/20 rounded-xl p-6 space-y-4">
          <p className="text-accent leading-relaxed">
            {typeof data.executive_summary === 'string' ? data.executive_summary : data.executive_summary?.executive_summary}
          </p>
          
          {typeof data.executive_summary === 'object' && (data.executive_summary?.main_problem || data.executive_summary?.main_opportunity) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 pt-4 border-t border-accent/20">
              {data.executive_summary.main_problem && (
                <div>
                  <h4 className="text-xs font-bold text-danger uppercase tracking-wider mb-2">Main Problem</h4>
                  <p className="text-sm text-content-primary">{data.executive_summary.main_problem}</p>
                </div>
              )}
              {data.executive_summary.main_opportunity && (
                <div>
                  <h4 className="text-xs font-bold text-success uppercase tracking-wider mb-2">Main Opportunity</h4>
                  <p className="text-sm text-content-primary">{data.executive_summary.main_opportunity}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Critical Issues */}
      <section>
        <h2 className="text-lg font-semibold text-content-primary mb-4 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-danger" />
          Critical Issues
        </h2>
        <ul className="space-y-3">
          {data.critical_issues.map((issue, idx) => (
            <li key={idx} className="flex items-start gap-3 bg-danger/10 border border-danger/20 rounded-xl p-4">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-danger/20 text-danger flex items-center justify-center text-sm font-bold">
                {idx + 1}
              </span>
              <span className="text-danger mt-0.5">{issue}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Quick Wins */}
      <section>
        <h2 className="text-lg font-semibold text-content-primary mb-4 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-success" />
          Quick Wins
        </h2>
        <ul className="space-y-3">
          {data.quick_wins.map((win, idx) => (
            <li key={idx} className="flex items-start gap-3 bg-success/10 border border-success/20 rounded-xl p-4">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-success/20 text-success flex items-center justify-center text-sm font-bold">
                {idx + 1}
              </span>
              <span className="text-success mt-0.5">{win}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Revenue Opportunities */}
      <section>
        <h2 className="text-lg font-semibold text-content-primary mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-accent" />
          Revenue Opportunities
        </h2>
        <ul className="space-y-3">
          {data.revenue_opportunities.map((opp, idx) => (
            <li key={idx} className="flex items-start gap-3 bg-accent/10 border border-accent/20 rounded-xl p-4">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-accent/20 text-accent flex items-center justify-center text-sm font-bold">
                {idx + 1}
              </span>
              <span className="text-accent mt-0.5">{opp}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
