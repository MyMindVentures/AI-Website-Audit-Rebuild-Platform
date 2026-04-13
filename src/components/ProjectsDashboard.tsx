import React, { useState } from 'react';
import { Project, ProjectStatus } from '../types';
import { projectStore } from '../lib/projectStore';
import { useProjects } from '../hooks/useFirestore';
import { 
  FolderKanban, 
  Search, 
  Filter, 
  ArrowUpDown, 
  Plus, 
  MoreVertical, 
  Globe, 
  Clock, 
  Play, 
  Copy, 
  Trash2,
  CheckCircle2,
  Briefcase,
  Cpu
} from 'lucide-react';

interface ProjectsDashboardProps {
  onNewProject: () => void;
  onOpenProject: (id: string) => void;
}

import ConfirmModal from './ui/ConfirmModal';

export default function ProjectsDashboard({ onNewProject, onOpenProject }: ProjectsDashboardProps) {
  const { projects, loading } = useProjects();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'all'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'highest_score' | 'lowest_score' | 'recently_updated'>('newest');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    await projectStore.deleteProject(id);
    setDeleteId(null);
  };

  const handleCopyLink = (id: string, url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-app p-8 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
      </div>
    );
  }

  // Stats
  const totalProjects = projects.length;
  const inAnalysis = projects.filter(p => p.status === 'analyzing').length;
  const readyForStitch = projects.filter(p => p.status === 'audit_completed' || p.status === 'prompts_ready').length;
  const previewReady = projects.filter(p => p.status === 'preview_ready').length;
  const soldClosed = projects.filter(p => p.status === 'sold').length;

  // Filtering & Sorting
  let filteredProjects = projects.filter(p => {
    const matchesSearch = 
      p.company_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.website_url.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.niche.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.project_name.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  filteredProjects.sort((a, b) => {
    switch (sortBy) {
      case 'newest': return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      case 'oldest': return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      case 'recently_updated': return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
      case 'highest_score': return b.overall_score - a.overall_score;
      case 'lowest_score': return a.overall_score - b.overall_score;
      default: return 0;
    }
  });

  const getStatusBadge = (status: ProjectStatus) => {
    const styles: Record<ProjectStatus, string> = {
      new: 'bg-surface-2 text-content-secondary border-border-default',
      analyzing: 'bg-info/10 text-info border-info/20',
      audit_completed: 'bg-accent/10 text-accent border-accent/20',
      blueprint_generated: 'bg-cyan-500/10 text-cyan-500 border-cyan-500/20',
      content_generated: 'bg-accent/10 text-accent border-accent/20',
      prompts_ready: 'bg-accent/10 text-accent border-accent/20',
      in_stitch: 'bg-warning/10 text-warning border-warning/20',
      preview_ready: 'bg-success/10 text-success border-success/20',
      pitched: 'bg-warning/10 text-warning border-warning/20',
      sold: 'bg-success/10 text-success border-success/20',
      archived: 'bg-surface-2 text-content-muted border-border-default'
    };
    
    const labels: Record<ProjectStatus, string> = {
      new: 'New',
      analyzing: 'Analyzing',
      audit_completed: 'Audit Completed',
      blueprint_generated: 'Blueprint Generated',
      content_generated: 'Content Generated',
      prompts_ready: 'Prompts Ready',
      in_stitch: 'In Stitch',
      preview_ready: 'Preview Ready',
      pitched: 'Pitched',
      sold: 'Sold',
      archived: 'Archived'
    };

    return (
      <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${styles[status]}`}>
        {labels[status]}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-app p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Top Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-content-primary flex items-center gap-2">
              <FolderKanban className="w-6 h-6 text-accent" />
              Projects
            </h1>
            <p className="text-content-tertiary text-sm mt-1">Manage your website audits and rebuilds.</p>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={onNewProject}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-accent text-app text-sm font-medium rounded-xl hover:bg-accent-hover transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              New Project
            </button>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-surface p-5 rounded-2xl border border-border-default shadow-sm">
            <div className="text-sm font-medium text-content-tertiary mb-1">Total Projects</div>
            <div className="text-2xl font-bold text-content-primary">{totalProjects}</div>
          </div>
          <div className="bg-surface p-5 rounded-2xl border border-border-default shadow-sm">
            <div className="text-sm font-medium text-content-tertiary mb-1">In Analysis</div>
            <div className="text-2xl font-bold text-info">{inAnalysis}</div>
          </div>
          <div className="bg-surface p-5 rounded-2xl border border-border-default shadow-sm">
            <div className="text-sm font-medium text-content-tertiary mb-1">Ready for Stitch</div>
            <div className="text-2xl font-bold text-accent">{readyForStitch}</div>
          </div>
          <div className="bg-surface p-5 rounded-2xl border border-border-default shadow-sm">
            <div className="text-sm font-medium text-content-tertiary mb-1">Preview Ready</div>
            <div className="text-2xl font-bold text-success">{previewReady}</div>
          </div>
          <div className="bg-surface p-5 rounded-2xl border border-border-default shadow-sm">
            <div className="text-sm font-medium text-content-tertiary mb-1">Sold / Closed</div>
            <div className="text-2xl font-bold text-success">{soldClosed}</div>
          </div>
        </div>

        {/* Controls */}
        <div className="bg-surface p-4 rounded-2xl border border-border-default shadow-sm flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="w-5 h-5 text-content-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search projects, domains, niches..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-app border border-border-default rounded-xl text-sm focus:ring-2 focus:ring-accent focus:border-accent outline-none transition-all text-content-primary placeholder-content-muted"
            />
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Filter className="w-4 h-4 text-content-tertiary absolute left-3 top-1/2 -translate-y-1/2" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="pl-9 pr-8 py-2 bg-app border border-border-default rounded-xl text-sm text-content-secondary focus:ring-2 focus:ring-accent outline-none appearance-none"
              >
                <option value="all">All Statuses</option>
                <option value="new">New</option>
                <option value="analyzing">Analyzing</option>
                <option value="audit_completed">Audit Completed</option>
                <option value="preview_ready">Preview Ready</option>
                <option value="sold">Sold</option>
              </select>
            </div>
            <div className="relative">
              <ArrowUpDown className="w-4 h-4 text-content-tertiary absolute left-3 top-1/2 -translate-y-1/2" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="pl-9 pr-8 py-2 bg-app border border-border-default rounded-xl text-sm text-content-secondary focus:ring-2 focus:ring-accent outline-none appearance-none"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="recently_updated">Recently Updated</option>
                <option value="highest_score">Highest Score</option>
                <option value="lowest_score">Lowest Score</option>
              </select>
            </div>
          </div>
        </div>

        {/* Projects Grid */}
        {filteredProjects.length === 0 ? (
          <div className="bg-surface rounded-2xl border border-border-default p-12 text-center">
            <div className="w-16 h-16 bg-surface-2 rounded-full flex items-center justify-center mx-auto mb-4">
              <FolderKanban className="w-8 h-8 text-content-muted" />
            </div>
            <h3 className="text-lg font-medium text-content-primary mb-1">No projects found</h3>
            <p className="text-content-tertiary mb-6">Get started by analyzing a new website.</p>
            <button
              onClick={onNewProject}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-accent text-app text-sm font-medium rounded-xl hover:bg-accent-hover transition-colors"
            >
              <Plus className="w-4 h-4" />
              New Project
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map(project => (
              <div key={project.id} className="bg-surface rounded-2xl border border-border-default shadow-sm hover:shadow-md transition-shadow flex flex-col overflow-hidden">
                <div className="p-5 border-b border-border-subtle flex-1">
                  <div className="flex justify-between items-start mb-4">
                    {getStatusBadge(project.status)}
                    <div className="flex items-center gap-1">
                      {project.overall_score > 0 && (
                        <span className={`text-xs font-bold px-2 py-1 rounded-lg ${
                          project.overall_score >= 80 ? 'bg-success/10 text-success' :
                          project.overall_score >= 50 ? 'bg-warning/10 text-warning' :
                          'bg-danger/10 text-danger'
                        }`}>
                          Score: {project.overall_score}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <h3 className="text-lg font-bold text-content-primary mb-1 truncate" title={project.project_name}>
                    {project.project_name}
                  </h3>
                  <div className="flex items-center gap-2 text-sm text-content-tertiary mb-4 truncate">
                    <Globe className="w-4 h-4 flex-shrink-0" />
                    <a href={project.website_url} target="_blank" rel="noreferrer" className="hover:text-accent hover:underline truncate">
                      {new URL(project.website_url).hostname}
                    </a>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {project.niche && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-content-secondary bg-surface-2 px-2 py-1 rounded-md">
                        <Briefcase className="w-3 h-3" />
                        {project.niche}
                      </span>
                    )}
                  </div>

                  <div className="text-xs text-content-muted flex items-center gap-1 mt-auto">
                    <Clock className="w-3 h-3" />
                    Updated {new Date(project.updated_at).toLocaleDateString()}
                  </div>
                </div>
                
                <div className="bg-surface-2 p-3 flex items-center justify-between gap-2">
                  <button
                    onClick={() => onOpenProject(project.id)}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 bg-surface border border-border-default text-content-secondary text-sm font-medium rounded-lg hover:bg-elevated transition-colors"
                  >
                    <Play className="w-4 h-4" />
                    Open
                  </button>
                  
                  {project.preview_url && (
                    <button
                      onClick={() => handleCopyLink(project.id, project.preview_url!)}
                      className={`inline-flex items-center justify-center p-2 bg-surface border border-border-default rounded-lg transition-colors ${
                        copiedId === project.id ? 'text-success border-success/30 bg-success/5' : 'text-content-secondary hover:bg-elevated'
                      }`}
                      title="Copy Preview Link"
                    >
                      {copiedId === project.id ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    </button>
                  )}
                  
                  <button
                    onClick={() => setDeleteId(project.id)}
                    className="inline-flex items-center justify-center p-2 bg-surface border border-border-default text-danger rounded-lg hover:bg-danger/10 transition-colors"
                    title="Delete Project"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={!!deleteId}
        title="Delete Project"
        message="Are you sure you want to delete this project? This action cannot be undone."
        confirmLabel="Delete Project"
        onConfirm={() => deleteId && handleDelete(deleteId)}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
