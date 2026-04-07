import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Project, AuditData } from '../types';
import { projectStore } from '../lib/storage';
import { useProjects, useClients, useProjectAudit, useProjectAnalysisLog } from '../hooks/useDatabase';
import ReportTab from './tabs/ReportTab';
import BusinessAudienceTab from './tabs/BusinessAudienceTab';
import ScoresAnalysis from './ScoresAnalysis';
import AuditFindingsDetail from './AuditFindingsDetail';
import BlueprintEngine from './BlueprintEngine';
import ContentCreator from './ContentCreator';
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
  const { data: auditData, loading: auditLoading } = useProjectAudit(projectId);
  const { log: analysisLog, loading: logLoading } = useProjectAnalysisLog(projectId);

  if (projectsLoading || clientsLoading || auditLoading || logLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-app">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
      </div>
    );
  }

  const project = projects.find(p => p.id === projectId);
  const client = project?.client_id ? clients.find(c => c.id === project.client_id) : null;

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-app text-text-secondary">
        Project not found.
      </div>
    );
  }

  const effectiveAuditData = (auditData && Object.keys(auditData).length > 0) 
    ? (auditData as AuditData) 
    : project.audit_data;

  const navItems = [
    { id: 'business', label: 'Business', icon: 'business_center' },
    { id: 'report', label: 'Report', icon: 'analytics' },
    { id: 'scores', label: 'Scores', icon: 'speed' },
    { id: 'improvements', label: 'Improvements', icon: 'auto_fix_high' },
    { id: 'blueprint', label: 'Blueprint', icon: 'architecture' },
    { id: 'content', label: 'Content', icon: 'description' },
    { id: 'stitch', label: 'Stitch', icon: 'layers' },
    { id: 'preview', label: 'Preview', icon: 'visibility' },
    { id: 'notes', label: 'Notes', icon: 'history' },
    { id: 'analysis_log', label: 'Log', icon: 'rebase_edit' },
  ] as const;

  const renderContent = () => {
    switch (activeTab) {
      case 'report': return <ReportTab data={effectiveAuditData!} />;
      case 'business': return <BusinessAudienceTab data={effectiveAuditData!} />;
      case 'scores': return <ScoresAnalysis data={effectiveAuditData!} />;
      case 'improvements': return <AuditFindingsDetail data={effectiveAuditData!} />;
      case 'blueprint': return <BlueprintEngine data={effectiveAuditData!} />;
      case 'content': return <ContentCreator project={project} onUpdateProject={(u) => projectStore.updateProject(projectId, u)} />;
      case 'stitch': return <StitchTab data={effectiveAuditData!} onUpdateData={(d) => projectStore.saveAnalysisResultsToProject(projectId, d)} />;
      case 'preview': return <PreviewTab data={effectiveAuditData!} url={project.website_url} deployedUrl={project.preview_url} onDeploy={(u) => projectStore.savePreviewUrlToProject(projectId, u)} />;
      case 'notes': return <NotesTab notes={project.notes} onUpdateNotes={(n) => projectStore.updateProject(projectId, { notes: n })} />;
      case 'analysis_log': return <AnalysisLogTab log={analysisLog || project.analysis_log || []} />;
      default: return null;
    }
  };

  return (
    <div className="bg-app text-text-primary min-h-screen">
      {/* TopAppBar */}
      <header className="bg-app/80 backdrop-blur-xl border-b border-white/5 fixed top-0 w-full z-50 flex justify-between items-center px-6 h-16">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="text-text-secondary hover:text-accent transition-colors duration-200 active:scale-95 flex items-center"
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <span className="text-xl font-black text-white tracking-tighter">Reweb AI</span>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-bold text-white">{client?.company_name || 'Individual Project'}</p>
            <p className="text-[10px] text-text-tertiary">Active Workspace</p>
          </div>
          <div className="w-10 h-10 rounded-full border border-accent/20 overflow-hidden bg-surface-2">
             <img alt="User profile" className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuA0WfRnJotmHX6aV0i51TDnJc953mAuH_3jdKieYI5MrDcymd6VkLxdHRslA3Ok_K2gll0s1KeS2is4Ox5MhlueZkFqa80tW0NxIcf6PKNrhjKhBAqXLuHY4EDDl78pKOSqZp2ygVqh1N-04n5RNUjZWmDcp7uwFHrzJjVlM2EyGidvriFfZymh57TuUtystMID5mkrrAFxKhpNadTvM6n-na-hmvF9L7b4ks_RtyA7oAj8SXXBzHZA6CmiBYZV0SJ1yPvc74827rY"/>
          </div>
        </div>
      </header>

      <div className="flex pt-16 min-h-screen">
        {/* Sidebar */}
        <aside className="hidden md:flex flex-col p-6 space-y-2 bg-surface h-full w-80 fixed left-0 border-r border-border-default/20">
          <div className="mb-8 pl-4">
            <h3 className="text-lg font-bold text-white truncate">{project.project_name}</h3>
            <p className="text-text-tertiary text-sm">Project Detail View</p>
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-300 ${
                  activeTab === item.id 
                    ? 'bg-accent/10 text-accent border-l-4 border-accent' 
                    : 'text-text-secondary hover:bg-surface-2'
                }`}
              >
                <span className={`material-symbols-outlined ${activeTab === item.id ? '' : 'opacity-60'}`} style={{ fontVariationSettings: activeTab === item.id ? "'FILL' 1" : "" }}>
                  {item.icon}
                </span>
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 md:ml-80 pb-24 md:pb-8 px-4 md:px-10">
          <div className="py-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-accent font-bold text-xs uppercase tracking-widest mb-1">
                  <span className="w-2 h-2 rounded-full bg-accent animate-pulse"></span>
                  Active Project
                </div>
                <h1 className="text-3xl md:text-5xl font-black tracking-tighter text-white">
                  {navItems.find(i => i.id === activeTab)?.label}
                </h1>
              </div>
              <div className="flex gap-3">
                <button className="px-6 py-3 rounded-full bg-surface-2 text-white font-bold text-sm hover:brightness-125 transition-all border border-border-default/10">
                  Share View
                </button>
                <button className="px-6 py-3 rounded-full bg-accent text-white font-bold text-sm shadow-[0px_0px_20px_rgba(124,156,255,0.3)] hover:scale-105 active:scale-95 transition-all">
                  Generate Assets
                </button>
              </div>
            </div>
          </div>

          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {renderContent()}
          </div>
        </main>
      </div>

      {/* BottomNavBar (Mobile) */}
      <nav className="md:hidden bg-app/95 backdrop-blur-2xl border-t border-white/5 fixed bottom-0 w-full z-50 rounded-t-2xl flex justify-around items-center h-20 pb-4 px-4 shadow-[0px_-8px_24px_rgba(0,0,0,0.5)]">
        {navItems.slice(0, 4).map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center justify-center transition-transform active:scale-90 ${
              activeTab === item.id ? 'text-accent bg-accent/10 rounded-full py-1 px-4' : 'text-text-tertiary'
            }`}
          >
            <span className="material-symbols-outlined" style={{ fontVariationSettings: activeTab === item.id ? "'FILL' 1" : "" }}>
              {item.icon}
            </span>
            <span className="text-[10px] uppercase tracking-[0.05em] font-bold">{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
