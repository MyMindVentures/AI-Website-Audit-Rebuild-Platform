import React, { useState } from 'react';
import { Client, ClientStatus } from '../types';
import { clientStore } from '../lib/clientStore';
import { useClients } from '../hooks/useFirestore';
import NewClientModal from './NewClientModal';
import { 
  Users, 
  Search, 
  Filter, 
  ArrowUpDown, 
  Plus, 
  MoreVertical, 
  Globe, 
  Clock, 
  DollarSign, 
  Trash2,
  Briefcase,
  Building2,
  Mail,
  Phone
} from 'lucide-react';

interface ClientsDashboardProps {
  onOpenClient: (id: string) => void;
}

import ConfirmModal from './ui/ConfirmModal';

export default function ClientsDashboard({ onOpenClient }: ClientsDashboardProps) {
  const { clients, loading } = useClients();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ClientStatus | 'all'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'highest_value' | 'lowest_value' | 'recently_updated'>('newest');
  const [isNewClientModalOpen, setIsNewClientModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    await clientStore.deleteClient(id);
    setDeleteId(null);
  };

  const handleStatusChange = async (id: string, newStatus: ClientStatus) => {
    await clientStore.updateClientStatus(id, newStatus);
  };

  const handleNewClientSuccess = (clientId: string) => {
    setIsNewClientModalOpen(false);
    // Optionally open the new client immediately:
    // onOpenClient(clientId);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-app p-8 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
      </div>
    );
  }

  // Stats
  const totalClients = clients.length;
  const leads = clients.filter(c => c.status === 'lead').length;
  const activeDeals = clients.filter(c => ['contacted', 'interested', 'proposal_sent', 'negotiating'].includes(c.status)).length;
  const wonDeals = clients.filter(c => c.status === 'won').length;
  const totalPipelineValue = clients
    .filter(c => !['lost', 'inactive'].includes(c.status))
    .reduce((sum, c) => sum + (c.deal_value || 0), 0);

  // Filtering & Sorting
  let filteredClients = clients.filter(c => {
    const matchesSearch = 
      c.client_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.company_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.website_url.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.niche.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  filteredClients.sort((a, b) => {
    switch (sortBy) {
      case 'newest': return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      case 'oldest': return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      case 'recently_updated': return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
      case 'highest_value': return (b.deal_value || 0) - (a.deal_value || 0);
      case 'lowest_value': return (a.deal_value || 0) - (b.deal_value || 0);
      default: return 0;
    }
  });

  const getStatusBadge = (status: ClientStatus) => {
    const styles: Record<ClientStatus, string> = {
      lead: 'bg-surface-2 text-content-secondary border-border-default',
      contacted: 'bg-info/10 text-info border-info/20',
      interested: 'bg-accent/10 text-accent border-accent/20',
      proposal_sent: 'bg-warning/10 text-warning border-warning/20',
      negotiating: 'bg-warning/10 text-warning border-warning/20',
      won: 'bg-success/10 text-success border-success/20',
      lost: 'bg-danger/10 text-danger border-danger/20',
      inactive: 'bg-surface-2 text-content-muted border-border-default'
    };
    
    const labels: Record<ClientStatus, string> = {
      lead: 'Lead',
      contacted: 'Contacted',
      interested: 'Interested',
      proposal_sent: 'Proposal Sent',
      negotiating: 'Negotiating',
      won: 'Won',
      lost: 'Lost',
      inactive: 'Inactive'
    };

    return (
      <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${styles[status]}`}>
        {labels[status]}
      </span>
    );
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(value);
  };

  return (
    <div className="min-h-screen bg-app p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Top Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-content-primary flex items-center gap-2">
              <Users className="w-6 h-6 text-accent" />
              Clients
            </h1>
            <p className="text-content-tertiary text-sm mt-1">Manage your clients, deals, and revenue pipeline.</p>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsNewClientModalOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-accent text-app text-sm font-medium rounded-xl hover:bg-accent-hover transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Add Client
            </button>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-surface p-5 rounded-2xl border border-border-default shadow-sm">
            <div className="text-sm font-medium text-content-tertiary mb-1">Total Clients</div>
            <div className="text-2xl font-bold text-content-primary">{totalClients}</div>
          </div>
          <div className="bg-surface p-5 rounded-2xl border border-border-default shadow-sm">
            <div className="text-sm font-medium text-content-tertiary mb-1">Leads</div>
            <div className="text-2xl font-bold text-content-secondary">{leads}</div>
          </div>
          <div className="bg-surface p-5 rounded-2xl border border-border-default shadow-sm">
            <div className="text-sm font-medium text-content-tertiary mb-1">Active Deals</div>
            <div className="text-2xl font-bold text-info">{activeDeals}</div>
          </div>
          <div className="bg-surface p-5 rounded-2xl border border-border-default shadow-sm">
            <div className="text-sm font-medium text-content-tertiary mb-1">Won Deals</div>
            <div className="text-2xl font-bold text-success">{wonDeals}</div>
          </div>
          <div className="bg-surface p-5 rounded-2xl border border-border-default shadow-sm">
            <div className="text-sm font-medium text-content-tertiary mb-1">Pipeline Value</div>
            <div className="text-2xl font-bold text-accent">{formatCurrency(totalPipelineValue)}</div>
          </div>
        </div>

        {/* Controls */}
        <div className="bg-surface p-4 rounded-2xl border border-border-default shadow-sm flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="w-5 h-5 text-content-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search clients, companies, niches..."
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
                <option value="highest_value">Highest Value</option>
                <option value="lowest_value">Lowest Value</option>
              </select>
            </div>
          </div>
        </div>

        {/* Clients Grid */}
        {filteredClients.length === 0 ? (
          <div className="bg-surface rounded-2xl border border-border-default p-12 text-center">
            <div className="w-16 h-16 bg-surface-2 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-content-muted" />
            </div>
            <h3 className="text-lg font-medium text-content-primary mb-1">No clients found</h3>
            <p className="text-content-tertiary mb-6">Get started by adding your first client.</p>
            <button
              onClick={() => setIsNewClientModalOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-accent text-app text-sm font-medium rounded-xl hover:bg-accent-hover transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Client
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredClients.map(client => (
              <div key={client.id} className="bg-surface rounded-2xl border border-border-default shadow-sm hover:shadow-md transition-shadow flex flex-col overflow-hidden cursor-pointer" onClick={() => onOpenClient(client.id)}>
                <div className="p-5 border-b border-border-subtle flex-1">
                  <div className="flex justify-between items-start mb-4">
                    {getStatusBadge(client.status)}
                    <div className="flex items-center gap-1">
                      <span className="text-sm font-bold text-content-primary">
                        {formatCurrency(client.deal_value || 0)}
                      </span>
                    </div>
                  </div>
                  
                  <h3 className="text-lg font-bold text-content-primary mb-1 truncate" title={client.company_name}>
                    {client.company_name}
                  </h3>
                  <div className="flex items-center gap-2 text-sm text-content-secondary mb-4 truncate">
                    <Users className="w-4 h-4 flex-shrink-0 text-content-tertiary" />
                    <span className="truncate">{client.client_name}</span>
                  </div>

                  <div className="space-y-2 mb-4">
                    {client.website_url && (
                      <div className="flex items-center gap-2 text-sm text-content-tertiary truncate">
                        <Globe className="w-4 h-4 flex-shrink-0" />
                        <a href={client.website_url} target="_blank" rel="noreferrer" className="hover:text-accent hover:underline truncate" onClick={(e) => e.stopPropagation()}>
                          {new URL(client.website_url).hostname}
                        </a>
                      </div>
                    )}
                    {client.email && (
                      <div className="flex items-center gap-2 text-sm text-content-tertiary truncate">
                        <Mail className="w-4 h-4 flex-shrink-0" />
                        <span className="truncate">{client.email}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {client.niche && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-content-secondary bg-surface-2 px-2 py-1 rounded-md">
                        <Briefcase className="w-3 h-3" />
                        {client.niche}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-content-secondary bg-surface-2 px-2 py-1 rounded-md">
                      <Building2 className="w-3 h-3" />
                      {client.linked_project_ids.length} Project{client.linked_project_ids.length !== 1 ? 's' : ''}
                    </span>
                  </div>

                  <div className="text-xs text-content-muted flex items-center gap-1 mt-auto">
                    <Clock className="w-3 h-3" />
                    Updated {new Date(client.updated_at).toLocaleDateString()}
                  </div>
                </div>
                
                <div className="bg-surface-2 p-3 flex items-center justify-between gap-2" onClick={(e) => e.stopPropagation()}>
                  <select
                    value={client.status}
                    onChange={(e) => handleStatusChange(client.id, e.target.value as ClientStatus)}
                    className="flex-1 bg-surface border border-border-default text-content-secondary text-sm font-medium rounded-lg px-3 py-2 hover:bg-elevated transition-colors outline-none focus:ring-2 focus:ring-accent"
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
                  
                  <button
                    onClick={() => setDeleteId(client.id)}
                    className="inline-flex items-center justify-center p-2 bg-surface border border-border-default text-danger rounded-lg hover:bg-danger/10 transition-colors"
                    title="Delete Client"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {isNewClientModalOpen && (
        <NewClientModal
          onClose={() => setIsNewClientModalOpen(false)}
          onSuccess={handleNewClientSuccess}
        />
      )}

      <ConfirmModal
        isOpen={!!deleteId}
        title="Delete Client"
        message="Are you sure you want to delete this client? This will unlink any associated projects. This action cannot be undone."
        confirmLabel="Delete Client"
        onConfirm={() => deleteId && handleDelete(deleteId)}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
