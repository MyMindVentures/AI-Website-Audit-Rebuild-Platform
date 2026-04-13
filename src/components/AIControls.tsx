import React, { useState, useEffect } from 'react';
import { AIFunctionConfig, AIFunctionGroup } from '../types';
import { aiConfigStore } from '../lib/aiConfigStore';
import { aiService, runAIFunction } from '../services/aiService';
import { 
  Settings, 
  Search, 
  Filter, 
  RotateCcw, 
  Save, 
  Play, 
  Copy, 
  CheckCircle2,
  Cpu,
  MessageSquare,
  SlidersHorizontal,
  ArrowLeft
} from 'lucide-react';

interface AIControlsProps {
  onBack: () => void;
}

const PROVIDERS = ['openai', 'anthropic', 'google', 'custom'];
const MODELS: Record<string, string[]> = {
  openai: ['gpt-4o', 'gpt-4.1', 'gpt-4.1-mini', 'gpt-3.5-turbo'],
  anthropic: ['claude-3-5-sonnet-20240620', 'claude-3-opus-20240229', 'claude-3-haiku-20240307'],
  google: ['gemini-1.5-pro', 'gemini-1.5-flash', 'gemini-1.0-pro'],
  custom: ['custom-model-1']
};

import ConfirmModal from './ui/ConfirmModal';

