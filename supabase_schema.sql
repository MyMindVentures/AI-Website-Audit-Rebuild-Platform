-- # Reweb AI — Full Database Schema
-- Last Updated: 2024-04-07

-- 1. Create Enums
CREATE TYPE public.project_status AS ENUM ('new', 'analyzing', 'audit_completed', 'prompts_ready', 'in_stitch', 'preview_ready', 'pitched', 'sold', 'archived');
CREATE TYPE public.client_status AS ENUM ('lead', 'contacted', 'interested', 'proposal_sent', 'negotiating', 'won', 'lost', 'inactive');
CREATE TYPE public.analysis_step_status AS ENUM ('pending', 'running', 'completed', 'warning', 'failed');
CREATE TYPE public.llm_run_status AS ENUM ('queued', 'running', 'completed', 'failed', 'cancelled');
CREATE TYPE public.prompt_scope AS ENUM ('global', 'project_override');
CREATE TYPE public.artifact_status AS ENUM ('draft', 'active', 'archived');
CREATE TYPE public.stitch_screen_status AS ENUM ('pending', 'generating', 'completed', 'failed');
CREATE TYPE public.deployment_status AS ENUM ('not_started', 'building', 'deployed', 'failed', 'archived');
CREATE TYPE public.provider_connection_status AS ENUM ('not_tested', 'testing', 'connected', 'invalid', 'disabled');
CREATE TYPE public.score_category AS ENUM ('ux', 'ui', 'seo', 'cro', 'copy');
CREATE TYPE public.audit_category AS ENUM ('ux', 'ui', 'seo', 'cro', 'copy');
CREATE TYPE public.note_entity_type AS ENUM ('client', 'project', 'llm_run', 'deployment', 'general');

-- 2. Enable Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 3. Update Function for updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 4. Main Tables

-- 4.1 users
CREATE TABLE public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id),
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(255),
    role VARCHAR(100) DEFAULT 'owner',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4.2 clients
CREATE TABLE public.clients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_user_id UUID REFERENCES public.users(id) NOT NULL,
    client_name VARCHAR(255),
    company_name VARCHAR(255) NOT NULL,
    website_url TEXT,
    email VARCHAR(255),
    phone VARCHAR(100),
    location VARCHAR(255),
    niche VARCHAR(255),
    status public.client_status NOT NULL DEFAULT 'lead',
    deal_value NUMERIC(12,2) DEFAULT 0.00,
    currency VARCHAR(10) DEFAULT 'EUR',
    last_contact_at TIMESTAMPTZ,
    notes_summary TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

-- 4.3 client_notes
CREATE TABLE public.client_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES public.clients(id) NOT NULL,
    author_user_id UUID REFERENCES public.users(id) NOT NULL,
    note_text TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4.4 projects
CREATE TABLE public.projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_user_id UUID REFERENCES public.users(id) NOT NULL,
    client_id UUID REFERENCES public.clients(id),
    project_name VARCHAR(255) NOT NULL,
    company_name VARCHAR(255),
    website_url TEXT NOT NULL,
    niche VARCHAR(255),
    target_audience_hint TEXT,
    analysis_depth VARCHAR(50) NOT NULL DEFAULT 'deep',
    status public.project_status NOT NULL DEFAULT 'new',
    overall_score INTEGER,
    preview_url TEXT,
    last_analysis_started_at TIMESTAMPTZ,
    last_analysis_completed_at TIMESTAMPTZ,
    pitched_at TIMESTAMPTZ,
    sold_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

-- 4.5 project_notes
CREATE TABLE public.project_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES public.projects(id) NOT NULL,
    author_user_id UUID REFERENCES public.users(id) NOT NULL,
    note_type VARCHAR(100) DEFAULT 'general',
    note_text TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Website input and scraping layer

-- 5.1 project_inputs
CREATE TABLE public.project_inputs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES public.projects(id) NOT NULL UNIQUE,
    website_url TEXT NOT NULL,
    niche_input TEXT,
    target_audience_input TEXT,
    analysis_depth VARCHAR(50) NOT NULL,
    operator_instructions TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5.2 scraped_pages
