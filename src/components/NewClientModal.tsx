import React, { useState } from 'react';
import { X } from 'lucide-react';
import { clientStore } from '../lib/clientStore';

interface NewClientModalProps {
  onClose: () => void;
  onSuccess: (clientId: string) => void;
}

export default function NewClientModal({ onClose, onSuccess }: NewClientModalProps) {
  const [formData, setFormData] = useState({
    client_name: '',
    company_name: '',
    website_url: '',
    email: '',
    phone: '',
    location: '',
    niche: '',
    deal_value: 0
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newClient = await clientStore.createClient({
      ...formData,
      status: 'lead'
    });
    onSuccess(newClient.id);
  };

  return (
    <div className="fixed inset-0 bg-app/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-surface border border-border-default rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-6 border-b border-border-subtle">
          <h2 className="text-xl font-bold text-content-primary">Add New Client</h2>
          <button onClick={onClose} className="p-2 text-content-tertiary hover:text-content-primary transition-colors rounded-lg hover:bg-surface-2">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto">
          <form id="new-client-form" onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-content-secondary">Client Name *</label>
                <input
                  required
                  type="text"
                  value={formData.client_name}
                  onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                  className="w-full px-4 py-2 bg-app border border-border-default rounded-xl text-sm focus:ring-2 focus:ring-accent focus:border-accent outline-none transition-all text-content-primary"
                  placeholder="John Doe"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-content-secondary">Company Name *</label>
                <input
                  required
                  type="text"
                  value={formData.company_name}
                  onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                  className="w-full px-4 py-2 bg-app border border-border-default rounded-xl text-sm focus:ring-2 focus:ring-accent focus:border-accent outline-none transition-all text-content-primary"
                  placeholder="Acme Corp"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-content-secondary">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-2 bg-app border border-border-default rounded-xl text-sm focus:ring-2 focus:ring-accent focus:border-accent outline-none transition-all text-content-primary"
                  placeholder="john@acme.com"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-content-secondary">Phone</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-2 bg-app border border-border-default rounded-xl text-sm focus:ring-2 focus:ring-accent focus:border-accent outline-none transition-all text-content-primary"
                  placeholder="+1 (555) 000-0000"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-content-secondary">Website URL</label>
                <input
                  type="url"
                  value={formData.website_url}
                  onChange={(e) => setFormData({ ...formData, website_url: e.target.value })}
                  className="w-full px-4 py-2 bg-app border border-border-default rounded-xl text-sm focus:ring-2 focus:ring-accent focus:border-accent outline-none transition-all text-content-primary"
                  placeholder="https://acme.com"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-content-secondary">Location</label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full px-4 py-2 bg-app border border-border-default rounded-xl text-sm focus:ring-2 focus:ring-accent focus:border-accent outline-none transition-all text-content-primary"
                  placeholder="New York, NY"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-content-secondary">Niche / Industry</label>
                <input
                  type="text"
                  value={formData.niche}
                  onChange={(e) => setFormData({ ...formData, niche: e.target.value })}
                  className="w-full px-4 py-2 bg-app border border-border-default rounded-xl text-sm focus:ring-2 focus:ring-accent focus:border-accent outline-none transition-all text-content-primary"
                  placeholder="E-commerce"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-content-secondary">Estimated Deal Value ($)</label>
                <input
                  type="number"
                  min="0"
                  value={formData.deal_value}
                  onChange={(e) => setFormData({ ...formData, deal_value: Number(e.target.value) })}
                  className="w-full px-4 py-2 bg-app border border-border-default rounded-xl text-sm focus:ring-2 focus:ring-accent focus:border-accent outline-none transition-all text-content-primary"
                  placeholder="5000"
                />
              </div>
            </div>
          </form>
        </div>
        
        <div className="p-6 border-t border-border-subtle bg-surface-2 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-medium text-content-secondary hover:text-content-primary transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="new-client-form"
            className="px-5 py-2.5 bg-accent text-app text-sm font-medium rounded-xl hover:bg-accent-hover transition-colors shadow-sm"
          >
            Create Client
          </button>
        </div>
      </div>
    </div>
  );
}
