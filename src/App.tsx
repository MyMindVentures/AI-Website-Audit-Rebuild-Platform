import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import InputEngine from './components/InputEngine';
import Dashboard from './components/Dashboard';
import ProjectsDashboard from './components/ProjectsDashboard';
import ClientsDashboard from './components/ClientsDashboard';
import ClientDetailView from './components/ClientDetailView';
import LiveAnalysis from './components/LiveAnalysis';
import AIControls from './components/AIControls';
import ProspectingTool from './components/ProspectingTool';
import APIKeysManagement from './components/APIKeysManagement';
import LeadsArchive from './components/LeadsArchive';
import EnterprisePulseDashboard from './components/EnterprisePulseDashboard';
import ClientPortfolioHub from './components/ClientPortfolioHub';
import AuthScreen from './components/Auth/AuthScreen';
import { AnalysisDepth, Client } from './types';
import { projectStore, clientStore } from './lib/storage';
import { supabase } from './lib/supabase';
import { User } from '@supabase/supabase-js';

const loginWithGoogle = async () => {
  await supabase.auth.signInWithOAuth({ provider: 'google' });
}

const loginWithEmail = async (email: string, password: string) => {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
};

const signUpWithEmail = async (email: string, password: string) => {
  const { error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;
};

const logout = async () => {
  await supabase.auth.signOut();
};

type AppView =
  | 'pulse'
  | 'projects'
  | 'clients'
  | 'new_project'
  | 'live_analysis'
  | 'project_detail'
  | 'ai_controls'
  | 'client_detail'
  | 'client_portfolio'
  | 'prospecting'
  | 'api_keys'
  | 'leads_archive';

const FULLSCREEN_VIEWS: AppView[] = ['live_analysis', 'project_detail', 'new_project', 'ai_controls', 'client_detail', 'client_portfolio', 'prospecting', 'api_keys', 'leads_archive'];

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [currentView, setCurrentView] = useState<AppView>('pulse');
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [activeClientId, setActiveClientId] = useState<string | null>(null);
  const [clients, setClients] = useState<Client[]>([]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleStartAnalysis = async (url: string, depth: AnalysisDepth = 'Quick', niche = '', audience = '', clientId?: string) => {
    const projectData: any = {
      project_name: new URL(url).hostname,
      website_url: url,
      company_name: new URL(url).hostname,
      niche: niche || 'Unspecified',
      target_audience: audience || 'Unspecified',
      analysis_depth: depth,
    };

    if (clientId) projectData.client_id = clientId;

    const newProject = await projectStore.createProject(projectData);

    if (clientId) {
      await clientStore.linkProjectToClient(clientId, newProject.id);
    }

    await projectStore.updateProjectStatus(newProject.id, 'analyzing');
    setActiveProjectId(newProject.id);
    setCurrentView('live_analysis');
  };

  const handleAnalysisComplete = async (auditData: any) => {
    if (!activeProjectId) return;
    await projectStore.saveAnalysisResultsToProject(activeProjectId, auditData);
    setCurrentView('project_detail');
  };

  const handleOpenProject = (id: string) => {
    setActiveProjectId(id);
    setCurrentView('project_detail');
  };

  const handleOpenClient = (id: string) => {
    if (id === 'list') {
      setCurrentView('clients');
      return;
    }
    setActiveClientId(id);
    setCurrentView('client_detail');
  };

  const handleOpenClientPortfolio = (id: string) => {
    setActiveClientId(id);
    setCurrentView('client_portfolio');
  };

  const handleBackToPulse = () => {
    setCurrentView('pulse');
  };

  const handleBackToProjects = () => {
    setActiveProjectId(null);
    setCurrentView('projects');
  };

  const handleBackToClients = () => {
    setActiveClientId(null);
    setCurrentView('clients');
  };

  const viewVariants = {
    initial: { opacity: 0, scale: 0.98 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 1.02 },
  };

  // ─── Loading State ───────────────────────────────────────────────────────────
  if (authLoading) {
    return (
      <div className="min-h-screen bg-app flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center animate-pulse">
            <span className="material-symbols-outlined text-accent text-3xl">bolt</span>
          </div>
          <p className="text-text-muted text-xs uppercase tracking-widest font-bold">Synchronizing Agency OS...</p>
        </div>
      </div>
    );
  }

  // ─── Login Screen ────────────────────────────────────────────────────────────
  if (!user) {
    return (
      <AuthScreen 
        onLoginGoogle={loginWithGoogle} 
        onLoginEmail={loginWithEmail}
        onSignUpEmail={signUpWithEmail}
      />
    );
  }

  // ─── View Renderer ───────────────────────────────────────────────────────────
  const renderCurrentView = () => {
    switch (currentView) {
      case 'pulse':
        return (
          <motion.div key="pulse" {...viewVariants} className="w-full h-full">
            <EnterprisePulseDashboard 
               onNewProject={() => setCurrentView('new_project')} 
               onOpenProject={handleOpenProject} 
               onOpenClient={handleOpenClient} 
            />
          </motion.div>
        );
      case 'ai_controls':
        return (
          <motion.div key="ai_controls" {...viewVariants} className="w-full h-full">
            <AIControls onBack={handleBackToPulse} />
          </motion.div>
        );
      case 'live_analysis':
        return activeProjectId ? (
          <motion.div key="live_analysis" {...viewVariants} className="w-full h-full">
            <LiveAnalysis projectId={activeProjectId} onComplete={handleAnalysisComplete} />
          </motion.div>
        ) : null;
      case 'project_detail':
        return activeProjectId ? (
          <motion.div key="project_detail" {...viewVariants} className="w-full h-full">
            <Dashboard projectId={activeProjectId} onBack={handleBackToProjects} />
          </motion.div>
        ) : null;
      case 'client_detail':
        return activeClientId ? (
          <motion.div key="client_detail" {...viewVariants} className="w-full h-full">
            <ClientDetailView clientId={activeClientId} onBack={handleBackToClients} onOpenProject={handleOpenProject} />
          </motion.div>
        ) : null;
      case 'client_portfolio':
        const activeClient = clients.find(c => c.id === activeClientId);
        return activeClientId && activeClient ? (
          <motion.div key="client_portfolio" {...viewVariants} className="w-full h-full">
            <ClientPortfolioHub client={activeClient} onOpenProject={handleOpenProject} onBack={() => handleOpenClient(activeClientId)} />
          </motion.div>
        ) : null;
      case 'new_project':
        return (
          <motion.div key="new_project" {...viewVariants} className="w-full h-full">
            <InputEngine onStartAnalysis={handleStartAnalysis} onCancel={handleBackToPulse} />
          </motion.div>
        );
      case 'prospecting':
        return (
          <motion.div key="prospecting" {...viewVariants} className="w-full h-full">
            <ProspectingTool
              onBack={handleBackToPulse}
              onStartAnalysis={(url) => handleStartAnalysis(url)}
            />
          </motion.div>
        );
      case 'api_keys':
        return (
          <motion.div key="api_keys" {...viewVariants} className="w-full h-full">
            <APIKeysManagement onBack={handleBackToPulse} />
          </motion.div>
        );
      case 'leads_archive':
        return (
          <motion.div key="leads_archive" {...viewVariants} className="w-full h-full">
            <LeadsArchive 
              onBack={handleBackToPulse} 
              onAnalyze={(url) => handleStartAnalysis(url)} 
            />
          </motion.div>
        );
      case 'projects':
        return (
          <motion.div key="projects" {...viewVariants} className="w-full h-full">
            <ProjectsDashboard onNewProject={() => setCurrentView('new_project')} onOpenProject={handleOpenProject} />
          </motion.div>
        );
      case 'clients':
        return (
          <motion.div key="clients" {...viewVariants} className="w-full h-full">
            <ClientsDashboard onOpenClient={handleOpenClient} />
          </motion.div>
        );
      default:
        return null;
    }
  };

  // Fullscreen views (no shared nav/header)
  if (FULLSCREEN_VIEWS.includes(currentView)) {
    return (
      <AnimatePresence mode="wait">
        {renderCurrentView()}
      </AnimatePresence>
    );
  }

  // ─── Shell with TopNav ──────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-app flex flex-col selection:bg-accent/30 selection:text-white">
      {/* Premium TopAppBar */}
      <motion.header
        initial={{ y: -64, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-app/70 border-b border-white/5 sticky top-0 z-50 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.4)]"
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-10">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center shadow-[0_0_15px_rgba(124,156,255,0.1)]">
                <span className="material-symbols-outlined text-accent" style={{ fontVariationSettings: "'FILL' 1" }}>bolt</span>
              </div>
              <span className="font-headline font-black text-xl text-white tracking-tight uppercase tabular-nums">Reweb AI</span>
            </div>

            {/* Main Nav */}
            <nav className="hidden md:flex items-center gap-1">
              {[
                { id: 'pulse' as AppView, label: 'Pulse', icon: 'insights' },
                { id: 'projects' as AppView, label: 'Nodes', icon: 'hub' },
                { id: 'clients' as AppView, label: 'Partners', icon: 'corporate_fare' },
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => setCurrentView(item.id)}
                  className={`relative px-4 py-2 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all duration-200 flex items-center gap-2 ${
                    currentView === item.id
                      ? 'text-accent'
                      : 'text-text-muted hover:text-white hover:bg-white/5'
                  }`}
                >
                  {currentView === item.id && (
                    <motion.div layoutId="nav-indicator" className="absolute inset-0 bg-accent/10 border border-accent/20 rounded-xl" />
                  )}
                  <span className="material-symbols-outlined text-sm relative z-10" style={currentView === item.id ? { fontVariationSettings: "'FILL' 1" } : {}}>{item.icon}</span>
                  <span className="relative z-10">{item.label}</span>
                </button>
              ))}
            </nav>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <div className="hidden lg:flex items-center gap-1 border-r border-white/5 pr-2 mr-2">
               <NavIconBtn icon="radar" onClick={() => setCurrentView('prospecting')} active={currentView === 'prospecting'} />
               <NavIconBtn icon="psychology" onClick={() => setCurrentView('ai_controls')} active={currentView === 'ai_controls'} />
               <NavIconBtn icon="vpn_key" onClick={() => setCurrentView('api_keys')} active={currentView === 'api_keys'} />
               <NavIconBtn icon="archive" onClick={() => setCurrentView('leads_archive')} active={currentView === 'leads_archive'} />
            </div>
            
            <div className="w-9 h-9 rounded-full border border-white/10 overflow-hidden bg-surface-2 flex items-center justify-center">
              {user.user_metadata?.avatar_url ? (
                <img src={user.user_metadata.avatar_url} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <span className="material-symbols-outlined text-text-muted text-sm">person</span>
              )}
            </div>
            <button
              onClick={logout}
              className="p-2 text-text-muted hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all"
              title="Sign out"
            >
              <span className="material-symbols-outlined text-sm">logout</span>
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-app/80 backdrop-blur-2xl border border-white/10 flex justify-around items-center h-16 w-[90%] rounded-2xl shadow-2xl">
        {[
          { id: 'pulse' as AppView, label: 'Pulse', icon: 'insights' },
          { id: 'projects' as AppView, label: 'Nodes', icon: 'hub' },
          { id: 'clients' as AppView, label: 'Partners', icon: 'corporate_fare' },
          { id: 'prospecting' as AppView, label: 'Radar', icon: 'radar' },
        ].map(item => (
          <button
            key={item.id}
            onClick={() => setCurrentView(item.id)}
            className={`flex flex-col items-center justify-center gap-1.5 transition-all ${
              currentView === item.id
                ? 'text-accent'
                : 'text-text-muted hover:text-white'
            }`}
          >
            <span className="material-symbols-outlined text-sm" style={currentView === item.id ? { fontVariationSettings: "'FILL' 1" } : {}}>{item.icon}</span>
            {currentView === item.id && <div className="w-1 h-1 rounded-full bg-accent" />}
          </button>
        ))}
      </nav>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-6 pb-24 md:pb-6">
        <AnimatePresence mode="wait">
          {renderCurrentView()}
        </AnimatePresence>
      </main>
    </div>
  );
}

function NavIconBtn({ icon, onClick, active }: any) {
   return (
      <button
        onClick={onClick}
        className={`p-2 rounded-xl transition-all duration-200 border ${
          active 
            ? 'bg-accent/10 border-accent/20 text-accent' 
            : 'text-text-muted hover:text-white hover:bg-white/5 border-transparent'
        }`}
      >
        <span className="material-symbols-outlined text-sm block" style={active ? { fontVariationSettings: "'FILL' 1" } : {}}>{icon}</span>
      </button>
   );
}