export default function AIControls({ onBack }: AIControlsProps) {
  const [configs, setConfigs] = useState<AIFunctionConfig[]>([]);
  const [selectedConfigId, setSelectedConfigId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<string>('All');
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showResetAllConfirm, setShowResetAllConfirm] = useState(false);
  
  // Editor state
  const [editedConfig, setEditedConfig] = useState<AIFunctionConfig | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showSaved, setShowSaved] = useState(false);

  // Test panel state
  const [showTestPanel, setShowTestPanel] = useState(false);
  const [testInput, setTestInput] = useState('');
  const [testOutput, setTestOutput] = useState('');
  const [isTesting, setIsTesting] = useState(false);

  useEffect(() => {
    loadConfigs();
  }, []);

  const loadConfigs = () => {
    let loadedConfigs = aiConfigStore.listAIFunctionConfigs();
    
    // Auto-update configs if they are on version 1 or 2 (the old prompts)
    const hasOldConfigs = loadedConfigs.some(c => c.version < 3);
    if (hasOldConfigs) {
      aiConfigStore.resetAllAIFunctionConfigs();
      loadedConfigs = aiConfigStore.listAIFunctionConfigs();
    }

    setConfigs(loadedConfigs);
    if (!selectedConfigId && loadedConfigs.length > 0) {
      handleSelectConfig(loadedConfigs[0]);
    } else if (selectedConfigId) {
      const updatedSelected = loadedConfigs.find(c => c.function_id === selectedConfigId);
      if (updatedSelected) handleSelectConfig(updatedSelected);
    }
  };

  const handleSelectConfig = (config: AIFunctionConfig) => {
    setSelectedConfigId(config.function_id);
    setEditedConfig({ ...config });
    setShowTestPanel(false);
    setTestOutput('');
  };

  const handleSave = () => {
    if (!editedConfig) return;
    setIsSaving(true);
    
    setTimeout(() => {
      aiConfigStore.updateAIFunctionConfig(editedConfig.function_id, editedConfig);
      loadConfigs();
      setIsSaving(false);
      setShowSaved(true);
      setTimeout(() => setShowSaved(false), 2000);
    }, 500);
  };

  const handleResetToDefault = () => {
    if (!editedConfig) return;
    aiConfigStore.resetAIFunctionConfig(editedConfig.function_id);
    loadConfigs();
    setShowResetConfirm(false);
  };

  const handleResetAll = () => {
    aiConfigStore.resetAllAIFunctionConfigs();
    loadConfigs();
    setShowResetAllConfirm(false);
  };

  const handleTestPrompt = async () => {
    if (!editedConfig) return;
    setIsTesting(true);
    setTestOutput('');
    
    try {
      let variables = {};
      try {
        variables = JSON.parse(testInput || '{}');
      } catch (e) {
        setTestOutput('Invalid JSON in input variables.');
        setIsTesting(false);
        return;
      }

      // Save the config temporarily so runAIFunction uses the edited version
      aiConfigStore.updateAIFunctionConfig(editedConfig.function_id, editedConfig);

      const result = await runAIFunction(editedConfig.function_id, variables);
      setTestOutput(typeof result === 'string' ? result : JSON.stringify(result, null, 2));
    } catch (error: any) {
      setTestOutput(`Error: ${error.message}`);
    } finally {
      setIsTesting(false);
    }
  };

  const groups = ['All', ...Array.from(new Set(configs.map(c => c.group)))];

  const filteredConfigs = configs.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesGroup = groupFilter === 'All' || c.group === groupFilter;
    return matchesSearch && matchesGroup;
  });

  return (
    <div className="min-h-screen bg-app flex flex-col">
      {/* Top Bar */}
      <header className="bg-surface border-b border-border-default px-6 py-4 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-2 text-content-tertiary hover:text-content-primary hover:bg-surface-2 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-content-primary flex items-center gap-2">
              <Cpu className="w-6 h-6 text-accent" />
              AI Controls
            </h1>
            <p className="text-sm text-content-tertiary">Manage prompts, models, and behavior for every AI function</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowResetAllConfirm(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-surface border border-border-default text-danger text-sm font-medium rounded-lg hover:bg-danger/10 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Reset All to Defaults
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel: List */}
        <div className="w-80 bg-surface border-r border-border-default flex flex-col h-full">
          <div className="p-4 border-b border-border-subtle space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-content-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search functions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-app border border-border-default rounded-lg text-sm focus:ring-2 focus:ring-accent focus:bg-surface outline-none transition-all text-content-primary placeholder-content-muted"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-content-muted" />
              <select
                value={groupFilter}
                onChange={(e) => setGroupFilter(e.target.value)}
                className="flex-1 bg-app border border-border-default text-content-secondary text-sm rounded-lg p-2 focus:ring-accent focus:border-accent outline-none appearance-none"
              >
                {groups.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {filteredConfigs.map(config => (
              <button
                key={config.function_id}
                onClick={() => handleSelectConfig(config)}
                className={`w-full text-left p-3 rounded-xl transition-all ${
                  selectedConfigId === config.function_id
                    ? 'bg-accent/10 border border-accent/20 shadow-sm'
                    : 'hover:bg-surface-2 border border-transparent'
                }`}
              >
                <div className="flex items-start justify-between mb-1">
                  <h3 className={`text-sm font-semibold truncate pr-2 ${
                    selectedConfigId === config.function_id ? 'text-accent' : 'text-content-primary'
                  }`}>
                    {config.name}
                  </h3>
                  <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${config.is_enabled ? 'bg-success' : 'bg-surface-2'}`} />
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-content-tertiary truncate">{config.model}</span>
                  {config.is_customized && (
                    <span className="px-1.5 py-0.5 bg-warning/20 text-warning rounded text-[10px] font-medium">
                      Edited
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right Panel: Editor */}
        <div className="flex-1 overflow-y-auto bg-app p-8">
          {editedConfig ? (
            <div className="max-w-4xl mx-auto space-y-6">
              
              {/* Header Card */}
              <div className="bg-surface rounded-2xl p-6 shadow-sm border border-border-default flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="px-2.5 py-1 bg-accent/20 text-accent text-xs font-bold uppercase tracking-wider rounded-md">
                      {editedConfig.group}
                    </span>
                    <h2 className="text-2xl font-bold text-content-primary flex items-center gap-2">
                      {editedConfig.name}
                      <span className="text-xs font-medium px-2 py-1 bg-surface-2 text-content-tertiary rounded-md border border-border-default">
                        v{editedConfig.version}
                      </span>
                      {editedConfig.is_customized && (
                        <span className="text-xs font-medium px-2 py-1 bg-accent/10 text-accent rounded-md">
                          Customized
                        </span>
                      )}
                    </h2>
                  </div>
                  <p className="text-content-tertiary">{editedConfig.description}</p>
                  <div className="mt-4 flex items-center gap-4 text-xs text-content-muted">
                    <span>ID: {editedConfig.function_id}</span>
                    <span>•</span>
                    <span>v{editedConfig.version}</span>
                    <span>•</span>
                    <span>Last updated: {new Date(editedConfig.last_updated_at).toLocaleString()}</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <label className="flex items-center cursor-pointer">
                    <div className="relative">
                      <input 
                        type="checkbox" 
                        className="sr-only" 
                        checked={editedConfig.is_enabled}
                        onChange={(e) => setEditedConfig({...editedConfig, is_enabled: e.target.checked})}
                      />
                      <div className={`block w-10 h-6 rounded-full transition-colors ${editedConfig.is_enabled ? 'bg-accent' : 'bg-surface-2'}`}></div>
                      <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${editedConfig.is_enabled ? 'transform translate-x-4' : ''}`}></div>
                    </div>
                    <div className="ml-3 text-sm font-medium text-content-secondary">
                      {editedConfig.is_enabled ? 'Enabled' : 'Disabled'}
                    </div>
                  </label>
                </div>
              </div>

              {/* Model Settings */}
              <div className="bg-surface rounded-2xl p-6 shadow-sm border border-border-default">
                <h3 className="text-lg font-bold text-content-primary mb-4 flex items-center gap-2">
                  <SlidersHorizontal className="w-5 h-5 text-content-muted" />
                  Model Configuration
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-content-secondary mb-2">Provider</label>
                    <select
                      value={editedConfig.provider}
                      onChange={(e) => {
                        const newProvider = e.target.value;
                        setEditedConfig({
                          ...editedConfig, 
                          provider: newProvider,
                          model: MODELS[newProvider][0] // Auto-select first model of new provider
                        });
                      }}
                      className="w-full bg-app border border-border-default text-content-primary text-sm rounded-lg focus:ring-accent focus:border-accent p-2.5 appearance-none"
                    >
                      {PROVIDERS.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-content-secondary mb-2">Model</label>
                    <select
                      value={editedConfig.model}
                      onChange={(e) => setEditedConfig({...editedConfig, model: e.target.value})}
                      className="w-full bg-app border border-border-default text-content-primary text-sm rounded-lg focus:ring-accent focus:border-accent p-2.5 appearance-none"
                    >
                      {MODELS[editedConfig.provider]?.map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-content-secondary mb-2">
                      Temperature: {editedConfig.temperature}
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="2"
                      step="0.1"
                      value={editedConfig.temperature}
                      onChange={(e) => setEditedConfig({...editedConfig, temperature: parseFloat(e.target.value)})}
                      className="w-full h-2 bg-surface-2 rounded-lg appearance-none cursor-pointer mt-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-content-secondary mb-2">Max Tokens</label>
                    <input
                      type="number"
                      value={editedConfig.max_tokens}
                      onChange={(e) => setEditedConfig({...editedConfig, max_tokens: parseInt(e.target.value)})}
                      className="w-full bg-app border border-border-default text-content-primary text-sm rounded-lg focus:ring-accent focus:border-accent p-2.5"
                    />
                  </div>
                </div>
              </div>

              {/* Prompt Editor */}
              <div className="bg-surface rounded-2xl p-6 shadow-sm border border-border-default">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-content-primary flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-content-muted" />
                    System Prompt
                  </h3>
                  <button
                    onClick={() => setShowTestPanel(!showTestPanel)}
                    className="text-sm font-medium text-accent hover:text-accent-hover flex items-center gap-1"
                  >
                    {showTestPanel ? 'Hide Test Panel' : 'Test Prompt'}
                  </button>
                </div>
                
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-content-secondary mb-2">System Instructions</label>
                    <textarea
                      value={editedConfig.system_prompt}
                      onChange={(e) => setEditedConfig({...editedConfig, system_prompt: e.target.value})}
                      rows={8}
                      className="w-full bg-surface-2 text-content-primary font-mono text-sm border border-border-strong rounded-xl p-4 focus:ring-2 focus:ring-accent focus:border-transparent outline-none resize-y"
                      placeholder="Enter system instructions..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-content-secondary mb-2">User Prompt Template</label>
                    <textarea
                      value={editedConfig.user_prompt_template}
                      onChange={(e) => setEditedConfig({...editedConfig, user_prompt_template: e.target.value})}
                      rows={4}
                      className="w-full bg-app border border-border-default font-mono text-sm text-content-secondary rounded-xl p-4 focus:ring-2 focus:ring-accent focus:border-transparent outline-none resize-y"
                      placeholder="Enter user prompt template using {{variables}}..."
                    />
                  </div>
                </div>
              </div>

              {/* Test Panel */}
              {showTestPanel && (
                <div className="bg-accent/10 rounded-2xl p-6 border border-accent/20">
                  <h3 className="text-lg font-bold text-accent mb-4 flex items-center gap-2">
                    <Play className="w-5 h-5" />
                    Test Configuration
                  </h3>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-accent mb-2">Sample Input Variables (JSON)</label>
                      <textarea
                        value={testInput}
                        onChange={(e) => setTestInput(e.target.value)}
                        rows={6}
                        className="w-full bg-surface border border-accent/20 rounded-xl p-3 text-sm font-mono text-content-primary focus:ring-2 focus:ring-accent outline-none"
                        placeholder='{"website_content": "..."}'
                      />
                      <button
                        onClick={handleTestPrompt}
                        disabled={isTesting}
                        className="mt-3 w-full inline-flex justify-center items-center gap-2 px-4 py-2 bg-accent text-app text-sm font-medium rounded-lg hover:bg-accent-hover transition-colors disabled:opacity-50"
                      >
                        {isTesting ? 'Running...' : 'Run Test'}
                      </button>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-accent mb-2">Output Preview</label>
                      <div className="w-full h-[196px] bg-surface border border-accent/20 rounded-xl p-3 text-sm font-mono text-content-primary overflow-y-auto whitespace-pre-wrap">
                        {testOutput || <span className="text-content-muted">Run test to see output...</span>}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Footer */}
              <div className="flex items-center justify-between pt-4">
                <button
                  onClick={() => setShowResetConfirm(true)}
                  className="text-sm font-medium text-danger hover:text-danger/80"
                >
                  Reset to Default
                </button>
                <div className="flex items-center gap-3">
                  {showSaved && (
                    <span className="text-sm text-success flex items-center gap-1 font-medium">
                      <CheckCircle2 className="w-4 h-4" />
                      Saved
                    </span>
                  )}
                  <button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="inline-flex items-center gap-2 px-6 py-2.5 bg-accent text-app text-sm font-medium rounded-xl hover:bg-accent-hover transition-colors disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                    {isSaving ? 'Saving...' : 'Save Configuration'}
                  </button>
                </div>
              </div>

            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-content-tertiary">
              Select an AI function from the sidebar to edit its configuration.
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={showResetConfirm}
        title="Reset Function"
        message="Are you sure you want to reset this function to its default settings? Any custom changes will be lost."
        confirmLabel="Reset to Default"
        onConfirm={handleResetToDefault}
        onCancel={() => setShowResetConfirm(false)}
      />

      <ConfirmModal
        isOpen={showResetAllConfirm}
        title="Reset All Functions"
        message="WARNING: This will reset ALL AI functions to their default settings. This action cannot be undone."
        confirmLabel="Reset All"
        onConfirm={handleResetAll}
        onCancel={() => setShowResetAllConfirm(false)}
      />
    </div>
  );
}