CREATE TABLE public.scraped_pages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES public.projects(id) NOT NULL,
    page_url TEXT NOT NULL,
    page_type VARCHAR(100),
    page_title TEXT,
    meta_title TEXT,
    meta_description TEXT,
    h1 TEXT,
    raw_html TEXT,
    plain_text TEXT,
    content_hash VARCHAR(255),
    scraped_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5.3 scraped_content_blocks
CREATE TABLE public.scraped_content_blocks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    scraped_page_id UUID REFERENCES public.scraped_pages(id) NOT NULL,
    block_type VARCHAR(100),
    block_order INTEGER,
    heading TEXT,
    body_text TEXT,
    raw_block JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5.4 scraped_ctas
CREATE TABLE public.scraped_ctas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    scraped_page_id UUID REFERENCES public.scraped_pages(id) NOT NULL,
    cta_text TEXT NOT NULL,
    destination_url TEXT,
    cta_type VARCHAR(100),
    block_order INTEGER,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Live analysis tracking

-- 6.1 analysis_sessions
CREATE TABLE public.analysis_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES public.projects(id) NOT NULL,
    started_by_user_id UUID REFERENCES public.users(id) NOT NULL,
    status public.llm_run_status NOT NULL DEFAULT 'queued',
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    failed_at TIMESTAMPTZ,
    error_message TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6.2 analysis_steps
CREATE TABLE public.analysis_steps (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    analysis_session_id UUID REFERENCES public.analysis_sessions(id) NOT NULL,
    step_number INTEGER NOT NULL,
    step_key VARCHAR(100) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status public.analysis_step_status NOT NULL DEFAULT 'pending',
    finding_text TEXT,
    finding_data JSONB,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    failed_at TIMESTAMPTZ,
    error_message TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(analysis_session_id, step_number)
);

-- 7. LLM provider and model layer

-- 7.1 ai_providers
CREATE TABLE public.ai_providers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_user_id UUID REFERENCES public.users(id) NOT NULL,
    provider_name VARCHAR(100) NOT NULL,
    display_name VARCHAR(255) NOT NULL,
    api_key_encrypted TEXT,
    base_url TEXT,
    is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    connection_status public.provider_connection_status NOT NULL DEFAULT 'not_tested',
    last_tested_at TIMESTAMPTZ,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(owner_user_id, provider_name)
);

-- 7.2 provider_models
CREATE TABLE public.provider_models (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    provider_id UUID REFERENCES public.ai_providers(id) NOT NULL,
    model_key VARCHAR(255) NOT NULL,
    display_name VARCHAR(255) NOT NULL,
    vendor_name VARCHAR(255),
    context_window INTEGER,
    supports_json BOOLEAN DEFAULT TRUE,
    supports_tools BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    metadata JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(provider_id, model_key)
);

-- 7.3 ai_functions
CREATE TABLE public.ai_functions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    function_key VARCHAR(150) UNIQUE NOT NULL,
    agent_name VARCHAR(255) NOT NULL,
    display_name VARCHAR(255) NOT NULL,
    group_name VARCHAR(100) NOT NULL,
    description TEXT,
    default_output_format VARCHAR(50) DEFAULT 'json',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7.4 ai_function_configs
CREATE TABLE public.ai_function_configs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ai_function_id UUID REFERENCES public.ai_functions(id) NOT NULL,
    scope public.prompt_scope NOT NULL DEFAULT 'global',
    owner_user_id UUID REFERENCES public.users(id),
    project_id UUID REFERENCES public.projects(id),
    provider_id UUID REFERENCES public.ai_providers(id),
    provider_model_id UUID REFERENCES public.provider_models(id),
    system_prompt TEXT NOT NULL,
    user_prompt_template TEXT,
    input_schema JSONB,
    output_schema JSONB,
    temperature NUMERIC(3,2) DEFAULT 0.3,
    max_tokens INTEGER,
    top_p NUMERIC(3,2),
    is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    version INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_ai_fn_scope ON public.ai_function_configs(ai_function_id, scope);
CREATE INDEX idx_ai_fn_project ON public.ai_function_configs(project_id, ai_function_id);

