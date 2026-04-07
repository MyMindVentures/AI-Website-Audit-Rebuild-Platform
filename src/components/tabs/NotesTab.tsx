import React, { useState, useEffect } from 'react';
import { StickyNote, Save, CheckCircle2 } from 'lucide-react';

interface NotesTabProps {
  notes: string;
  onUpdateNotes: (notes: string) => void;
}

export default function NotesTab({ notes, onUpdateNotes }: NotesTabProps) {
  const [localNotes, setLocalNotes] = useState(notes);
  const [isSaving, setIsSaving] = useState(false);
  const [showSaved, setShowSaved] = useState(false);

  useEffect(() => {
    setLocalNotes(notes);
  }, [notes]);

  const handleSave = () => {
    setIsSaving(true);
    // Simulate network delay
    setTimeout(() => {
      onUpdateNotes(localNotes);
      setIsSaving(false);
      setShowSaved(true);
      setTimeout(() => setShowSaved(false), 2000);
    }, 500);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 h-full flex flex-col">
      <div className="flex items-center justify-between pb-4 border-b border-border-subtle">
        <div className="flex items-center gap-2">
          <StickyNote className="w-5 h-5 text-accent" />
          <h2 className="text-lg font-semibold text-content-primary">Project Notes</h2>
        </div>
        <div className="flex items-center gap-3">
          {showSaved && (
            <span className="text-sm text-success flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" />
              Saved
            </span>
          )}
          <button
            onClick={handleSave}
            disabled={isSaving || localNotes === notes}
            className="inline-flex items-center gap-2 px-4 py-2 bg-accent text-white text-sm font-medium rounded-lg hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Save className="w-4 h-4" />
            {isSaving ? 'Saving...' : 'Save Notes'}
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-[400px]">
        <textarea
          value={localNotes}
          onChange={(e) => setLocalNotes(e.target.value)}
          placeholder="Add sales notes, client observations, next steps, pricing ideas..."
          className="w-full h-full p-6 bg-surface-2 border border-border-default rounded-xl resize-none focus:ring-2 focus:ring-accent focus:border-accent outline-none transition-all text-content-primary leading-relaxed"
        />
      </div>
    </div>
  );
}
