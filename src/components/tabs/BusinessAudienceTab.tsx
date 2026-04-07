import React from 'react';
import { AuditData } from '../../types';
import { Briefcase, Users, Target, CheckCircle2, Lightbulb, Building2, Crosshair, AlertCircle, Flag } from 'lucide-react';

export default function BusinessAudienceTab({ data }: { data: AuditData }) {
  const { business_understanding, target_audience, website_purpose } = data;

  return (
    <div className="space-y-10">
      
      {/* Section 1: Business Overview */}
      <section>
        <div className="flex items-center gap-2 mb-6 pb-2 border-b border-border-subtle">
          <Briefcase className="w-5 h-5 text-accent" />
          <h2 className="text-lg font-semibold text-content-primary">Business Overview</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-surface border border-border-default rounded-2xl p-6 shadow-sm">
            <h3 className="text-sm font-bold text-content-muted uppercase tracking-wider mb-3 flex items-center gap-2">
              <Building2 className="w-4 h-4" />
              What This Business Does
            </h3>
            <p className="text-content-primary leading-relaxed">
              {business_understanding.what_the_company_does}
            </p>
          </div>

          <div className="bg-surface border border-border-default rounded-2xl p-6 shadow-sm">
            <h3 className="text-sm font-bold text-content-muted uppercase tracking-wider mb-3 flex items-center gap-2">
              <Lightbulb className="w-4 h-4" />
              Value Proposition
            </h3>
            <div className="bg-accent/10 text-accent border border-accent/20 rounded-xl p-4 font-medium">
              {business_understanding.value_proposition}
            </div>
          </div>

          <div className="bg-surface border border-border-default rounded-2xl p-6 shadow-sm">
            <h3 className="text-sm font-bold text-content-muted uppercase tracking-wider mb-3 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Products / Services
            </h3>
            <ul className="space-y-2">
              {business_understanding.products_or_services.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-content-secondary">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent mt-2 flex-shrink-0"></span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-6">
            <div className="bg-surface border border-border-default rounded-2xl p-6 shadow-sm">
              <h3 className="text-sm font-bold text-content-muted uppercase tracking-wider mb-3">Business Model</h3>
              <p className="text-content-primary">{business_understanding.business_model}</p>
            </div>
            
            <div className="bg-surface border border-border-default rounded-2xl p-6 shadow-sm">
              <h3 className="text-sm font-bold text-content-muted uppercase tracking-wider mb-3">Industry & Confidence</h3>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-accent/10 text-accent border border-accent/20">
                  {business_understanding.industry}
                </span>
                {business_understanding.confidence && (
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${
                    business_understanding.confidence === 'high' ? 'bg-success/10 text-success border-success/20' :
                    business_understanding.confidence === 'medium' ? 'bg-warning/10 text-warning border-warning/20' :
                    'bg-danger/10 text-danger border-danger/20'
                  }`}>
                    {business_understanding.confidence} Confidence
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Target Audience */}
      <section>
        <div className="flex items-center gap-2 mb-6 pb-2 border-b border-border-subtle">
          <Users className="w-5 h-5 text-accent" />
          <h2 className="text-lg font-semibold text-content-primary">Target Audience</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-surface border border-border-default rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-content-muted uppercase tracking-wider flex items-center gap-2">
                <Users className="w-4 h-4" />
                Primary Audience
              </h3>
              {target_audience.audience_type && (
                <span className="px-2 py-1 bg-surface-2 border border-border-subtle rounded text-xs font-medium text-content-secondary">
                  {target_audience.audience_type}
                </span>
              )}
            </div>
            <p className="text-content-primary leading-relaxed">
              {target_audience.primary_audience}
            </p>
          </div>

          <div className="bg-surface border border-border-default rounded-2xl p-6 shadow-sm">
            <h3 className="text-sm font-bold text-content-muted uppercase tracking-wider mb-3 flex items-center gap-2">
              <Crosshair className="w-4 h-4" />
              Audience Intent
            </h3>
            <p className="text-content-primary leading-relaxed">
              {target_audience.audience_intent}
            </p>
          </div>

          <div className="bg-surface border border-border-default rounded-2xl p-6 shadow-sm">
            <h3 className="text-sm font-bold text-content-muted uppercase tracking-wider mb-3 flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              Pain Points & Outcomes
            </h3>
            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-semibold text-content-secondary mb-2">Pain Points</h4>
                <ul className="space-y-2">
                  {target_audience.pain_points.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-content-secondary text-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-danger mt-1.5 flex-shrink-0"></span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              {target_audience.desired_outcomes && target_audience.desired_outcomes.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-content-secondary mb-2">Desired Outcomes</h4>
                  <ul className="space-y-2">
                    {target_audience.desired_outcomes.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-content-secondary text-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-success mt-1.5 flex-shrink-0"></span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          <div className="bg-surface border border-border-default rounded-2xl p-6 shadow-sm flex flex-col justify-center">
            <h3 className="text-sm font-bold text-content-muted uppercase tracking-wider mb-3">Level of Awareness & Confidence</h3>
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center px-4 py-2 rounded-xl text-sm font-medium bg-accent/10 text-accent border border-accent/20">
                {target_audience.level_of_awareness}
              </span>
              {target_audience.confidence && (
                <span className={`inline-flex items-center px-4 py-2 rounded-xl text-sm font-medium border ${
                  target_audience.confidence === 'high' ? 'bg-success/10 text-success border-success/20' :
                  target_audience.confidence === 'medium' ? 'bg-warning/10 text-warning border-warning/20' :
                  'bg-danger/10 text-danger border-danger/20'
                }`}>
                  {target_audience.confidence} Confidence
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Website Purpose */}
      <section>
        <div className="flex items-center gap-2 mb-6 pb-2 border-b border-border-subtle">
          <Target className="w-5 h-5 text-accent" />
          <h2 className="text-lg font-semibold text-content-primary">Website Purpose</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-surface border border-border-default rounded-2xl p-6 shadow-sm md:col-span-1">
            <h3 className="text-sm font-bold text-content-muted uppercase tracking-wider mb-3 flex items-center gap-2">
              <Flag className="w-4 h-4" />
              Main Goal
            </h3>
            <div className="bg-success/10 text-success border border-success/20 rounded-xl p-4 font-medium h-full flex flex-col justify-between">
              <span>{website_purpose.main_goal}</span>
              <div className="mt-4 flex flex-wrap gap-2">
                {website_purpose.conversion_type && (
                  <span className="px-2 py-1 bg-success/20 rounded text-xs font-bold uppercase tracking-wider">
                    {website_purpose.conversion_type.replace('_', ' ')}
                  </span>
                )}
                {website_purpose.funnel_complexity && (
                  <span className="px-2 py-1 bg-success/20 rounded text-xs font-bold uppercase tracking-wider">
                    {website_purpose.funnel_complexity} Funnel
                  </span>
                )}
                {website_purpose.confidence && (
                  <span className="px-2 py-1 bg-success/20 rounded text-xs font-bold uppercase tracking-wider">
                    {website_purpose.confidence} Conf.
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="bg-surface border border-border-default rounded-2xl p-6 shadow-sm md:col-span-1">
            <h3 className="text-sm font-bold text-content-muted uppercase tracking-wider mb-3">Secondary Goals</h3>
            <ul className="space-y-2">
              {website_purpose.secondary_goals.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-content-secondary">
                  <span className="w-1.5 h-1.5 rounded-full bg-content-muted mt-2 flex-shrink-0"></span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-surface border border-border-default rounded-2xl p-6 shadow-sm md:col-span-1">
            <h3 className="text-sm font-bold text-content-muted uppercase tracking-wider mb-3">Conversion Actions</h3>
            <ul className="space-y-3">
              {website_purpose.conversion_actions.map((item, idx) => (
                <li key={idx} className="flex items-center gap-3 text-content-primary font-medium bg-surface-2 border border-border-subtle rounded-lg p-3">
                  <div className="w-6 h-6 rounded-full bg-surface border border-border-default flex items-center justify-center text-xs text-content-tertiary">
                    {idx + 1}
                  </div>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

    </div>
  );
}
