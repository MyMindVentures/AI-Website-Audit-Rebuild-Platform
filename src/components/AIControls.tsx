import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AIFunctionConfig } from '../types';
import { aiConfigStore } from '../lib/aiConfigStore';
import { runAIFunction } from '../services/aiService';
import ConfirmModal from './ui/ConfirmModal';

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
      } catch {
        setTestOutput('Invalid JSON in input variables.');
        setIsTesting(false);
        return;
      }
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
    <div className="bg-app text-white min-h-screen flex flex-col relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-accent/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-500/5 blur-[100px] rounded-full pointer-events-none" />

      {/* Enterprise Header */}
      <motion.header 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="fixed top-0 w-full z-50 bg-app/40 backdrop-blur-xl border-b border-white/5 h-16 flex items-center justify-between px-8"
      >
        <div className="flex items-center gap-6">
          <button 
            onClick={onBack}
            className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-text-muted hover:text-white hover:bg-white/10 transition-all active:scale-90"
          >
            <span className="material-symbols-outlined text-sm">arrow_back</span>
          </button>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-accent text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>psychology</span>
              <span className="font-headline font-black text-lg tracking-tight uppercase tabular-nums">Neural Core</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowResetAllConfirm(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] font-black uppercase tracking-widest hover:bg-red-500/20 transition-all active:scale-95"
          >
            <span className="material-symbols-outlined text-sm">restart_alt</span>
            System Purge
          </button>
        </div>
      </motion.header>

      <div className="flex-1 flex pt-16 overflow-hidden">
        {/* Terminal Sidebar */}
        <aside className="w-80 border-r border-white/5 bg-surface/20 backdrop-blur-md flex flex-col">
          <div className="p-6 space-y-4">
            <div className="relative group">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-text-muted text-sm">search</span>
              <input
                type="text"
                placeholder="Filter engine modules..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white/5 border border-white/5 rounded-xl pl-11 pr-4 py-3 text-xs text-white placeholder:text-white/20 focus:bg-white/10 focus:border-accent/30 outline-none transition-all"
              />
            </div>
            <div className="relative">
              <select
                value={groupFilter}
                onChange={(e) => setGroupFilter(e.target.value)}
                className="w-full appearance-none bg-white/5 border border-white/5 rounded-xl px-5 py-3 text-[10px] font-black uppercase tracking-widest text-text-muted cursor-pointer hover:bg-white/10 outline-none transition-all"
              >
                {groups.map(g => <option key={g} value={g} className="bg-app">{g}</option>)}
              </select>
              <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-text-muted text-sm pointer-events-none">filter_list</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-3 pb-8 space-y-1 custom-scrollbar">
            <div className="px-3 mb-2 flex items-center justify-between">
              <span className="text-[9px] font-black uppercase tracking-[0.2em] text-text-muted/50">Active Components</span>
              <span className="text-[9px] font-bold text-accent tabular-nums">{filteredConfigs.length} Nodes</span>
            </div>
            {filteredConfigs.map(config => (
              <button
                key={config.function_id}
                onClick={() => handleSelectConfig(config)}
                className={`w-full text-left p-4 rounded-2xl transition-all duration-300 group relative ${
                  selectedConfigId === config.function_id
                    ? 'bg-accent/10 border border-accent/20'
                    : 'border border-transparent hover:bg-white/5'
                }`}
              >
                <div className="flex items-start justify-between mb-1.5">
                  <h3 className={`text-xs font-bold transition-colors ${
                    selectedConfigId === config.function_id ? 'text-white' : 'text-text-muted group-hover:text-white'
                  }`}>
                    {config.name}
                  </h3>
                  <div className={`w-1.5 h-1.5 rounded-full mt-1 ${
                    config.is_enabled ? 'bg-accent shadow-[0_0_8px_rgba(124,156,255,0.4)]' : 'bg-white/10'
                  }`} />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-medium text-text-tertiary uppercase tracking-tighter">{config.model}</span>
                  {config.is_customized && (
                    <span className="text-[8px] font-black text-accent uppercase tracking-widest bg-accent/10 px-1.5 rounded">MOD</span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </aside>

        {/* Neural Stage */}
        <main className="flex-1 overflow-y-auto relative p-10 custom-scrollbar">
          <AnimatePresence mode="wait">
            {editedConfig ? (
              <motion.div 
                key={editedConfig.function_id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-4xl mx-auto space-y-12"
              >
                {/* Module Header */}
                <div className="flex items-end justify-between">
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-accent text-[10px] font-black uppercase tracking-[0.2em]">
                      <span className="material-symbols-outlined text-xs">settings_input_component</span>
                      {editedConfig.group}
                    </div>
                    <div>
                      <h2 className="text-4xl font-black tracking-tighter text-white mb-2">{editedConfig.name}</h2>
                      <p className="text-sm text-text-muted max-w-md leading-relaxed">{editedConfig.description}</p>
                    </div>
                  </div>
                  
                  <div className="flex flex-col items-end gap-3 pb-2">
                    <span className="text-[10px] font-black text-text-muted uppercase tracking-widest lowercase">Status Check</span>
                    <button 
                      onClick={() => setEditedConfig({...editedConfig, is_enabled: !editedConfig.is_enabled})}
                      className={`relative w-14 h-7 rounded-full transition-all duration-500 border ${
                        editedConfig.is_enabled ? 'bg-accent/20 border-accent/40 shadow-[0_0_20px_rgba(124,156,255,0.2)]' : 'bg-white/5 border-white/10'
                      }`}
                    >
                      <div className={`absolute top-1 transition-all duration-500 w-5 h-5 rounded-full ${
                        editedConfig.is_enabled ? 'right-1 bg-accent' : 'left-1 bg-white/20'
                      }`} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-12 gap-8">
                  {/* Protocol Editors */}
                  <div className="col-span-12 lg:col-span-8 space-y-8">
                    {/* System Prompt */}
                    <div className="bg-surface/40 backdrop-blur-2xl border border-white/5 rounded-3xl overflow-hidden">
                      <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="material-symbols-outlined text-accent text-sm">terminal</span>
                          <span className="text-[10px] font-black uppercase tracking-widest text-white">System Protocol</span>
                        </div>
                        <button
                          onClick={() => setShowTestPanel(!showTestPanel)}
                          className={`flex items-center gap-2 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                            showTestPanel ? 'bg-accent text-white' : 'bg-white/5 text-text-muted hover:text-white'
                          }`}
                        >
                          <span className="material-symbols-outlined text-xs">science</span>
                          Sandbox
                        </button>
                      </div>
                      <div className="p-1">
                        <textarea
                          value={editedConfig.system_prompt}
                          onChange={(e) => setEditedConfig({...editedConfig, system_prompt: e.target.value})}
                          className="w-full bg-transparent p-6 text-sm font-mono leading-relaxed text-text-muted focus:text-white outline-none min-h-[300px] transition-colors resize-none"
                          placeholder="Inject system constraints here..."
                        />
                      </div>
                    </div>

                    {/* Template */}
                    <div className="bg-surface/40 backdrop-blur-2xl border border-white/5 rounded-3xl overflow-hidden">
                      <div className="px-6 py-4 border-b border-white/5 flex items-center gap-3">
                        <span className="material-symbols-outlined text-accent text-sm">hub</span>
                        <span className="text-[10px] font-black uppercase tracking-widest text-white">Template Mapping</span>
                      </div>
                      <div className="p-1">
                        <textarea
                          value={editedConfig.user_prompt_template}
                          onChange={(e) => setEditedConfig({...editedConfig, user_prompt_template: e.target.value})}
                          className="w-full bg-transparent p-6 text-sm font-mono leading-relaxed text-text-muted focus:text-white outline-none min-h-[120px] transition-colors resize-none"
                          placeholder="Define {{variable}} injection map..."
                        />
                      </div>
                    </div>
                  </div>

                  {/* Engine Config */}
                  <div className="col-span-12 lg:col-span-4 space-y-8">
                    {/* Core Parameters */}
                    <div className="bg-surface/40 backdrop-blur-2xl border border-white/5 rounded-3xl p-6 space-y-6">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="material-symbols-outlined text-accent text-lg">tune</span>
                        <span className="text-[10px] font-black uppercase tracking-widest text-white">Parameters</span>
                      </div>

                      <div className="space-y-4">
                        <div className="space-y-2">
                          <label className="text-[9px] font-black uppercase tracking-widest text-text-tertiary px-1">Provider</label>
                          <div className="relative">
                            <select
                              value={editedConfig.provider}
                              onChange={(e) => {
                                const newProvider = e.target.value;
                                setEditedConfig({
                                  ...editedConfig,
                                  provider: newProvider,
                                  model: MODELS[newProvider][0]
                                });
                              }}
                              className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-3 text-xs font-bold text-white outline-none focus:border-accent/30 appearance-none cursor-pointer"
                            >
                              {PROVIDERS.map(p => <option key={p} value={p} className="bg-app">{p}</option>)}
                            </select>
                            <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-text-muted text-sm pointer-events-none">expand_more</span>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="text-[9px] font-black uppercase tracking-widest text-text-tertiary px-1">Logic Model</label>
                          <div className="relative">
                            <select
                              value={editedConfig.model}
                              onChange={(e) => setEditedConfig({...editedConfig, model: e.target.value})}
                              className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-3 text-xs font-bold text-white outline-none focus:border-accent/30 appearance-none cursor-pointer"
                            >
                              {MODELS[editedConfig.provider]?.map(m => <option key={m} value={m} className="bg-app">{m}</option>)}
                            </select>
                            <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-text-muted text-sm pointer-events-none">expand_more</span>
                          </div>
                        </div>
                      </div>

                      <div className="hr border-t border-white/5" />

                      <div className="space-y-4">
                        <div className="flex justify-between items-center mb-1">
                          <label className="text-[9px] font-black uppercase tracking-widest text-text-tertiary px-1">Entropy</label>
                          <span className="text-[10px] font-bold text-accent tabular-nums bg-accent/10 px-2 py-0.5 rounded">{editedConfig.temperature.toFixed(1)}</span>
                        </div>
                        <input
                          type="range"
                          min="0" max="1" step="0.1"
                          value={editedConfig.temperature}
                          onChange={(e) => setEditedConfig({...editedConfig, temperature: parseFloat(e.target.value)})}
                          className="w-full h-1.5 bg-white/5 rounded-full appearance-none cursor-pointer accent-accent"
                        />
                        <div className="flex justify-between text-[8px] font-black text-text-tertiary uppercase tracking-tighter opacity-50 px-1">
                          <span>Deterministic</span>
                          <span>Creative</span>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                           <label className="text-[9px] font-black uppercase tracking-widest text-text-tertiary px-1">Max Tokens</label>
                           <input
                             type="number"
                             value={editedConfig.max_tokens}
                             onChange={(e) => setEditedConfig({...editedConfig, max_tokens: parseInt(e.target.value)})}
                             className="w-20 bg-white/5 border border-white/5 rounded-lg px-2 py-1 text-xs font-black text-white text-right outline-none focus:border-accent/30"
                           />
                        </div>
                      </div>
                    </div>

                    {/* Stats Card */}
                    <div className="bg-gradient-to-br from-accent/10 to-transparent border border-accent/10 rounded-3xl p-6">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <div className="text-[8px] font-black text-text-muted uppercase tracking-widest">Efficiency</div>
                          <div className="text-xl font-black text-white">99.2%</div>
                        </div>
                        <div className="space-y-1">
                          <div className="text-[8px] font-black text-text-muted uppercase tracking-widest">Calibration</div>
                          <div className="text-xl font-black text-white">v{editedConfig.version}.0</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Sandbox Overlay */}
                <AnimatePresence>
                  {showTestPanel && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      className="bg-surface border border-white/5 rounded-[32px] overflow-hidden shadow-[0_32px_64px_rgba(0,0,0,0.6)]"
                    >
                      <div className="px-8 py-6 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
                         <div className="flex items-center gap-3">
                           <div className="w-10 h-10 rounded-2xl bg-accent/10 flex items-center justify-center text-accent">
                             <span className="material-symbols-outlined">science</span>
                           </div>
                           <div>
                             <h4 className="font-headline font-black text-lg text-white">Neural Sandbox</h4>
                             <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Test payload diagnostics</p>
                           </div>
                         </div>
                         <button onClick={() => setShowTestPanel(false)} className="text-text-muted hover:text-white transition-colors">
                           <span className="material-symbols-outlined">close</span>
                         </button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2">
                        <div className="p-8 border-r border-white/5 space-y-4">
                          <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-text-muted">
                            <span>Input Payload (JSON)</span>
                            <span className="text-accent/40">Ready</span>
                          </div>
                          <textarea
                            value={testInput}
                            onChange={(e) => setTestInput(e.target.value)}
                            className="w-full bg-white/5 border border-white/5 rounded-2xl p-6 text-sm font-mono text-white outline-none min-h-[300px] focus:border-accent/30 transition-all resize-none"
                            placeholder='{&#10;  "data": "Sample content..."&#10;}'
                          />
                          <button
                            onClick={handleTestPrompt}
                            disabled={isTesting}
                            className="w-full bg-white text-black font-headline font-black py-4 rounded-2xl shadow-lg hover:bg-accent hover:text-white transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2 uppercase tracking-widest text-xs"
                          >
                            {isTesting ? <span className="material-symbols-outlined animate-spin">sync</span> : <span className="material-symbols-outlined">play_arrow</span>}
                            {isTesting ? 'Computing...' : 'Run Diagnostics'}
                          </button>
                        </div>
                        <div className="p-8 bg-black/20 space-y-4">
                          <div className="text-[10px] font-black uppercase tracking-widest text-text-muted">Output Stream</div>
                          <div className="w-full h-[364px] rounded-2xl bg-white/[0.02] border border-white/5 p-6 text-xs font-mono text-text-tertiary overflow-y-auto whitespace-pre-wrap selection:bg-accent/30">
                            {testOutput || <span className="opacity-20 flex flex-col items-center justify-center h-full gap-4"><span className="material-symbols-outlined text-4xl">terminal</span>Waiting for execution...</span>}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Footer Action Bar */}
                <div className="h-40" /> {/* Spacer */}
                <div className="fixed bottom-0 left-80 right-0 p-10 pointer-events-none z-50 flex justify-center">
                  <motion.div 
                    initial={{ y: 50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="pointer-events-auto bg-surface/80 backdrop-blur-2xl border border-white/10 p-2 pl-8 rounded-full shadow-[0_32px_64px_rgba(0,0,0,0.4)] flex items-center gap-8"
                  >
                    <button
                      onClick={() => setShowResetConfirm(true)}
                      className="text-[10px] font-black uppercase tracking-widest text-text-tertiary hover:text-white transition-colors"
                    >
                      Reset Logic
                    </button>
                    <div className="w-px h-6 bg-white/10" />
                    <button
                      onClick={handleSave}
                      disabled={isSaving}
                      className={`relative px-10 py-3 rounded-full font-headline font-black text-xs uppercase tracking-widest transition-all duration-500 overflow-hidden flex items-center justify-center gap-3 ${
                        showSaved ? 'bg-green-500 text-white' : 'bg-white text-black hover:bg-accent hover:text-white shadow-xl shadow-white/5'
                      } disabled:opacity-50`}
                    >
                      {isSaving ? <span className="material-symbols-outlined animate-spin text-sm">sync</span> : null}
                      {showSaved ? (
                        <>
                          <span className="material-symbols-outlined text-sm">check</span>
                          Persisted
                        </>
                      ) : (
                        <>
                          <span className="material-symbols-outlined text-sm">save</span>
                          Commit Changes
                        </>
                      )}
                    </button>
                  </motion.div>
                </div>
              </motion.div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-text-tertiary gap-6 opacity-30 select-none">
                <div className="w-32 h-32 rounded-full border-2 border-dashed border-white/20 flex items-center justify-center">
                  <span className="material-symbols-outlined text-6xl">psychology_alt</span>
                </div>
                <div className="text-center">
                   <p className="text-sm font-black uppercase tracking-[0.3em]">Protocol Idle</p>
                   <p className="text-[10px] font-bold mt-2">Select a neural node to begin calibration</p>
                </div>
              </div>
            )}
          </AnimatePresence>
        </main>
      </div>

      <ConfirmModal
        isOpen={showResetConfirm}
        title="Logic Override"
        message="Are you sure you want to restore this module to factory specifications? All calibrations will be lost."
        confirmLabel="Reset Module"
        onConfirm={handleResetToDefault}
        onCancel={() => setShowResetConfirm(false)}
      />
      <ConfirmModal
        isOpen={showResetAllConfirm}
        title="Protocol Zero"
        message="WARNING: This will purge ALL custom neural logic across the entire platform. This cannot be undone."
        confirmLabel="Execute Purge"
        onConfirm={handleResetAll}
        onCancel={() => setShowResetAllConfirm(false)}
      />
    </div>
  );
}

