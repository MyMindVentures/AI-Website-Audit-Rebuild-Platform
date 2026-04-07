-- # Reweb AI — Enterprise Migration
-- Migration: 01_enterprise_migration.sql

-- 1. Extend Clients Table
ALTER TABLE public.clients 
ADD COLUMN IF NOT EXISTS revenue_tier VARCHAR(100),
ADD COLUMN IF NOT EXISTS headcount VARCHAR(100),
ADD COLUMN IF NOT EXISTS confidence_score INTEGER DEFAULT 50,
ADD COLUMN IF NOT EXISTS portfolio_value NUMERIC(15,2) DEFAULT 0.00,
ADD COLUMN IF NOT EXISTS stakeholders JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS brand_assets JSONB DEFAULT '[]';

-- 2. Extend Projects Table
ALTER TABLE public.projects
ADD COLUMN IF NOT EXISTS health_score INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS domain_status VARCHAR(50) DEFAULT 'active';

-- 3. Create Indexes
CREATE INDEX IF NOT EXISTS idx_clients_confidence ON public.clients(confidence_score);
CREATE INDEX IF NOT EXISTS idx_projects_health ON public.projects(health_score);

-- 4. Update existing projects to set default health_score if needed
UPDATE public.projects SET health_score = overall_score WHERE health_score = 0 AND overall_score IS NOT NULL;
