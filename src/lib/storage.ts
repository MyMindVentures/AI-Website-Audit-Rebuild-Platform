import { supabase } from './supabase';
import { Project, AuditData, ProjectStatus, ContentPage, ContentSection, AnalysisStep, Client, ClientStatus, ClientNote, ProjectNote, ProjectDeployment, ProjectAnalysisLog, ProjectAudit, ProjectAuditItem, ProjectImprovement, ProjectBlueprint, ProjectContentPage, ProjectContentSection, StitchPrompt } from '../types';

const getUserId = async () => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');
  return user.id;
};

export const clientStore = {
  getClientById: async (id: string): Promise<Client | undefined> => {
    const { data, error } = await supabase.from('clients').select('*').eq('id', id).single();
    if (error) {
      console.error('Error fetching client', error);
      return undefined;
    }
    return { 
      ...data, 
      userId: data.owner_user_id,
      stakeholders: data.stakeholders || [],
      brand_assets: data.brand_assets || []
    } as Client;
  },

  createClient: async (clientData: Partial<Client>): Promise<Client> => {
    const userId = await getUserId();
    const { data, error } = await supabase.from('clients').insert([{
      ...clientData,
      owner_user_id: userId,
      status: clientData.status || 'lead'
    }]).select().single();
    if (error) throw error;
    return { ...data, userId: data.owner_user_id } as Client;
  },

  updateClient: async (id: string, updates: Partial<Client>): Promise<void> => {
    const { userId, notes, linked_project_ids, ...dbUpdates } = updates as any;
    const { error } = await supabase.from('clients').update({
      ...dbUpdates,
      updated_at: new Date().toISOString()
    }).eq('id', id);
    if (error) throw error;
  },

  deleteClient: async (id: string): Promise<void> => {
    const { error } = await supabase.from('clients').delete().eq('id', id);
    if (error) throw error;
  },

  linkProjectToClient: async (clientId: string, projectId: string): Promise<void> => {
    const { error } = await supabase.from('projects').update({ client_id: clientId }).eq('id', projectId);
    if (error) throw error;
  },

  unlinkProjectFromClient: async (projectId: string, _clientId?: string): Promise<void> => {
    const { error } = await supabase.from('projects').update({ client_id: null }).eq('id', projectId);
    if (error) throw error;
  },

  updateClientStatus: async (id: string, status: ClientStatus): Promise<void> => {
    await clientStore.updateClient(id, { status });
  },

  updateDealValue: async (id: string, deal_value: number): Promise<void> => {
    await clientStore.updateClient(id, { deal_value });
  },

  addClientNote: async (clientId: string, content: string): Promise<void> => {
    const { data: { session } } = await supabase.auth.getSession();
    const { error } = await supabase.from('client_notes').insert([{
      client_id: clientId,
      created_by_user_id: session?.user.id,
      content
    }]);
    if (error) throw error;
  },

  deleteClientNote: async (_clientId: string, noteId: string): Promise<void> => {
    const { error } = await supabase.from('client_notes').delete().eq('id', noteId);
    if (error) throw error;
  }
};

