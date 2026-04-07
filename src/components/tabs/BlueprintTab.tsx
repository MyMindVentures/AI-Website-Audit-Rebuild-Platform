import React from 'react';
import { AuditData } from '../../types';
import { LayoutTemplate, FileCode2 } from 'lucide-react';

export default function BlueprintTab({ data }: { data: AuditData }) {
  const { blueprint } = data;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'needs_rebuild': return 'bg-warning/20 text-warning border-warning/30';
      case 'new': return 'bg-success/20 text-success border-success/30';
      case 'keep': return 'bg-surface-2 text-content-secondary border-border-default';
      default: return 'bg-surface-2 text-content-secondary border-border-default';
    }
  };

  const getStatusLabel = (status: string) => {
    return status.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  };

  return (
    <div className="space-y-10">
      
      {/* Sitemap */}
      <section>
        <h2 className="text-lg font-semibold text-content-primary mb-6 flex items-center gap-2">
          <LayoutTemplate className="w-5 h-5 text-accent" />
          Proposed Sitemap
        </h2>
        <div className="overflow-hidden border border-border-default rounded-xl">
          <table className="min-w-full divide-y divide-border-default">
            <thead className="bg-surface-2">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-content-tertiary uppercase tracking-wider">Page Name</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-content-tertiary uppercase tracking-wider">Path</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-content-tertiary uppercase tracking-wider">Action Required</th>
              </tr>
            </thead>
            <tbody className="bg-surface divide-y divide-border-default">
              {blueprint.sitemap.map((item, idx) => (
                <tr key={idx} className="hover:bg-surface-2 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-content-primary">{item.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-content-tertiary font-mono">{item.path}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border ${getStatusColor(item.status)}`}>
                      {getStatusLabel(item.status)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Page Structures */}
      <section>
        <h2 className="text-lg font-semibold text-content-primary mb-6 flex items-center gap-2">
          <FileCode2 className="w-5 h-5 text-accent" />
          Page Structures
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {blueprint.page_structures.map((page, idx) => (
            <div key={idx} className="border border-border-default rounded-xl p-6 bg-surface shadow-sm">
              <h3 className="font-bold text-lg text-content-primary mb-4 pb-2 border-b border-border-subtle">{page.page}</h3>
              <ol className="space-y-3">
                {page.sections.map((section, sIdx) => (
                  <li key={sIdx} className="flex items-center gap-3 text-sm text-content-secondary">
                    <span className="flex-shrink-0 w-6 h-6 rounded bg-surface-2 text-content-tertiary flex items-center justify-center text-xs font-medium">
                      {sIdx + 1}
                    </span>
                    {section}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
