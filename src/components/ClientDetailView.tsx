import React, { useState } from 'react';
import { Client, Project, ClientNote, ClientStatus } from '../types';
import { clientStore } from '../lib/clientStore';
import { useClients, useProjects } from '../hooks/useFirestore';
import { 
  ArrowLeft, 
  Building2, 
  Globe, 
  Mail, 
  Phone, 
  MapPin, 
  Briefcase, 
  DollarSign,
  Clock,
  Plus,
  Trash2,
  FolderKanban,
  Edit2,
  CheckCircle2,
  X
} from 'lucide-react';

interface ClientDetailViewProps {
  clientId: string;
  onBack: () => void;
  onOpenProject: (projectId: string) => void;
}

import ConfirmModal from './ui/ConfirmModal';

export default function ClientDetailView({ clientId, onBack, onOpenProject }: ClientDetailViewProps) {
  const { clients, loading: clientsLoading } = useClients();
  const { projects: allProjects, loading: projectsLoading } = useProjects();
  const [isLinkingProject, setIsLinkingProject] = useState(false);
  const [newNoteContent, setNewNoteContent] = useState('');
  const [deleteNoteId, setDeleteNoteId] = useState<string | null>(null);
  const [unlinkProjectId, setUnlinkProjectId] = useState<string | null>(null);

  if (clientsLoading || projectsLoading) {
    return (
      <div className="min-h-screen bg-app p-8 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
      </div>
    );
  }

  const client = clients.find(c => c.id === clientId);
  if (!client) return null;

  const linkedProjects = allProjects.filter(p => client.linked_project_ids.includes(p.id));

  const handleStatusChange = async (newStatus: ClientStatus) => {
    await clientStore.updateClientStatus(clientId, newStatus);
  };

  const handleDealValueChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    await clientStore.updateDealValue(clientId, val);
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteContent.trim()) return;
    await clientStore.addClientNote(clientId, newNoteContent);
    setNewNoteContent('');
  };

  const handleDeleteNote = async (noteId: string) => {
    await clientStore.deleteClientNote(clientId, noteId);
    setDeleteNoteId(null);
  };

  const handleLinkProject = async (projectId: string) => {
    await clientStore.linkProjectToClient(clientId, projectId);
    setIsLinkingProject(false);
  };

  const handleUnlinkProject = async (projectId: string) => {
    await clientStore.unlinkProjectFromClient(projectId);
    setUnlinkProjectId(null);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(value);
  };

  const availableProjectsToLink = allProjects.filter(p => !client.linked_project_ids.includes(p.id));

  return (
    <div className="min-h-screen bg-app p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={onBack}
            className="p-2 bg-surface border border-border-default rounded-xl text-content-secondary hover:text-content-primary hover:bg-surface-2 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-bold text-content-primary">{client.company_name}</h1>
              <select
                value={client.status}
                onChange={(e) => handleStatusChange(e.target.value as ClientStatus)}
                className="bg-surface-2 border border-border-default text-content-secondary text-sm font-medium rounded-lg px-3 py-1 hover:bg-elevated transition-colors outline-none focus:ring-2 focus:ring-accent"
              >
                <option value="lead">Lead</option>
                <option value="contacted">Contacted</option>
                <option value="interested">Interested</option>
                <option value="proposal_sent">Proposal Sent</option>
                <option value="negotiating">Negotiating</option>
                <option value="won">Won</option>
                <option value="lost">Lost</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <p className="text-content-tertiary flex items-center gap-2">
              <Building2 className="w-4 h-4" />
              {client.client_name}
            </p>
          </div>
          <div className="bg-surface border border-border-default rounded-xl p-3 flex flex-col items-end">
            <span className="text-xs font-medium text-content-tertiary uppercase tracking-wider mb-1">Deal Value</span>
            <div className="flex items-center gap-1">
              <DollarSign className="w-4 h-4 text-accent" />
              <input
                type="number"
                value={client.deal_value || 0}
                onChange={handleDealValueChange}
                className="bg-transparent border-none text-xl font-bold text-content-primary focus:ring-0 p-0 w-24 text-right"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Overview & Notes */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Overview Card */}
            <div className="bg-surface border border-border-default rounded-2xl p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-content-primary mb-6">Overview</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {client.email && (
                  <div className="flex items-center gap-3 text-content-secondary">
                    <div className="w-10 h-10 rounded-full bg-surface-2 flex items-center justify-center flex-shrink-0">
                      <Mail className="w-5 h-5 text-content-tertiary" />
                    </div>
                    <div>
                      <div className="text-xs text-content-tertiary mb-0.5">Email</div>
                      <a href={`mailto:${client.email}`} className="hover:text-accent transition-colors">{client.email}</a>
                    </div>
                  </div>
                )}
                {client.phone && (
                  <div className="flex items-center gap-3 text-content-secondary">
                    <div className="w-10 h-10 rounded-full bg-surface-2 flex items-center justify-center flex-shrink-0">
                      <Phone className="w-5 h-5 text-content-tertiary" />
                    </div>
                    <div>
                      <div className="text-xs text-content-tertiary mb-0.5">Phone</div>
                      <a href={`tel:${client.phone}`} className="hover:text-accent transition-colors">{client.phone}</a>
                    </div>
                  </div>
                )}
                {client.website_url && (
                  <div className="flex items-center gap-3 text-content-secondary">
                    <div className="w-10 h-10 rounded-full bg-surface-2 flex items-center justify-center flex-shrink-0">
                      <Globe className="w-5 h-5 text-content-tertiary" />
                    </div>
                    <div>
                      <div className="text-xs text-content-tertiary mb-0.5">Website</div>
                      <a href={client.website_url} target="_blank" rel="noreferrer" className="hover:text-accent transition-colors truncate block max-w-[200px]">
                        {new URL(client.website_url).hostname}
                      </a>
                    </div>
                  </div>
                )}
                {client.location && (
                  <div className="flex items-center gap-3 text-content-secondary">
                    <div className="w-10 h-10 rounded-full bg-surface-2 flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-5 h-5 text-content-tertiary" />
                    </div>
                    <div>
                      <div className="text-xs text-content-tertiary mb-0.5">Location</div>
                      <div>{client.location}</div>
                    </div>
                  </div>
                )}
                {client.niche && (
                  <div className="flex items-center gap-3 text-content-secondary">
                    <div className="w-10 h-10 rounded-full bg-surface-2 flex items-center justify-center flex-shrink-0">
                      <Briefcase className="w-5 h-5 text-content-tertiary" />
                    </div>
                    <div>
                      <div className="text-xs text-content-tertiary mb-0.5">Niche</div>
                      <div>{client.niche}</div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Notes Section */}
            <div className="bg-surface border border-border-default rounded-2xl p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-content-primary mb-6">Notes & Activity</h2>
              
              <form onSubmit={handleAddNote} className="mb-8">
                <div className="relative">
                  <textarea
                    value={newNoteContent}
                    onChange={(e) => setNewNoteContent(e.target.value)}
                    placeholder="Add a note about a call, meeting, or next steps..."
                    className="w-full px-4 py-3 bg-app border border-border-default rounded-xl text-sm focus:ring-2 focus:ring-accent focus:border-accent outline-none transition-all text-content-primary placeholder-content-muted min-h-[100px] resize-y"
                  />
                  <div className="absolute bottom-3 right-3">
                    <button
                      type="submit"
                      disabled={!newNoteContent.trim()}
                      className="px-4 py-1.5 bg-accent text-app text-sm font-medium rounded-lg hover:bg-accent-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Save Note
                    </button>
                  </div>
                </div>
              </form>

              <div className="space-y-4">
                {client.notes && client.notes.length > 0 ? (
                  [...client.notes].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).map(note => (
                    <div key={note.id} className="p-4 bg-surface-2 rounded-xl border border-border-subtle group">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <div className="flex items-center gap-2 text-xs text-content-tertiary">
                          <Clock className="w-3 h-3" />
                          {new Date(note.created_at).toLocaleString()}
                        </div>
                        <button
                          onClick={() => setDeleteNoteId(note.id)}
                          className="text-content-tertiary hover:text-danger opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-sm text-content-secondary whitespace-pre-wrap">{note.content}</p>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-content-tertiary text-sm">
                    No notes yet. Add one above to keep track of interactions.
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* Right Column: Linked Projects */}
          <div className="space-y-8">
            <div className="bg-surface border border-border-default rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-content-primary flex items-center gap-2">
                  <FolderKanban className="w-5 h-5 text-accent" />
                  Linked Projects
                </h2>
                <button
                  onClick={() => setIsLinkingProject(!isLinkingProject)}
                  className="p-1.5 bg-surface-2 text-content-secondary rounded-lg hover:text-content-primary transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {isLinkingProject && (
                <div className="mb-6 p-4 bg-surface-2 rounded-xl border border-border-subtle">
                  <h3 className="text-sm font-medium text-content-primary mb-3">Select a project to link:</h3>
                  {availableProjectsToLink.length > 0 ? (
                    <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                      {availableProjectsToLink.map(p => (
                        <button
                          key={p.id}
                          onClick={() => handleLinkProject(p.id)}
                          className="w-full text-left px-3 py-2 rounded-lg hover:bg-surface border border-transparent hover:border-border-default transition-all flex items-center justify-between group"
                        >
                          <span className="text-sm text-content-secondary group-hover:text-content-primary truncate">{p.project_name}</span>
                          <Plus className="w-4 h-4 text-content-tertiary group-hover:text-accent" />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-content-tertiary">No available projects to link.</p>
                  )}
                </div>
              )}

              <div className="space-y-3">
                {linkedProjects.length > 0 ? (
                  linkedProjects.map(project => (
                    <div key={project.id} className="p-4 bg-app rounded-xl border border-border-default group">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-medium text-content-primary truncate pr-4" title={project.project_name}>
                          {project.project_name}
                        </h3>
                        <button
                          onClick={() => setUnlinkProjectId(project.id)}
                          className="text-content-tertiary hover:text-danger opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                          title="Unlink Project"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between mt-4">
                        <span className="text-xs font-medium px-2 py-1 bg-surface-2 text-content-secondary rounded-md">
                          {project.status.replace('_', ' ')}
                        </span>
                        <button
                          onClick={() => onOpenProject(project.id)}
                          className="text-xs font-medium text-accent hover:text-accent-hover transition-colors"
                        >
                          Open Project &rarr;
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-content-tertiary text-sm bg-app rounded-xl border border-border-default border-dashed">
                    No projects linked yet.
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>
      </div>

      <ConfirmModal
        isOpen={!!deleteNoteId}
        title="Delete Note"
        message="Are you sure you want to delete this note? This action cannot be undone."
        confirmLabel="Delete Note"
        onConfirm={() => deleteNoteId && handleDeleteNote(deleteNoteId)}
        onCancel={() => setDeleteNoteId(null)}
      />

      <ConfirmModal
        isOpen={!!unlinkProjectId}
        title="Unlink Project"
        message="Are you sure you want to unlink this project from the client?"
        confirmLabel="Unlink Project"
        onConfirm={() => unlinkProjectId && handleUnlinkProject(unlinkProjectId)}
        onCancel={() => setUnlinkProjectId(null)}
        variant="warning"
      />
    </div>
  );
}
