// Core IAM & System
export interface User {
  id: string;
  email: string;
  full_name: string;
  role: 'admin' | 'operator';
  created_at: string;
  updated_at: string;
}

export interface ApiProvider {
  id: string;
  name: string;
  api_key_encrypted: string;
  base_url?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ApiProviderModel {
  id: string;
  provider_id: string;
  model_identifier: string;
  display_name: string;
  context_window?: number;
  is_active: boolean;
}

export interface AiFunctionConfig {
  id: string;
  function_id: string;
  name: string;
  description?: string;
  system_prompt: string;
  user_prompt_template: string;
  provider_id: string;
  model_id: string;
  temperature: number;
  max_tokens: number;
  is_enabled: boolean;
  is_customized: boolean;
  created_at: string;
  updated_at: string;
}

export interface ActivityLog {
  id: string;
  user_id: string;
  entity_type: 'user' | 'client' | 'project' | 'api_provider' | 'ai_config';
  entity_id: string;
  action: string;
  metadata?: Record<string, any>;
  created_at: string;
}

// CRM & Sales
export type ClientStatus = 'lead' | 'contacted' | 'interested' | 'proposal_sent' | 'negotiating' | 'won' | 'lost' | 'inactive';

export interface Client {
  id: string;
  userId: string;
  company_name: string;
  client_name?: string;
  email?: string;
  phone?: string;
  website_url?: string;
  location?: string;
  niche?: string;
  revenue_tier?: 'Enterprise' | 'Mid-Market' | 'SMB';
  headcount?: string;
  confidence_score?: number;
  portfolio_value?: number;
  status: ClientStatus;
  deal_value: number;
  stakeholders?: Stakeholder[];
  brand_assets?: BrandAsset[];
  portfolio_nodes?: PortfolioNode[];
  created_at: string;
  updated_at: string;
  // Legacy fields for backward compatibility
  notes?: ClientNote[];
  linked_project_ids?: string[];
}

export interface PortfolioNode {
  id: string;
  name: string;
  url: string;
  status: 'active' | 'transferring' | 'rebuild_ready';
  health: number;
}

export interface Stakeholder {
  name: string;
  role: string;
  email?: string;
  avatar?: string;
  sentiment?: 'Positive' | 'Neutral' | 'Critical';
}

export interface BrandAsset {
  name: string;
  url: string;
  type: string;
}

export interface ClientNote {
  id: string;
  userId: string;
  content: string;
  created_at: string;
  updated_at: string;
}

// Project & Workflow
export type ProjectStatus = 'new' | 'analyzing' | 'audit_completed' | 'blueprint_generated' | 'content_generated' | 'prompts_ready' | 'in_stitch' | 'preview_ready' | 'pitched' | 'sold' | 'archived';
export type AnalysisDepth = 'Quick' | 'Deep' | 'Enterprise';

export interface Project {
  id: string;
  userId: string;
  client_id?: string;
  project_name: string;
  website_url: string;
  niche?: string;
  target_audience?: string;
  analysis_depth: AnalysisDepth;
  status: ProjectStatus;
  overall_score?: number;
  health_score?: number;
  domain_status?: 'active' | 'transferring' | 'optimized';
  intelligence_stream?: AnalysisStep[];
  blueprint_nodes?: BlueprintNode[];
  audit_scores?: AuditScores;
  created_at: string;
  updated_at: string;
  // Legacy fields for backward compatibility
  company_name?: string;
  audit_data?: AuditData;
  content_pages?: ContentPage[];
  analysis_log?: AnalysisStep[];
  preview_url?: string;
  notes?: string;
}

export interface BlueprintNode {
  id: string;
  type: 'page' | 'component' | 'asset';
  label: string;
  status: 'defined' | 'draft' | 'build_ready';
  metadata?: Record<string, any>;
}


export interface ProjectNote {
  id: string;
  userId: string;
  note_type: 'internal' | 'sales';
  content: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectDeployment {
  id: string;
  version: number;
  preview_url: string;
  status: 'building' | 'live' | 'failed';
  deployed_at: string;
}

// Audit & Analysis
export type StepStatus = 'pending' | 'in_progress' | 'completed' | 'failed';

export interface ProjectAnalysisLog {
  id: string;
  step_name: string;
  status: StepStatus;
  findings?: Record<string, any>;
  started_at: string;
  completed_at?: string;
  error_message?: string;
}

export interface ExecutiveSummary {
  summary_title: string;
  executive_summary: string;
  main_problem: string;
  main_opportunity: string;
  confidence: 'high' | 'medium' | 'low';
}

export interface ProjectAudit {
  id: string;
  business_understanding?: BusinessUnderstanding;
  audience_analysis?: TargetAudience;
  website_purpose?: WebsitePurpose;
  executive_summary?: ExecutiveSummary;
  scores?: AuditScores;
  raw_ai_response?: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export type AuditCategory = 'ux' | 'ui' | 'seo' | 'cro' | 'copy' | 'technical';
export type SeverityLevel = 'low' | 'medium' | 'high' | 'critical';
export type AuditItemStatus = 'open' | 'ignored' | 'resolved';

export interface ProjectAuditItem {
  id: string;
  category: AuditCategory;
  issue: string;
  why_it_matters: string;
  impact: string;
  severity: SeverityLevel;
  status: AuditItemStatus;
  created_at: string;
  updated_at: string;
}

export type EffortLevel = 'low' | 'medium' | 'high';
export type ImpactLevel = 'low' | 'medium' | 'high';
export type ImprovementStatus = 'pending' | 'implemented' | 'rejected';

export interface ProjectImprovement {
  id: string;
  category: AuditCategory;
  title: string;
  description: string;
  effort: EffortLevel;
  impact: ImpactLevel;
  status: ImprovementStatus;
  created_at: string;
  updated_at: string;
}

// Generation & Build
export interface ProjectBlueprint {
  id: string;
  sitemap: SitemapItem[];
  version: number;
  created_at: string;
  updated_at: string;
}

export interface ProjectContentPage {
  id: string;
  page_name: string;
  page_goal?: string;
  target_keyword?: string;
  tone_of_voice?: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectContentSection {
  id: string;
  section_name: string;
  purpose?: string;
  content: Record<string, string | string[]>;
  version: number;
  created_at: string;
  updated_at: string;
}

export type StitchStatus = 'pending' | 'generating' | 'completed' | 'failed';

export interface StitchPrompt {
  id: string;
  page_id?: string;
  prompt_text: string;
  design_style?: string;
  conversion_goal?: string;
  sections_included?: string[];
  status: StitchStatus;
  mcp_task_id?: string;
  preview_url?: string;
  error_message?: string;
  retry_count: number;
  raw_mcp_response?: Record<string, any>;
  created_at: string;
  updated_at: string;
  // Legacy fields
  page_name?: string;
  prompt?: string;
  sections?: string[];
}

// Legacy Types for backward compatibility
export type AnalysisStepStatus = 'pending' | 'running' | 'completed' | 'warning' | 'failed';

export interface AnalysisStep {
  id: number;
  title: string;
  description: string;
  status: AnalysisStepStatus;
  finding?: string;
  timestamp?: string;
}

export interface ContentSection {
  section_name: string;
  purpose: string;
  content: Record<string, string | string[]>;
}

export interface ContentPage {
  page_name: string;
  page_goal: string;
  tone_of_voice: string;
  target_keyword: string;
  sections: ContentSection[];
}

export type AIFunctionGroup = 'Analysis' | 'Strategy' | 'Content' | 'Stitch / Build' | 'Live Workflow';

export interface AIFunctionConfig {
  function_id: string;
  name: string;
  group: AIFunctionGroup;
  description: string;
  provider: string;
  model: string;
  temperature: number;
  max_tokens: number;
  system_prompt: string;
  user_prompt_template: string;
  is_enabled: boolean;
  version: number;
  last_updated_at: string;
  last_updated_by: string;
  is_customized?: boolean;
}

export interface AuditScores {
  overall: number;
  ux: number;
  ui: number;
  seo: number;
  cro: number;
  copy: number;
}

export interface SitemapItem {
  name: string;
  path: string;
  status: 'needs_rebuild' | 'new' | 'keep';
}

export interface PageStructure {
  page: string;
  sections: string[];
}

export interface Blueprint {
  sitemap: SitemapItem[];
  page_structures: PageStructure[];
}

export interface BusinessUnderstanding {
  what_the_company_does: string;
  products_or_services: string[];
  value_proposition: string;
  business_model: string;
  industry: string;
  confidence: 'high' | 'medium' | 'low';
}

export interface TargetAudience {
  primary_audience: string;
  audience_type: 'B2C' | 'B2B' | 'Mixed';
  audience_intent: string;
  pain_points: string[];
  desired_outcomes: string[];
  level_of_awareness: 'unaware' | 'problem-aware' | 'solution-aware' | 'product-aware';
  confidence: 'high' | 'medium' | 'low';
}

export interface WebsitePurpose {
  main_goal: string;
  secondary_goals: string[];
  conversion_actions: string[];
  conversion_type: 'lead_generation' | 'direct_sales' | 'booking' | 'content' | 'hybrid';
  funnel_complexity: 'low' | 'medium' | 'high';
  confidence: 'high' | 'medium' | 'low';
}

export interface AuditData {
  business_understanding: BusinessUnderstanding;
  target_audience: TargetAudience;
  website_purpose: WebsitePurpose;
  executive_summary: ExecutiveSummary;
  scores: AuditScores;
  critical_issues: string[];
  quick_wins: string[];
  revenue_opportunities: string[];
  blueprint: Blueprint;
  stitch_prompts: StitchPrompt[];
}