export const projectStore = {
  getProjectById: async (id: string): Promise<Project | undefined> => {
    const { data, error } = await supabase.from('projects').select('*, client_notes(*), project_notes(*)').eq('id', id).single();
    if (error) {
      console.error('Error fetching project', error);
      return undefined;
    }
    return { ...data, userId: data.owner_user_id } as Project;
  },

  createProject: async (projectData: Partial<Project>): Promise<Project> => {
    const userId = await getUserId();
    const { data, error } = await supabase.from('projects').insert([{
      ...projectData,
      owner_user_id: userId,
      status: 'new',
      overall_score: 0
    }]).select().single();
    if (error) throw error;
    return { ...data, userId: data.owner_user_id } as Project;
  },

  updateProject: async (id: string, updates: Partial<Project>): Promise<void> => {
    // Remove interface-only fields that don't exist in DB
    const { userId, audit_data, analysis_log, notes, content_pages, ...dbUpdates } = updates as any;
    
    const { error } = await supabase.from('projects').update({
        ...dbUpdates,
        updated_at: new Date().toISOString()
    }).eq('id', id);
    if (error) throw error;
    
    // Handle notes if provided as a string (legacy compatibility)
    if (notes !== undefined) {
      const { data: { session } } = await supabase.auth.getSession();
      await supabase.from('project_notes').insert([{
        project_id: id,
        created_by_user_id: session?.user.id,
        content: notes
      }]);
    }
  },

  deleteProject: async (id: string): Promise<void> => {
    const { error } = await supabase.from('projects').delete().eq('id', id);
    if (error) throw error;
  },

  updateProjectStatus: async (id: string, status: ProjectStatus): Promise<void> => {
    await projectStore.updateProject(id, { status });
  },

  saveAnalysisResultsToProject: async (id: string, auditData: AuditData): Promise<void> => {
    // 1. Update main project status and overall score
    await projectStore.updateProject(id, {
      overall_score: auditData.scores.overall,
      status: 'audit_completed'
    });

    // 2. Business Profile
    await supabase.from('project_business_profiles').update({ is_current: false }).eq('project_id', id);
    await supabase.from('project_business_profiles').insert([{
      project_id: id,
      what_the_company_does: auditData.business_understanding.what_the_company_does,
      products_or_services: auditData.business_understanding.products_or_services,
      value_proposition: auditData.business_understanding.value_proposition,
      business_model: auditData.business_understanding.business_model,
      industry: auditData.business_understanding.industry,
      confidence: auditData.business_understanding.confidence,
      is_current: true
    }]);

    // 3. Audience Profile
    await supabase.from('project_audience_profiles').update({ is_current: false }).eq('project_id', id);
    await supabase.from('project_audience_profiles').insert([{
      project_id: id,
      primary_audience: auditData.target_audience.primary_audience,
      audience_type: auditData.target_audience.audience_type,
      audience_intent: auditData.target_audience.audience_intent,
      pain_points: auditData.target_audience.pain_points,
      desired_outcomes: auditData.target_audience.desired_outcomes,
      level_of_awareness: auditData.target_audience.level_of_awareness,
      confidence: auditData.target_audience.confidence,
      is_current: true
    }]);

    // 4. Website Purpose
    await supabase.from('project_website_purposes').update({ is_current: false }).eq('project_id', id);
    await supabase.from('project_website_purposes').insert([{
      project_id: id,
      main_goal: auditData.website_purpose.main_goal,
      secondary_goals: auditData.website_purpose.secondary_goals,
      conversion_actions: auditData.website_purpose.conversion_actions,
      conversion_type: auditData.website_purpose.conversion_type,
      funnel_complexity: auditData.website_purpose.funnel_complexity,
      confidence: auditData.website_purpose.confidence,
      is_current: true
    }]);

    // 5. Executive Summary
    await supabase.from('project_executive_summaries').update({ is_current: false }).eq('project_id', id);
    await supabase.from('project_executive_summaries').insert([{
      project_id: id,
      summary_title: auditData.executive_summary.summary_title,
      executive_summary: auditData.executive_summary.executive_summary,
      main_problem: auditData.executive_summary.main_problem,
      main_opportunity: auditData.executive_summary.main_opportunity,
      confidence: auditData.executive_summary.confidence,
      is_current: true
    }]);

    // 6. Scores
    const { data: scoreRecord } = await supabase.from('project_scores').insert([{
      project_id: id,
      overall_score: auditData.scores.overall,
      is_current: true
    }]).select().single();

    if (scoreRecord) {
      await supabase.from('project_score_items').insert([
        { project_score_id: scoreRecord.id, category: 'ux', score: auditData.scores.ux },
        { project_score_id: scoreRecord.id, category: 'ui', score: auditData.scores.ui },
        { project_score_id: scoreRecord.id, category: 'seo', score: auditData.scores.seo },
        { project_score_id: scoreRecord.id, category: 'cro', score: auditData.scores.cro },
        { project_score_id: scoreRecord.id, category: 'copy', score: auditData.scores.copy }
      ]);
    }

    // 7. Audit Findings (Critical Issues)
    if (auditData.critical_issues.length > 0) {
      const findings = auditData.critical_issues.map(issue => ({
        project_id: id,
        category: 'ux',
        issue_title: 'Critical Issue',
        issue_description: issue,
        why_it_matters: 'Affects conversion and user trust',
        impact_level: 'high',
        status: 'active'
      }));
      await supabase.from('audit_findings').insert(findings);
    }

    // 8. Blueprint Pages & Sections
    if (auditData.blueprint) {
      await supabase.from('blueprint_pages').update({ is_current: false }).eq('project_id', id);
      
      for (const page of auditData.blueprint.page_structures) {
        const { data: bpPage } = await supabase.from('blueprint_pages').insert([{
          project_id: id,
          page_name: page.page,
          page_slug: page.page.toLowerCase().replace(/\s+/g, '-'),
          is_current: true
        }]).select().single();

        if (bpPage && page.sections.length > 0) {
          const sections = page.sections.map((s, idx) => ({
            blueprint_page_id: bpPage.id,
            section_name: s,
            section_order: idx + 1,
            purpose: `Strategic section for ${page.page}`
          }));
          await supabase.from('blueprint_sections').insert(sections);
        }
      }
    }

    // 9. Stitch Prompts
    if (auditData.stitch_prompts && auditData.stitch_prompts.length > 0) {
      await supabase.from('stitch_prompts').update({ is_current: false }).eq('project_id', id);
      const prompts = auditData.stitch_prompts.map(p => ({
        project_id: id,
        page_name: p.page_name,
        prompt_text: p.prompt_text || p.prompt || '',
        sections: p.sections,
        design_style: p.design_style,
        conversion_goal: p.conversion_goal,
        is_current: true
      }));
      await supabase.from('stitch_prompts').insert(prompts);
    }
  },

  savePreviewUrlToProject: async (id: string, previewUrl: string): Promise<void> => {
    await projectStore.updateProject(id, { preview_url: previewUrl, status: 'preview_ready' });
  },

  saveAnalysisLog: async (projectId: string, steps: AnalysisStep[]): Promise<void> => {
    const { data: { session } } = await supabase.auth.getSession();
    
    const { data: analysisSession, error: sessionError } = await supabase
      .from('analysis_sessions')
      .insert([{
        project_id: projectId,
        started_by_user_id: session?.user.id,
        status: 'completed',
        started_at: new Date().toISOString(),
        completed_at: new Date().toISOString()
      }])
      .select()
      .single();

    if (sessionError) throw sessionError;

    const dbSteps = steps.map((step, index) => ({
      analysis_session_id: analysisSession.id,
      step_number: index + 1,
      step_key: `step_${step.id}`,
      title: step.title,
      description: step.description,
      status: step.status,
      finding_text: step.finding || null,
      started_at: step.timestamp || new Date().toISOString(),
      completed_at: step.status === 'completed' ? (step.timestamp || new Date().toISOString()) : null
    }));

    const { error } = await supabase.from('analysis_steps').insert(dbSteps);
    if (error) throw error;
  },
  
  updateProjectNotes: async (projectId: string, content: string): Promise<void> => {
    const { data: { session } } = await supabase.auth.getSession();
    await supabase.from('project_notes').insert([{
      project_id: projectId,
      created_by_user_id: session?.user.id,
      content: content
    }]);
  },

  generateProjectContent: async (projectId: string, pages: ContentPage[]): Promise<void> => {
    await supabase.from('content_pages').update({ is_current: false }).eq('project_id', projectId);
    
    for (const page of pages) {
      const { data: cpPage } = await supabase.from('content_pages').insert([{
        project_id: projectId,
        page_name: page.page_name,
        tone_of_voice: page.tone_of_voice,
        page_goal: page.page_goal,
        target_keyword: page.target_keyword,
        is_current: true
      }]).select().single();

      if (cpPage && page.sections.length > 0) {
        const sections = page.sections.map((s, idx) => ({
          content_page_id: cpPage.id,
          section_name: s.section_name,
          section_order: idx + 1,
          purpose: s.purpose,
          content_json: s.content
        }));
        await supabase.from('content_sections').insert(sections);
      }
    }
  },

  regenerateSectionContent: async (projectId: string, pageName: string, sectionName: string, newContent: any): Promise<void> => {
    // Find the current content page
    const { data: page } = await supabase
      .from('content_pages')
      .select('id')
      .eq('project_id', projectId)
      .eq('page_name', pageName)
      .eq('is_current', true)
      .single();

    if (!page) throw new Error('Content page not found');

    // Update the section
    const { error } = await supabase
      .from('content_sections')
      .update({ content_json: newContent, updated_at: new Date().toISOString() })
      .eq('content_page_id', page.id)
      .eq('section_name', sectionName);

    if (error) throw error;
  },

  updateContentField: async (projectId: string, pageName: string, sectionName: string, fieldName: string, value: any): Promise<void> => {
    // Get current section content
    const { data: page } = await supabase
      .from('content_pages')
      .select('id')
      .eq('project_id', projectId)
      .eq('page_name', pageName)
      .eq('is_current', true)
      .single();

    if (!page) throw new Error('Content page not found');

    const { data: section } = await supabase
      .from('content_sections')
      .select('id, content_json')
      .eq('content_page_id', page.id)
      .eq('section_name', sectionName)
      .single();

    if (!section) throw new Error('Content section not found');

    const updatedContent = { ...section.content_json, [fieldName]: value };

    await supabase
      .from('content_sections')
      .update({ content_json: updatedContent, is_edited: true, updated_at: new Date().toISOString() })
      .eq('id', section.id);
  }
};


