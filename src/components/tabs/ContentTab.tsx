import React, { useState, useEffect } from 'react';
import { Project, ContentPage, ContentSection } from '../../types';
import { projectStore } from '../../lib/storage';
import { aiService } from '../../services/aiService';
import { 
  PenTool, 
  RefreshCw, 
  Save, 
  Settings2, 
  ChevronDown,
  Wand2,
  CheckCircle2,
  Copy,
  Download
} from 'lucide-react';

interface ContentTabProps {
  project: Project;
  onUpdateProject: (project: Project) => void;
}

const TONES = ['Professional', 'Premium', 'Friendly', 'Bold', 'Luxury', 'Minimal', 'High-conversion'];
const REWRITE_STYLES = ['Clearer', 'More persuasive', 'More premium', 'More concise', 'More SEO-focused', 'More conversion-focused'];

export default function ContentTab({ project, onUpdateProject }: ContentTabProps) {
  const [selectedPage, setSelectedPage] = useState<string>('');
  const [tone, setTone] = useState<string>('Professional');
  const [rewriteStyle, setRewriteStyle] = useState<string>('Clearer');
  const [isGeneratingAll, setIsGeneratingAll] = useState(false);
  const [generatingSection, setGeneratingSection] = useState<string | null>(null);
  const [showSaved, setShowSaved] = useState(false);

  const pages = project.content_pages || [];
  const currentPage = pages.find(p => p.page_name === selectedPage);

  useEffect(() => {
    if (pages.length > 0 && !selectedPage) {
      setSelectedPage(pages[0].page_name);
    }
  }, [pages, selectedPage]);

  const handleGenerateAll = async () => {
    if (!project.audit_data) return;
    setIsGeneratingAll(true);
    
    try {
      const generatedPages: ContentPage[] = [];
      const sitemap = project.audit_data.blueprint.sitemap || [];
      
      for (const item of sitemap) {
        const pageDetails = JSON.stringify({
          page_name: item.name,
          page_goal: `Drive conversions for ${item.name}`,
          tone_of_voice: tone,
          target_keyword: `${item.name.toLowerCase()} software`,
          business_context: project.audit_data.business_understanding,
          target_audience: project.audit_data.target_audience
        });
        
        const result = await aiService.generatePageContent(pageDetails);
        
        generatedPages.push({
          page_name: item.name,
          page_goal: `Drive conversions for ${item.name}`,
          tone_of_voice: tone,
          target_keyword: `${item.name.toLowerCase()} software`,
          sections: result.sections || []
        });
      }

      await projectStore.generateProjectContent(project.id, generatedPages);
      setSelectedPage(generatedPages[0]?.page_name || '');
    } catch (error) {
      console.error("Failed to generate content:", error);
    } finally {
      setIsGeneratingAll(false);
    }
  };

  const handleRegenerateSection = async (sectionName: string) => {
    setGeneratingSection(sectionName);
    
    try {
      const currentSection = currentPage?.sections.find(s => s.section_name === sectionName);
      if (!currentSection) return;

      const result = await aiService.regenerateSectionContent(
        JSON.stringify(currentSection.content),
        tone,
        rewriteStyle
      );
      
      const newContent = result.content || {};
      
      // Filter newContent to only include keys that exist in the current section
      const filteredContent: Record<string, string | string[]> = {};
      Object.keys(currentSection.content).forEach(key => {
        if (newContent[key]) {
          filteredContent[key] = newContent[key];
        } else {
          filteredContent[key] = currentSection.content[key];
        }
      });

      await projectStore.regenerateSectionContent(project.id, selectedPage, sectionName, filteredContent);
    } catch (error) {
      console.error("Failed to regenerate section:", error);
    } finally {
      setGeneratingSection(null);
    }
  };

  const handleFieldChange = async (sectionName: string, fieldName: string, value: string | string[]) => {
    await projectStore.updateContentField(project.id, selectedPage, sectionName, fieldName, value);
  };

  const handleSave = () => {
    setShowSaved(true);
    setTimeout(() => setShowSaved(false), 2000);
  };

  const handleExportJSON = () => {
    if (!currentPage) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(currentPage, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href",     dataStr);
    downloadAnchorNode.setAttribute("download", `${currentPage.page_name.toLowerCase()}-content.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  if (pages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 bg-accent/10 rounded-2xl flex items-center justify-center mb-6">
          <PenTool className="w-8 h-8 text-accent" />
        </div>
        <h2 className="text-2xl font-bold text-content-primary mb-2">AI Content Creator</h2>
        <p className="text-content-tertiary max-w-md mb-8">
          Generate high-converting, tailored website copy based on your audit data, business understanding, and target audience.
        </p>
        
        <div className="flex items-center gap-4 mb-8 bg-surface p-4 rounded-xl border border-border-default shadow-sm">
          <div>
            <label className="block text-xs font-medium text-content-tertiary mb-1 text-left">Tone of Voice</label>
            <select 
              value={tone} 
              onChange={(e) => setTone(e.target.value)}
              className="bg-surface-2 border border-border-default text-content-primary text-sm rounded-lg focus:ring-accent focus:border-accent block w-full p-2.5"
            >
              {TONES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <button
            onClick={handleGenerateAll}
            disabled={isGeneratingAll}
            className="mt-5 inline-flex items-center gap-2 px-6 py-2.5 bg-accent text-white text-sm font-medium rounded-xl hover:bg-accent/90 transition-colors disabled:opacity-70"
          >
            {isGeneratingAll ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
            {isGeneratingAll ? 'Generating Content...' : 'Generate All Pages'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Controls */}
      <div className="bg-surface border border-border-default rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-4 sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <div className="relative">
            <select
              value={selectedPage}
              onChange={(e) => setSelectedPage(e.target.value)}
              className="appearance-none bg-surface-2 border border-border-default text-content-primary text-sm font-medium rounded-xl focus:ring-accent focus:border-accent block w-48 p-2.5 pr-8"
            >
              {pages.map(p => (
                <option key={p.page_name} value={p.page_name}>{p.page_name}</option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-content-tertiary absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <div className="h-8 w-px bg-border-default"></div>

          <div className="flex items-center gap-2">
            <Settings2 className="w-4 h-4 text-content-muted" />
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="bg-transparent text-sm font-medium text-content-secondary focus:outline-none cursor-pointer"
            >
              {TONES.map(t => <option key={t} value={t}>{t} Tone</option>)}
            </select>
          </div>
          
          <div className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-content-muted" />
            <select
              value={rewriteStyle}
              onChange={(e) => setRewriteStyle(e.target.value)}
              className="bg-transparent text-sm font-medium text-content-secondary focus:outline-none cursor-pointer"
            >
              {REWRITE_STYLES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportJSON}
            className="inline-flex items-center gap-2 px-3 py-2 bg-surface border border-border-default text-content-secondary text-sm font-medium rounded-lg hover:bg-surface-2 transition-colors"
            title="Export JSON"
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-4 py-2 bg-accent text-white text-sm font-medium rounded-lg hover:bg-accent/90 transition-colors"
          >
            {showSaved ? <CheckCircle2 className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            {showSaved ? 'Saved' : 'Save Changes'}
          </button>
        </div>
      </div>

      {currentPage && (
        <div className="space-y-6">
          {/* Page Summary */}
          <div className="bg-surface-2 border border-border-default rounded-2xl p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <h4 className="text-xs font-bold text-content-muted uppercase tracking-wider mb-1">Page Goal</h4>
                <p className="text-sm font-medium text-content-primary">{currentPage.page_goal}</p>
              </div>
              <div>
                <h4 className="text-xs font-bold text-content-muted uppercase tracking-wider mb-1">Target Keyword</h4>
                <p className="text-sm font-medium text-content-primary">{currentPage.target_keyword}</p>
              </div>
              <div>
                <h4 className="text-xs font-bold text-content-muted uppercase tracking-wider mb-1">Tone</h4>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-accent/20 text-accent">
                  {currentPage.tone_of_voice}
                </span>
              </div>
            </div>
          </div>

          {/* Sections */}
          <div className="space-y-6">
            {currentPage.sections.map((section, idx) => (
              <div key={idx} className="bg-surface border border-border-default rounded-2xl overflow-hidden shadow-sm">
                <div className="bg-surface-2 px-6 py-4 border-b border-border-default flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-content-primary flex items-center gap-2">
                      <span className="w-6 h-6 rounded bg-accent/20 text-accent flex items-center justify-center text-xs">
                        {idx + 1}
                      </span>
                      {section.section_name}
                    </h3>
                    <p className="text-xs text-content-tertiary mt-1 ml-8">{section.purpose}</p>
                  </div>
                  <button
                    onClick={() => handleRegenerateSection(section.section_name)}
                    disabled={generatingSection === section.section_name}
                    className="inline-flex items-center gap-2 px-3 py-1.5 bg-surface border border-border-default text-content-secondary text-xs font-medium rounded-lg hover:bg-surface-2 transition-colors disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${generatingSection === section.section_name ? 'animate-spin text-accent' : ''}`} />
                    Regenerate
                  </button>
                </div>
                
                <div className="p-6 space-y-4">
                  {Object.entries(section.content).map(([key, value]) => (
                    <div key={key}>
                      <label className="block text-xs font-bold text-content-muted uppercase tracking-wider mb-2">
                        {key.replace('_', ' ')}
                      </label>
                      {Array.isArray(value) ? (
                        <div className="space-y-2">
                          {value.map((item, i) => (
                            <div key={i} className="flex items-start gap-2">
                              <span className="mt-2 w-1.5 h-1.5 rounded-full bg-accent flex-shrink-0"></span>
                              <input
                                type="text"
                                value={item}
                                onChange={(e) => {
                                  const newArr = [...value];
                                  newArr[i] = e.target.value;
                                  handleFieldChange(section.section_name, key, newArr);
                                }}
                                className="flex-1 bg-surface-2 border border-border-default rounded-lg px-3 py-2 text-sm text-content-primary focus:ring-2 focus:ring-accent focus:bg-surface outline-none transition-all"
                              />
                            </div>
                          ))}
                        </div>
                      ) : key === 'body' || key === 'intro' ? (
                        <textarea
                          value={value as string}
                          onChange={(e) => handleFieldChange(section.section_name, key, e.target.value)}
                          rows={3}
                          className="w-full bg-surface-2 border border-border-default rounded-xl px-4 py-3 text-sm text-content-primary focus:ring-2 focus:ring-accent focus:bg-surface outline-none transition-all resize-y"
                        />
                      ) : (
                        <input
                          type="text"
                          value={value as string}
                          onChange={(e) => handleFieldChange(section.section_name, key, e.target.value)}
                          className={`w-full bg-surface-2 border border-border-default rounded-xl px-4 py-3 text-sm text-content-primary focus:ring-2 focus:ring-accent focus:bg-surface outline-none transition-all ${
                            key.includes('headline') ? 'font-semibold text-base' : ''
                          }`}
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
