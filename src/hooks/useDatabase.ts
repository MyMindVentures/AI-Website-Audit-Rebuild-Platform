import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Project, Client, AuditData, AuditScores, Blueprint, AnalysisStep } from '../types';

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Get initial data and set up subscription
    let isMounted = true;

    async function fetchProjects() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session?.user) {
          if (isMounted) {
            setProjects([]);
            setLoading(false);
          }
          return;
        }

        const { data, error } = await supabase
          .from('projects')
          .select('*')
          .eq('owner_user_id', session.user.id)
          .order('created_at', { ascending: false });

        if (error) throw error;

        if (isMounted) {
          // Map database owner_user_id to interface userId
          const mappedData = (data || []).map(p => ({
            ...p,
            userId: p.owner_user_id
          })) as Project[];
          
          setProjects(mappedData);
          setLoading(false);
        }
      } catch (err: any) {
        console.error('Error fetching projects:', err);
        if (isMounted) {
          setError(err.message);
          setLoading(false);
        }
      }
    }

    fetchProjects();

    // Subscribe to changes
    const channel = supabase
      .channel('projects_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'projects'
        },
        () => {
          fetchProjects(); // Re-fetch on any change for simplicity
        }
      )
      .subscribe();

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
    };
  }, []);

  return { projects, loading, error };
}

export function useClients() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchClients() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session?.user) {
          if (isMounted) {
            setClients([]);
            setLoading(false);
          }
          return;
        }

        const { data, error } = await supabase
          .from('clients')
          .select('*')
          .eq('owner_user_id', session.user.id)
          .order('created_at', { ascending: false });

        if (error) throw error;

        if (isMounted) {
          // Map database owner_user_id to interface userId
          const mappedData = (data || []).map(c => ({
            ...c,
            userId: c.owner_user_id
          })) as Client[];
          
          setClients(mappedData);
          setLoading(false);
        }
      } catch (err: any) {
        console.error('Error fetching clients:', err);
        if (isMounted) {
          setError(err.message);
          setLoading(false);
        }
      }
    }

    fetchClients();

    const channel = supabase
      .channel('clients_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'clients'
        },
        () => {
          fetchClients();
        }
      )
      .subscribe();

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
    };
  }, []);

  return { clients, loading, error };
}

export function useClientProjects(clientId?: string) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!clientId) {
      setProjects([]);
      setLoading(false);
      return;
    }

    let isMounted = true;

    async function fetchClientProjects() {
      try {
        const { data, error } = await supabase
          .from('projects')
          .select('*')
          .eq('client_id', clientId)
          .order('created_at', { ascending: false });

        if (error) throw error;

        if (isMounted) {
          const mappedData = (data || []).map(p => ({
            ...p,
            userId: p.owner_user_id
          })) as Project[];
          
          setProjects(mappedData);
          setLoading(false);
        }
      } catch (err: any) {
        console.error('Error fetching client projects:', err);
        if (isMounted) {
          setError(err.message);
          setLoading(false);
        }
      }
    }

    fetchClientProjects();

    const channel = supabase
      .channel(`client_projects_${clientId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'projects',
          filter: `client_id=eq.${clientId}`
        },
        () => {
          fetchClientProjects();
        }
      )
      .subscribe();

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
    };
  }, [clientId]);

  return { projects, loading, error };
}

export function useProjectAudit(projectId?: string) {
  const [data, setData] = useState<Partial<AuditData>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!projectId) return;

    async function fetchAuditData() {
      try {
        const [
          business,
          audience,
          purpose,
          summary,
          scoresRecord,
          findings,
          blueprintPages,
          prompts
        ] = await Promise.all([
          supabase.from('project_business_profiles').select('*').eq('project_id', projectId).eq('is_current', true).maybeSingle(),
          supabase.from('project_audience_profiles').select('*').eq('project_id', projectId).eq('is_current', true).maybeSingle(),
          supabase.from('project_website_purposes').select('*').eq('project_id', projectId).eq('is_current', true).maybeSingle(),
          supabase.from('project_executive_summaries').select('*').eq('project_id', projectId).eq('is_current', true).maybeSingle(),
          supabase.from('project_scores').select('*, project_score_items(*)').eq('project_id', projectId).eq('is_current', true).maybeSingle(),
          supabase.from('audit_findings').select('*').eq('project_id', projectId).eq('status', 'active'),
          supabase.from('blueprint_pages').select('*, blueprint_sections(*)').eq('project_id', projectId).eq('is_current', true),
          supabase.from('stitch_prompts').select('*, stitch_generations(*)').eq('project_id', projectId).eq('is_current', true)
        ]);

        const auditScores: AuditScores | undefined = scoresRecord.data ? {
          overall: scoresRecord.data.overall_score,
          ux: scoresRecord.data.project_score_items?.find((i: any) => i.category === 'ux')?.score || 0,
          ui: scoresRecord.data.project_score_items?.find((i: any) => i.category === 'ui')?.score || 0,
          seo: scoresRecord.data.project_score_items?.find((i: any) => i.category === 'seo')?.score || 0,
          cro: scoresRecord.data.project_score_items?.find((i: any) => i.category === 'cro')?.score || 0,
          copy: scoresRecord.data.project_score_items?.find((i: any) => i.category === 'copy')?.score || 0,
        } : undefined;

        const blueprint: Blueprint | undefined = blueprintPages.data && blueprintPages.data.length > 0 ? {
          sitemap: blueprintPages.data.map((p: any) => ({ name: p.page_name, path: p.page_slug, status: 'needs_rebuild' })),
          page_structures: blueprintPages.data.map((p: any) => ({
            page: p.page_name,
            sections: p.blueprint_sections?.sort((a: any, b: any) => a.section_order - b.section_order).map((s: any) => s.section_name) || []
          }))
        } : undefined;

        const mappedPrompts = prompts.data?.map((p: any) => {
          const latestGen = p.stitch_generations?.sort((a: any, b: any) => 
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0];
          
          return {
            ...p,
            status: latestGen?.status || 'pending',
            preview_url: latestGen?.preview_asset_url || p.preview_url
          };
        }) || [];

        setData({
          business_understanding: business.data || undefined,
          target_audience: audience.data || undefined,
          website_purpose: purpose.data || undefined,
          executive_summary: summary.data || undefined,
          scores: auditScores,
          critical_issues: findings.data?.map((f: any) => f.issue_description) || [],
          blueprint: blueprint,
          stitch_prompts: mappedPrompts
        });
      } catch (err) {
        console.error('Error fetching audit data:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchAuditData();
  }, [projectId]);

  return { data, loading };
}

export function useProjectAnalysisLog(projectId?: string) {
  const [log, setLog] = useState<AnalysisStep[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!projectId) return;

    async function fetchLog() {
      const { data } = await supabase
        .from('analysis_sessions')
        .select('*, analysis_steps(*)')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (data?.analysis_steps) {
        const steps = data.analysis_steps
          .sort((a: any, b: any) => a.step_number - b.step_number)
          .map((s: any) => ({
            id: s.step_number,
            title: s.title,
            description: s.description,
            status: s.status,
            finding: s.finding_text,
            timestamp: s.started_at
          }));
        setLog(steps);
      }
      setLoading(false);
    }

    fetchLog();
  }, [projectId]);

  return { log, loading };
}
