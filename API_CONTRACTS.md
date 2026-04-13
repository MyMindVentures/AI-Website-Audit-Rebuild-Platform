# API Contracts & Data Schemas

## 1. External APIs
### Gemini AI Service (`/src/services/aiService.ts`)
- **Contract**: Orchestrates calls to the Gemini API (`@google/genai`).
- **Function**: `runAIFunction(functionId: string, variables: Record<string, any>)`
- **Input**: 
  - `functionId`: String matching a defined AI configuration.
  - `variables`: JSON object containing dynamic data to inject into the prompt template.
- **Output**: Returns a parsed JSON object or a raw string depending on the configuration's `responseSchema`.
- **Error Handling**: Catches API failures, attempts JSON repair if parsing fails, and falls back to a safe default object.

## 2. Database Schemas (Firestore)
Defined in `/src/types.ts`.

### `Project`
```typescript
interface Project {
  id: string;
  client_id?: string;
  project_name: string;
  website_url: string;
  company_name: string;
  niche: string;
  target_audience: string;
  analysis_depth: 'quick' | 'standard' | 'deep';
  status: ProjectStatus;
  created_at: string;
  updated_at: string;
  overall_score: number;
  audit_data?: AuditData;
  content_pages?: ContentPage[];
  notes?: string;
  preview_url?: string;
  analysis_log?: AnalysisStep[];
}
```

### `Client`
```typescript
interface Client {
  id: string;
  client_name: string;
  company_name: string;
  website_url: string;
  email: string;
  phone: string;
  location: string;
  niche: string;
  status: ClientStatus;
  deal_value?: number;
  notes?: ClientNote[];
  linked_project_ids: string[];
  created_at: string;
  updated_at: string;
}
```

### `AuditData`
```typescript
interface AuditData {
  business_understanding?: any;
  target_audience?: any;
  website_purpose?: any;
  executive_summary?: ExecutiveSummary;
  scores?: any;
  critical_issues?: string[];
  quick_wins?: string[];
  revenue_opportunities?: string[];
  blueprint?: any;
  stitch_prompts: StitchPrompt[];
}
```

## 3. Internal Storage APIs (`/src/lib/storage.ts`)
- `projectStore`: CRUD operations for `Project` entities.
- `clientStore`: CRUD operations for `Client` entities.
- **Contract**: All database operations must use the `handleFirestoreError` utility to ensure consistent error surfacing.