-- 7.5 ai_function_config_versions
CREATE TABLE public.ai_function_config_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ai_function_config_id UUID REFERENCES public.ai_function_configs(id) NOT NULL,
    version INTEGER NOT NULL,
    system_prompt TEXT NOT NULL,
    user_prompt_template TEXT,
    provider_id UUID REFERENCES public.ai_providers(id),
    provider_model_id UUID REFERENCES public.provider_models(id),
    temperature NUMERIC(3,2),
    max_tokens INTEGER,
    top_p NUMERIC(3,2),
    snapshot_reason VARCHAR(255),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by_user_id UUID REFERENCES public.users(id)
);

-- 8. LLM run tracking

-- 8.1 llm_runs
CREATE TABLE public.llm_runs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES public.projects(id),
    analysis_session_id UUID REFERENCES public.analysis_sessions(id),
    ai_function_id UUID REFERENCES public.ai_functions(id) NOT NULL,
    ai_function_config_id UUID REFERENCES public.ai_function_configs(id),
    provider_id UUID REFERENCES public.ai_providers(id),
    provider_model_id UUID REFERENCES public.provider_models(id),
    status public.llm_run_status NOT NULL DEFAULT 'queued',
    input_payload JSONB,
    raw_response JSONB,
    parsed_output JSONB,
    token_input_count INTEGER,
    token_output_count INTEGER,
    cost_estimate NUMERIC(12,6),
    latency_ms INTEGER,
    error_message TEXT,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Structured output tables by function domain

-- 9.1 project_business_profiles
CREATE TABLE public.project_business_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES public.projects(id) NOT NULL,
    source_llm_run_id UUID REFERENCES public.llm_runs(id),
    version INTEGER NOT NULL DEFAULT 1,
    what_the_company_does TEXT NOT NULL,
    products_or_services JSONB NOT NULL,
    value_proposition TEXT,
    business_model VARCHAR(255),
    industry VARCHAR(255),
    confidence VARCHAR(20),
    is_current BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9.2 project_audience_profiles
CREATE TABLE public.project_audience_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES public.projects(id) NOT NULL,
    source_llm_run_id UUID REFERENCES public.llm_runs(id),
    version INTEGER NOT NULL DEFAULT 1,
    primary_audience TEXT NOT NULL,
    audience_type VARCHAR(50),
    audience_intent TEXT,
    pain_points JSONB NOT NULL,
    desired_outcomes JSONB,
    level_of_awareness VARCHAR(50),
    confidence VARCHAR(20),
    is_current BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9.3 project_website_purposes
CREATE TABLE public.project_website_purposes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES public.projects(id) NOT NULL,
    source_llm_run_id UUID REFERENCES public.llm_runs(id),
    version INTEGER NOT NULL DEFAULT 1,
    main_goal TEXT NOT NULL,
    secondary_goals JSONB NOT NULL,
    conversion_actions JSONB NOT NULL,
    conversion_type VARCHAR(50),
    funnel_complexity VARCHAR(50),
    confidence VARCHAR(20),
    is_current BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9.4 project_executive_summaries
CREATE TABLE public.project_executive_summaries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES public.projects(id) NOT NULL,
    source_llm_run_id UUID REFERENCES public.llm_runs(id),
    version INTEGER NOT NULL DEFAULT 1,
    summary_title VARCHAR(255),
    executive_summary TEXT NOT NULL,
    main_problem TEXT,
    main_opportunity TEXT,
    confidence VARCHAR(20),
    is_current BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9.5 project_scores
CREATE TABLE public.project_scores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES public.projects(id) NOT NULL,
    source_llm_run_id UUID REFERENCES public.llm_runs(id),
    version INTEGER NOT NULL DEFAULT 1,
    overall_score INTEGER NOT NULL,
    confidence VARCHAR(20),
    is_current BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9.6 project_score_items
CREATE TABLE public.project_score_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_score_id UUID REFERENCES public.project_scores(id) NOT NULL,
    category public.score_category NOT NULL,
    score INTEGER NOT NULL,
    reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(project_score_id, category)
);

