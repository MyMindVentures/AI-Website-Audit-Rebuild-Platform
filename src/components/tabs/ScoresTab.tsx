import React from 'react';
import { AuditData } from '../../types';

export default function ScoresTab({ data }: { data: AuditData }) {
  const { scores } = data;

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'bg-success';
    if (score >= 50) return 'bg-warning';
    return 'bg-danger';
  };

  const getScoreTextColor = (score: number) => {
    if (score >= 80) return 'text-success';
    if (score >= 50) return 'text-warning';
    return 'text-danger';
  };

  const scoreItems = [
    { label: 'User Experience (UX)', value: scores.ux },
    { label: 'User Interface (UI)', value: scores.ui },
    { label: 'SEO Performance', value: scores.seo },
    { label: 'Conversion Rate (CRO)', value: scores.cro },
    { label: 'Copywriting', value: scores.copy },
  ];

  return (
    <div className="space-y-10">
      {/* Overall Score */}
      <div className="flex flex-col items-center justify-center p-10 bg-surface-2 rounded-2xl border border-border-subtle">
        <div className="text-sm font-medium text-content-tertiary uppercase tracking-wider mb-4">Overall Score</div>
        <div className="relative flex items-center justify-center">
          <svg className="w-48 h-48 transform -rotate-90">
            <circle
              className="text-border-default"
              strokeWidth="12"
              stroke="currentColor"
              fill="transparent"
              r="80"
              cx="96"
              cy="96"
            />
            <circle
              className={`${getScoreTextColor(scores.overall)} transition-all duration-1000 ease-out`}
              strokeWidth="12"
              strokeDasharray={80 * 2 * Math.PI}
              strokeDashoffset={80 * 2 * Math.PI - (scores.overall / 100) * 80 * 2 * Math.PI}
              strokeLinecap="round"
              stroke="currentColor"
              fill="transparent"
              r="80"
              cx="96"
              cy="96"
            />
          </svg>
          <div className="absolute flex flex-col items-center justify-center">
            <span className={`text-5xl font-bold ${getScoreTextColor(scores.overall)}`}>
              {scores.overall}
            </span>
            <span className="text-sm text-content-muted mt-1">/ 100</span>
          </div>
        </div>
      </div>

      {/* Category Scores */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {scoreItems.map((item) => (
          <div key={item.label} className="p-6 border border-border-subtle rounded-xl bg-surface">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-medium text-content-primary">{item.label}</h3>
              <span className={`font-bold ${getScoreTextColor(item.value)}`}>{item.value}/100</span>
            </div>
            <div className="w-full bg-surface-2 rounded-full h-2.5">
              <div
                className={`h-2.5 rounded-full ${getScoreColor(item.value)}`}
                style={{ width: `${item.value}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
