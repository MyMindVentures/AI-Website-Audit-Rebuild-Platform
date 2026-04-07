import { AIFunctionConfig } from '../types';
import { DEFAULT_AI_CONFIGS } from '../data/defaultAIConfigs';

const STORAGE_KEY = 'ai_audit_function_configs';

export const aiConfigStore = {
  listAIFunctionConfigs: (): AIFunctionConfig[] => {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      // Initialize with defaults if empty
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_AI_CONFIGS));
      return DEFAULT_AI_CONFIGS;
    }
    return JSON.parse(data);
  },

  getAIFunctionConfig: (functionId: string): AIFunctionConfig | undefined => {
    const configs = aiConfigStore.listAIFunctionConfigs();
    return configs.find(c => c.function_id === functionId);
  },

  updateAIFunctionConfig: (functionId: string, updates: Partial<AIFunctionConfig>): AIFunctionConfig => {
    const configs = aiConfigStore.listAIFunctionConfigs();
    const index = configs.findIndex(c => c.function_id === functionId);
    if (index === -1) throw new Error('AI Function Config not found');

    const updatedConfig = {
      ...configs[index],
      ...updates,
      is_customized: true,
      version: configs[index].version + 1,
      last_updated_at: new Date().toISOString(),
      last_updated_by: 'local_user'
    };
    
    configs[index] = updatedConfig;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(configs));
    return updatedConfig;
  },

  resetAIFunctionConfig: (functionId: string): AIFunctionConfig => {
    const configs = aiConfigStore.listAIFunctionConfigs();
    const index = configs.findIndex(c => c.function_id === functionId);
    if (index === -1) throw new Error('AI Function Config not found');

    const defaultConfig = DEFAULT_AI_CONFIGS.find(c => c.function_id === functionId);
    if (!defaultConfig) throw new Error('Default config not found');

    configs[index] = { ...defaultConfig };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(configs));
    return configs[index];
  },

  resetAllAIFunctionConfigs: (): void => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_AI_CONFIGS));
  },

  duplicateAIFunctionConfig: (functionId: string): AIFunctionConfig => {
    const configs = aiConfigStore.listAIFunctionConfigs();
    const sourceConfig = configs.find(c => c.function_id === functionId);
    if (!sourceConfig) throw new Error('Source config not found');

    const newConfig: AIFunctionConfig = {
      ...sourceConfig,
      function_id: `${sourceConfig.function_id}_copy_${Date.now()}`,
      name: `${sourceConfig.name} (Copy)`,
      is_customized: true,
      version: 1,
      last_updated_at: new Date().toISOString(),
      last_updated_by: 'local_user'
    };

    configs.push(newConfig);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(configs));
    return newConfig;
  }
};