-- 9.7 audit_findings
CREATE TABLE public.audit_findings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES public.projects(id) NOT NULL,
    source_llm_run_id UUID REFERENCES public.llm_runs(id),
    category public.audit_category NOT NULL,
    issue_title VARCHAR(255),
    issue_description TEXT NOT NULL,
    why_it_matters TEXT NOT NULL,
    impact_level VARCHAR(20) NOT NULL,
    severity INTEGER,
    evidence JSONB,
    recommendation_summary TEXT,
    status public.artifact_status NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_audit_proj_cat ON public.audit_findings(project_id, category);
CREATE INDEX idx_audit_proj_impact ON public.audit_findings(project_id, impact_level);

-- 9.8 project_opportunities
CREATE TABLE public.project_opportunities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES public.projects(id) NOT NULL,
    source_llm_run_id UUID REFERENCES public.llm_runs(id),
    opportunity_type VARCHAR(50) NOT NULL,
    title VARCHAR(255),
    description TEXT NOT NULL,
    impact_level VARCHAR(20),
    priority INTEGER,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9.9 project_improvements
CREATE TABLE public.project_improvements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES public.projects(id) NOT NULL,
    source_llm_run_id UUID REFERENCES public.llm_runs(id),
    category public.audit_category,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    expected_impact TEXT,
    priority INTEGER,
    status public.artifact_status NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Blueprint and redesign structure

-- 10.1 blueprint_pages
CREATE TABLE public.blueprint_pages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES public.projects(id) NOT NULL,
    source_llm_run_id UUID REFERENCES public.llm_runs(id),
    version INTEGER NOT NULL DEFAULT 1,
    page_name VARCHAR(255) NOT NULL,
    page_slug VARCHAR(255),
    page_goal TEXT,
    conversion_goal TEXT,
    target_keyword VARCHAR(255),
    page_order INTEGER,
    is_current BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_blueprint_proj_order ON public.blueprint_pages(project_id, page_order);

-- 10.2 blueprint_sections
CREATE TABLE public.blueprint_sections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    blueprint_page_id UUID REFERENCES public.blueprint_pages(id) NOT NULL,
    section_name VARCHAR(255) NOT NULL,
    section_order INTEGER NOT NULL,
    purpose TEXT,
    ux_notes TEXT,
    content_notes TEXT,
    feature_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Content creator layer

-- 11.1 content_pages
CREATE TABLE public.content_pages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES public.projects(id) NOT NULL,
    blueprint_page_id UUID REFERENCES public.blueprint_pages(id),
    source_llm_run_id UUID REFERENCES public.llm_runs(id),
    version INTEGER NOT NULL DEFAULT 1,
    page_name VARCHAR(255) NOT NULL,
    tone_of_voice VARCHAR(100),
    rewrite_style VARCHAR(100),
    page_goal TEXT,
    target_keyword VARCHAR(255),
    is_current BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_content_proj_curr ON public.content_pages(project_id, page_name, is_current);

-- 11.2 content_sections
CREATE TABLE public.content_sections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    content_page_id UUID REFERENCES public.content_pages(id) NOT NULL,
    blueprint_section_id UUID REFERENCES public.blueprint_sections(id),
    section_name VARCHAR(255) NOT NULL,
    section_order INTEGER,
    purpose TEXT,
    content_json JSONB NOT NULL,
    raw_text TEXT,
    is_edited BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11.3 content_section_versions
CREATE TABLE public.content_section_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    content_section_id UUID REFERENCES public.content_sections(id) NOT NULL,
    version INTEGER NOT NULL,
    content_json JSONB NOT NULL,
    raw_text TEXT,
    change_reason VARCHAR(255),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by_user_id UUID REFERENCES public.users(id)
);

-- 12. Stitch prompt and generation layer

-- 12.1 stitch_prompts
CREATE TABLE public.stitch_prompts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES public.projects(id) NOT NULL,
    blueprint_page_id UUID REFERENCES public.blueprint_pages(id),
    source_llm_run_id UUID REFERENCES public.llm_runs(id),
    version INTEGER NOT NULL DEFAULT 1,
    page_name VARCHAR(255) NOT NULL,
    prompt_text TEXT NOT NULL,
    sections JSONB,
    design_style VARCHAR(255),
    tone_of_voice VARCHAR(100),
    conversion_goal TEXT,
    is_current BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_stitch_proj_curr ON public.stitch_prompts(project_id, page_name, is_current);

