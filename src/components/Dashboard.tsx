import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  FileText, 
  BarChart3, 
  TrendingUp, 
  Map, 
  Wand2, 
  MonitorPlay,
  LogOut,
  Briefcase,
  StickyNote,
  ArrowLeft,
  PenTool,
  Activity,
  Users
} from 'lucide-react';
import { Project, AuditData, Client } from '../types';
import { projectStore } from '../lib/projectStore';
import { useProjects, useClients } from '../hooks/useFirestore';
import ReportTab from './tabs/ReportTab';
import BusinessAudienceTab from './tabs/BusinessAudienceTab';
import ScoresTab from './tabs/ScoresTab';
import ImprovementsTab from './tabs/ImprovementsTab';
import BlueprintTab from './tabs/BlueprintTab';
import ContentTab from './tabs/ContentTab';
import StitchTab from './tabs/StitchTab';
import PreviewTab from './tabs/PreviewTab';
import NotesTab from './tabs/NotesTab';
import AnalysisLogTab from './tabs/AnalysisLogTab';

interface DashboardProps {
  projectId: string;
  onBack: () => void;
}

type TabId = 'report' | 'business' | 'scores' | 'improvements' | 'blueprint' | 'content' | 'stitch' | 'preview' | 'notes' | 'analysis_log';

export default function Dashboard({ projectId, onBack }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<TabId>('report');
  const { projects, loading: projectsLoading } = useProjects();
  const { clients, loading: clientsLoading } = useClients();

  if (projectsLoading || clientsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-app">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
      </div>
    );
  }

  const project = projects.find(p => p.id === projectId);
  const client = project?.client_id ? clients.find(c => c.id === project.client_id) : null;

  if (!project || !project.audit_data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-app">
        <div className="text-content-tertiary">Loading project data...</div>
      </div>
    );
  }

  const handleUpdateAuditData = async (newData: AuditData) => {
    await projectStore.saveAnalysisResultsToProject(projectId, newData);
  };

  const handleUpdateProject = async (updatedProject: Project) => {
    // The hook will automatically update the UI when the project changes in Firestore
    // We just need to trigger the update in the store if this function is meant to do that.
    // Assuming ContentTab handles its own updates or calls this with the full project.
    // If it just passes the updated project, we might need a specific update function in projectStore.
    // For now, we'll assume the child components handle the actual Firestore writes,
    // or we'd need a generic update method in projectStore.
    // Let's look at ContentTab to see what it does. It probably expects this to save.
    // Actually, looking at the previous code, it did: setProject(updatedProject);
    // Since we are using a hook, we don't need to manually set state.
    // But we DO need to save it to Firestore if the child component didn't.
    // Let's assume the child component expects the parent to save it.
    // We don't have a generic `updateProject` that takes a full project object in `projectStore` that we can easily use here without knowing what changed.
    // Wait, `projectStore.updateProject` takes `Partial<Project>`.
    await projectStore.updateProject(projectId, updatedProject);
  };

  const handleUpdateNotes = async (notes: string) => {
    await projectStore.updateProject(projectId, { notes });
  };

  const handleDeployPreview = async (url: string) => {
    await projectStore.savePreviewUrlToProject(projectId, url);
  };

  const navItems = [
    { id: 'report', label: 'Report', icon: FileText },
    { id: 'business', label: 'Business & Audience', icon: Briefcase },
    { id: 'scores', label: 'Scores', icon: BarChart3 },
    { id: 'improvements', label: 'Improvements', icon: TrendingUp },
    { id: 'blueprint', label: 'Blueprint', icon: Map },
    { id: 'content', label: 'Content', icon: PenTool },
    { id: 'stitch', label: 'Stitch Prompts', icon: Wand2 },
    { id: 'preview', label: 'Live Preview', icon: MonitorPlay },
    { id: 'notes', label: 'Notes', icon: StickyNote },
    { id: 'analysis_log', label: 'Analysis Log', icon: Activity },
  ] as const;

  const renderContent = () => {
    switch (activeTab) {
      case 'report':
        return <ReportTab data={project.audit_data!} />;
      case 'business':
        return <BusinessAudienceTab data={project.audit_data!} />;
      case 'scores':
        return <ScoresTab data={project.audit_data!} />;
      case 'improvements':
        return <ImprovementsTab data={project.audit_data!} />;
      case 'blueprint':
        return <BlueprintTab data={project.audit_data!} />;
      case 'content':
        return <ContentTab project={project} onUpdateProject={handleUpdateProject} />;
      case 'stitch':
        return <StitchTab data={project.audit_data!} onUpdateData={handleUpdateAuditData} />;
      case 'preview':
        return <PreviewTab data={project.audit_data!} url={project.website_url} onDeploy={handleDeployPreview} deployedUrl={project.preview_url} />;
      case 'notes':
        return <NotesTab notes={project.notes} onUpdateNotes={handleUpdateNotes} />;
      case 'analysis_log':
        return <AnalysisLogTab log={project.analysis_log} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-app flex">
      {/* Sidebar */}
      <aside className="w-64 bg-surface border-r border-border-default flex flex-col fixed h-full z-10">
        <div className="p-6 border-b border-border-subtle">
          <button 
            onClick={onBack}
            className="flex items-center gap-2 text-content-tertiary hover:text-content-primary transition-colors text-sm font-medium mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Projects
          </button>
          <div className="flex items-center gap-3 text-accent font-bold text-lg">
            <LayoutDashboard className="w-6 h-6" />
            <span>Audit Platform</span>
          </div>
          <div className="mt-4 text-xs text-content-tertiary truncate" title={project.website_url}>
            Analyzing: <span className="font-medium text-content-primary">{project.project_name}</span>
          </div>
          {client && (
            <div className="mt-2 text-xs flex items-center gap-1.5 text-content-secondary bg-surface-2 px-2 py-1.5 rounded-lg border border-border-default truncate">
              <Users className="w-3.5 h-3.5 text-content-tertiary flex-shrink-0" />
              <span className="truncate" title={client.company_name}>{client.company_name}</span>
            </div>
          )}
        </div>
        
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive 
                    ? 'bg-accent/10 text-accent' 
                    : 'text-content-secondary hover:bg-surface-2 hover:text-content-primary'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-accent' : 'text-content-muted'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-8 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-content-primary">
            {navItems.find(i => i.id === activeTab)?.label}
          </h1>
        </div>
        <div className="bg-surface rounded-2xl shadow-sm border border-border-subtle p-8 min-h-[calc(100vh-8rem)]">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}
