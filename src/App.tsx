import React, { useState, useEffect } from 'react';
import InputEngine from './components/InputEngine';
import Dashboard from './components/Dashboard';
import ProjectsDashboard from './components/ProjectsDashboard';
import ClientsDashboard from './components/ClientsDashboard';
import ClientDetailView from './components/ClientDetailView';
import LiveAnalysis from './components/LiveAnalysis';
import AIControls from './components/AIControls';
import { AnalysisDepth } from './types';
import { projectStore } from './lib/projectStore';
import { clientStore } from './lib/clientStore';
import { FolderKanban, Users, Cpu, LogOut } from 'lucide-react';
import { auth, loginWithGoogle, logout } from './lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';

type AppView = 'projects' | 'clients' | 'new_project' | 'live_analysis' | 'project_detail' | 'ai_controls' | 'client_detail';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [currentView, setCurrentView] = useState<AppView>('projects');
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [activeClientId, setActiveClientId] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleStartAnalysis = async (url: string, depth: AnalysisDepth, niche: string, audience: string, clientId?: string) => {
    // 1. Create project
    const projectData: any = {
      project_name: new URL(url).hostname,
      website_url: url,
      company_name: new URL(url).hostname,
      niche: niche || 'Unspecified',
      target_audience: audience || 'Unspecified',
      analysis_depth: depth,
    };
    
    if (clientId) {
      projectData.client_id = clientId;
    }

    const newProject = await projectStore.createProject(projectData);

    if (clientId) {
      // Link project to client in clientStore
      await clientStore.linkProjectToClient(clientId, newProject.id);
    }

    // 2. Update status and set active project
    await projectStore.updateProjectStatus(newProject.id, 'analyzing');
    setActiveProjectId(newProject.id);
    
    // 3. Transition to live analysis screen
    setCurrentView('live_analysis');
  };

  const handleAnalysisComplete = async (auditData: any) => {
    if (!activeProjectId) return;
    
    // Save final audit data
    await projectStore.saveAnalysisResultsToProject(activeProjectId, auditData);
    
    // Transition to project detail
    setCurrentView('project_detail');
  };

  const handleOpenProject = (id: string) => {
    setActiveProjectId(id);
    setCurrentView('project_detail');
  };

  const handleOpenClient = (id: string) => {
    setActiveClientId(id);
    setCurrentView('client_detail');
  };

  const handleBackToProjects = () => {
    setActiveProjectId(null);
    setCurrentView('projects');
  };

  const handleBackToClients = () => {
    setActiveClientId(null);
    setCurrentView('clients');
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-app flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-app flex items-center justify-center p-4">
        <div className="bg-surface border border-border-default rounded-2xl p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center mx-auto mb-6">
            <FolderKanban className="w-8 h-8 text-accent" />
          </div>
          <h1 className="text-2xl font-bold text-content-primary mb-2">Welcome to AuditOS</h1>
          <p className="text-content-secondary mb-8">Sign in to manage your projects and clients.</p>
          <button
            onClick={loginWithGoogle}
            className="w-full py-3 px-4 bg-accent text-app font-medium rounded-xl hover:bg-accent/90 transition-colors"
          >
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  if (currentView === 'ai_controls') {
    return <AIControls onBack={handleBackToProjects} />;
  }

  if (currentView === 'live_analysis' && activeProjectId) {
    return <LiveAnalysis projectId={activeProjectId} onComplete={handleAnalysisComplete} />;
  }

  if (currentView === 'project_detail' && activeProjectId) {
    return <Dashboard projectId={activeProjectId} onBack={handleBackToProjects} />;
  }

  if (currentView === 'client_detail' && activeClientId) {
    return <ClientDetailView clientId={activeClientId} onBack={handleBackToClients} onOpenProject={handleOpenProject} />;
  }

  if (currentView === 'new_project') {
    return <InputEngine onStartAnalysis={handleStartAnalysis} onCancel={handleBackToProjects} />;
  }

  return (
    <div className="min-h-screen bg-app flex flex-col">
      {/* Global Top Navigation */}
      <header className="bg-surface border-b border-border-default sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2 text-content-primary font-bold text-lg">
              <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
                <FolderKanban className="w-5 h-5 text-app" />
              </div>
              AuditOS
            </div>
            
            <nav className="flex items-center gap-1">
              <button
                onClick={() => setCurrentView('projects')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                  currentView === 'projects' 
                    ? 'bg-surface-2 text-content-primary' 
                    : 'text-content-secondary hover:text-content-primary hover:bg-surface-2/50'
                }`}
              >
                <FolderKanban className="w-4 h-4" />
                Projects
              </button>
              <button
                onClick={() => setCurrentView('clients')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                  currentView === 'clients' 
                    ? 'bg-surface-2 text-content-primary' 
                    : 'text-content-secondary hover:text-content-primary hover:bg-surface-2/50'
                }`}
              >
                <Users className="w-4 h-4" />
                Clients
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setCurrentView('ai_controls')}
              className="inline-flex items-center gap-2 px-4 py-2 bg-surface border border-border-default text-content-secondary text-sm font-medium rounded-xl hover:bg-surface-2 transition-colors"
            >
              <Cpu className="w-4 h-4 text-accent" />
              AI Controls
            </button>
            <div className="w-px h-6 bg-border-default mx-2"></div>
            <button
              onClick={logout}
              className="inline-flex items-center gap-2 px-4 py-2 text-content-secondary text-sm font-medium rounded-xl hover:bg-surface-2 transition-colors"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {currentView === 'projects' && (
          <ProjectsDashboard 
            onNewProject={() => setCurrentView('new_project')} 
            onOpenProject={handleOpenProject} 
          />
        )}
        {currentView === 'clients' && (
          <ClientsDashboard 
            onOpenClient={handleOpenClient} 
          />
        )}
      </main>
    </div>
  );
}