-- 12.2 stitch_generations
CREATE TABLE public.stitch_generations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES public.projects(id) NOT NULL,
    stitch_prompt_id UUID REFERENCES public.stitch_prompts(id) NOT NULL,
    triggered_by_user_id UUID REFERENCES public.users(id),
    status public.stitch_screen_status NOT NULL DEFAULT 'pending',
    external_generation_id VARCHAR(255),
    external_status VARCHAR(100),
    response_payload JSONB,
    preview_asset_url TEXT,
    error_message TEXT,
    retry_count INTEGER NOT NULL DEFAULT 0,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_stitch_gen_proj ON public.stitch_generations(project_id, status);

-- 13. Preview and deployment layer

-- 13.1 deployments
CREATE TABLE public.deployments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES public.projects(id) NOT NULL,
    version_number INTEGER NOT NULL DEFAULT 1,
    status public.deployment_status NOT NULL DEFAULT 'not_started',
    provider_name VARCHAR(100) DEFAULT 'vercel',
    build_id VARCHAR(255),
    preview_url TEXT,
    production_url TEXT,
    build_logs JSONB,
    error_message TEXT,
    deployed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_deploy_proj_status ON public.deployments(project_id, status);

-- 14. Generic activity log

-- 14.1 activity_logs
CREATE TABLE public.activity_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.users(id),
    entity_type VARCHAR(100) NOT NULL,
    entity_id UUID NOT NULL,
    action_type VARCHAR(100) NOT NULL,
    action_summary TEXT,
    metadata JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_activity_entity ON public.activity_logs(entity_type, entity_id);

-- 15. Setup Triggers for updated_at
DO $$
DECLARE
    t text;
BEGIN
    FOR t IN 
        SELECT table_name 
        FROM information_schema.columns 
        WHERE column_name = 'updated_at' 
        AND table_schema = 'public'
    LOOP
        EXECUTE format('CREATE TRIGGER trigger_update_timestamp BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at()', t);
    END LOOP;
END;
$$;

-- 16. Enable Row Level Security (RLS) on all tables
DO $$
DECLARE
    t text;
BEGIN
    FOR t IN 
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_type = 'BASE TABLE'
    LOOP
        EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    END LOOP;
END;
$$;

-- 17. Basic RLS Policies (Owner access)
CREATE POLICY "Users can view self" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update self" ON public.users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Owners can manage clients" ON public.clients FOR ALL USING (auth.uid() = owner_user_id);
CREATE POLICY "Owners can manage projects" ON public.projects FOR ALL USING (auth.uid() = owner_user_id);

-- Authenticated catch-all for internal MVP
CREATE POLICY "Authenticated access" ON public.project_inputs FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated access" ON public.scraped_pages FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated access" ON public.scraped_content_blocks FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated access" ON public.scraped_ctas FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated access" ON public.analysis_sessions FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated access" ON public.analysis_steps FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated access" ON public.ai_providers FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated access" ON public.provider_models FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated access" ON public.ai_functions FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated access" ON public.ai_function_configs FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated access" ON public.ai_function_config_versions FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated access" ON public.llm_runs FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated access" ON public.project_business_profiles FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated access" ON public.project_audience_profiles FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated access" ON public.project_website_purposes FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated access" ON public.project_executive_summaries FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated access" ON public.project_scores FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated access" ON public.project_score_items FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated access" ON public.audit_findings FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated access" ON public.project_opportunities FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated access" ON public.project_improvements FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated access" ON public.blueprint_pages FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated access" ON public.blueprint_sections FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated access" ON public.content_pages FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated access" ON public.content_sections FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated access" ON public.content_section_versions FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated access" ON public.stitch_prompts FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated access" ON public.stitch_generations FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated access" ON public.deployments FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated access" ON public.activity_logs FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated access" ON public.client_notes FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated access" ON public.project_notes FOR ALL USING (auth.role() = 'authenticated');
