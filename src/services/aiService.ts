import { GoogleGenAI, Type } from "@google/genai";
import { aiConfigStore } from "../lib/aiConfigStore";
import { AuditData, BusinessUnderstanding, TargetAudience, WebsitePurpose, AuditScores, Blueprint, StitchPrompt, ExecutiveSummary } from "../types";

// Initialize Gemini API
// Note: We use process.env.GEMINI_API_KEY as per guidelines
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Helper to replace template variables
const fillTemplate = (template: string, variables: Record<string, string>) => {
  let result = template;
  for (const [key, value] of Object.entries(variables)) {
    result = result.replace(new RegExp(`{{${key}}}`, 'g'), value);
  }
  return result;
};

export const runAIFunction = async (functionId: string, variables: Record<string, string>, responseSchema?: any) => {
  const config = aiConfigStore.getAIFunctionConfig(functionId);
  if (!config) throw new Error(`AI Function Config not found: ${functionId}`);

  const prompt = fillTemplate(config.user_prompt_template, variables);
  
  // Map models (default to gemini-3.1-pro-preview for complex tasks, flash for simpler ones)
  let model = "gemini-3-flash-preview";
  if (config.model.includes("gpt-4") || config.model.includes("claude-3-5")) {
    model = "gemini-3.1-pro-preview";
  }

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      systemInstruction: config.system_prompt,
      temperature: config.temperature,
      maxOutputTokens: Math.max(config.max_tokens, 2048), // Force at least 2048 to prevent truncation
      responseMimeType: responseSchema ? "application/json" : "text/plain",
      responseSchema: responseSchema,
      tools: [{ urlContext: {} }] // Enable URL context for all calls so it can read the website
    }
  });

  if (responseSchema) {
    const text = response.text || "{}";
    try {
      return JSON.parse(text);
    } catch (e) {
      console.warn("Failed to parse JSON response, attempting to fix...", text);
      
      // 1. Try to extract from markdown
      try {
        const match = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
        if (match) return JSON.parse(match[1]);
      } catch (e2) {}

      // 2. Try to fix truncated JSON
      try {
        let fixed = text.trim();
        // Remove trailing comma if present
        fixed = fixed.replace(/,\s*$/, '');
        
        // Try to close unclosed strings
        const quoteCount = (fixed.match(/(?<!\\)"/g) || []).length;
        if (quoteCount % 2 !== 0) {
          fixed += '"';
        }
        
        const openBraces = (fixed.match(/\{/g) || []).length;
        const closeBraces = (fixed.match(/\}/g) || []).length;
        const openBrackets = (fixed.match(/\[/g) || []).length;
        const closeBrackets = (fixed.match(/\]/g) || []).length;
        
        for (let i = 0; i < openBrackets - closeBrackets; i++) fixed += ']';
        for (let i = 0; i < openBraces - closeBraces; i++) fixed += '}';
        
        return JSON.parse(fixed);
      } catch (e3) {}

      console.error("Completely failed to parse JSON, returning fallback object.");
      // Return a fallback object based on the schema to prevent app crashes
      return createFallbackObject(responseSchema);
    }
  }

  return response.text;
};

// Helper to create a fallback object based on the schema
const createFallbackObject = (schema: any): any => {
  if (!schema || schema.type !== Type.OBJECT || !schema.properties) return {};
  const obj: any = {};
  for (const [key, prop] of Object.entries(schema.properties)) {
    const p = prop as any;
    if (p.type === Type.STRING) obj[key] = "";
    else if (p.type === Type.INTEGER || p.type === Type.NUMBER) obj[key] = 0;
    else if (p.type === Type.BOOLEAN) obj[key] = false;
    else if (p.type === Type.ARRAY) obj[key] = [];
    else if (p.type === Type.OBJECT) obj[key] = {};
    else obj[key] = null;
  }
  return obj;
};

export const aiService = {
  generateBusinessUnderstanding: async (url: string): Promise<BusinessUnderstanding> => {
    return runAIFunction("business_understanding_generator", { website_content: url }, {
      type: Type.OBJECT,
      properties: {
        what_the_company_does: { type: Type.STRING },
        products_or_services: { type: Type.ARRAY, items: { type: Type.STRING } },
        value_proposition: { type: Type.STRING },
        business_model: { type: Type.STRING },
        industry: { type: Type.STRING },
        confidence: { type: Type.STRING }
      },
      required: ["what_the_company_does", "products_or_services", "value_proposition", "business_model", "industry", "confidence"]
    });
  },

  generateTargetAudience: async (url: string, businessContext: string): Promise<TargetAudience> => {
    return runAIFunction("target_audience_analyzer", { website_content: url, business_context: businessContext }, {
      type: Type.OBJECT,
      properties: {
        primary_audience: { type: Type.STRING },
        audience_type: { type: Type.STRING },
        audience_intent: { type: Type.STRING },
        pain_points: { type: Type.ARRAY, items: { type: Type.STRING } },
        desired_outcomes: { type: Type.ARRAY, items: { type: Type.STRING } },
        level_of_awareness: { type: Type.STRING },
        confidence: { type: Type.STRING }
      },
      required: ["primary_audience", "audience_type", "audience_intent", "pain_points", "desired_outcomes", "level_of_awareness", "confidence"]
    });
  },

  generateWebsitePurpose: async (url: string): Promise<WebsitePurpose> => {
    return runAIFunction("website_purpose_analyzer", { website_content: url }, {
      type: Type.OBJECT,
      properties: {
        main_goal: { type: Type.STRING },
        secondary_goals: { type: Type.ARRAY, items: { type: Type.STRING } },
        conversion_actions: { type: Type.ARRAY, items: { type: Type.STRING } },
        conversion_type: { type: Type.STRING },
        funnel_complexity: { type: Type.STRING },
        confidence: { type: Type.STRING }
      },
      required: ["main_goal", "secondary_goals", "conversion_actions", "conversion_type", "funnel_complexity", "confidence"]
    });
  },

  generateExecutiveSummary: async (auditDataStr: string): Promise<ExecutiveSummary> => {
    return runAIFunction("executive_summary_generator", { audit_data: auditDataStr }, {
      type: Type.OBJECT,
      properties: {
        summary_title: { type: Type.STRING },
        executive_summary: { type: Type.STRING },
        main_problem: { type: Type.STRING },
        main_opportunity: { type: Type.STRING },
        confidence: { type: Type.STRING }
      },
      required: ["summary_title", "executive_summary", "main_problem", "main_opportunity", "confidence"]
    });
  },

  generateScores: async (auditFindings: string): Promise<AuditScores> => {
    return runAIFunction("score_generator", { audit_findings: auditFindings }, {
      type: Type.OBJECT,
      properties: {
        overall: { type: Type.INTEGER },
        ux: { type: Type.INTEGER },
        ui: { type: Type.INTEGER },
        seo: { type: Type.INTEGER },
        cro: { type: Type.INTEGER },
        copy: { type: Type.INTEGER }
      },
      required: ["overall", "ux", "ui", "seo", "cro", "copy"]
    });
  },

  generateCriticalIssues: async (auditDataStr: string): Promise<string[]> => {
    const res = await runAIFunction("critical_issues_generator", { audit_data: auditDataStr }, {
      type: Type.OBJECT,
      properties: {
        issues: { type: Type.ARRAY, items: { type: Type.STRING } }
      },
      required: ["issues"]
    });
    return res.issues || [];
  },

  generateQuickWins: async (auditDataStr: string): Promise<string[]> => {
    const res = await runAIFunction("quick_wins_generator", { audit_data: auditDataStr }, {
      type: Type.OBJECT,
      properties: {
        wins: { type: Type.ARRAY, items: { type: Type.STRING } }
      },
      required: ["wins"]
    });
    return res.wins || [];
  },

  generateRevenueOpportunities: async (url: string, businessContext: string): Promise<string[]> => {
    const res = await runAIFunction("revenue_opportunities_generator", { website_data: url, business_context: businessContext }, {
      type: Type.OBJECT,
      properties: {
        opportunities: { type: Type.ARRAY, items: { type: Type.STRING } }
      },
      required: ["opportunities"]
    });
    return res.opportunities || [];
  },

  generateBlueprint: async (context: string): Promise<Blueprint> => {
    return runAIFunction("redesign_blueprint_generator", { context }, {
      type: Type.OBJECT,
      properties: {
        sitemap: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              path: { type: Type.STRING },
              status: { type: Type.STRING }
            },
            required: ["name", "path", "status"]
          }
        },
        page_structures: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              page: { type: Type.STRING },
              sections: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["page", "sections"]
          }
        }
      },
      required: ["sitemap", "page_structures"]
    });
  },

  generateStitchPrompts: async (context: string): Promise<StitchPrompt[]> => {
    const res = await runAIFunction("stitch_prompt_generator", { context }, {
      type: Type.OBJECT,
      properties: {
        prompts: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              page_name: { type: Type.STRING },
              prompt_text: { type: Type.STRING },
              sections: { type: Type.ARRAY, items: { type: Type.STRING } },
              design_style: { type: Type.STRING },
              conversion_goal: { type: Type.STRING }
            },
            required: ["id", "page_name", "prompt_text", "sections", "design_style", "conversion_goal"]
          }
        }
      },
      required: ["prompts"]
    });
    
    return (res.prompts || []).map((p: any) => ({
      ...p,
      status: 'pending',
      retry_count: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }));
  },

  generatePageContent: async (pageDetails: string): Promise<any> => {
    return runAIFunction("page_content_generator", { page_details: pageDetails }, {
      type: Type.OBJECT,
      properties: {
        sections: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              section_name: { type: Type.STRING },
              purpose: { type: Type.STRING },
              content: { type: Type.OBJECT }
            },
            required: ["section_name", "purpose", "content"]
          }
        }
      },
      required: ["sections"]
    });
  },

  regenerateSectionContent: async (content: string, tone: string, style: string): Promise<any> => {
    return runAIFunction("section_content_rewriter", { content, tone, style }, {
      type: Type.OBJECT,
      properties: {
        content: { type: Type.OBJECT }
      },
      required: ["content"]
    });
  },

  generateLiveFinding: async (stepName: string, context: string): Promise<string> => {
    const res = await runAIFunction("live_analysis_finding_generator", { step_name: stepName, context }, {
      type: Type.OBJECT,
      properties: {
        finding: { type: Type.STRING }
      },
      required: ["finding"]
    });
    return res.finding || "Analysis complete.";
  }
};
