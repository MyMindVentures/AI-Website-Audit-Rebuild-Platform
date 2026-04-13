# System Architecture & Semantic Model

## Overview
AuditOS is an AI-powered website audit and rebuild platform. It analyzes target websites, generates business insights, identifies critical issues, and produces AI-driven content and UI component prompts (Stitch prompts) for website redesigns.

## Architecture Diagram (Textual)
```text
[ Client Browser ]
       |
       v
[ React Frontend (Vite) ]
  |-- Components (`/src/components`)
  |-- State Management (React Hooks)
       |
       +--> [ AI Service (`/src/services/aiService.ts`) ]
       |      |--> Gemini API (@google/genai)
       |
       +--> [ Storage & Auth (`/src/lib/storage.ts`, `firebase.ts`) ]
              |--> Firebase Authentication
              |--> Cloud Firestore (Database)
```

## Module Index
- **/src/components/**: React UI components.
  - `/tabs/`: Specific views for the audit report (Report, Blueprint, Content, etc.).
  - `Dashboard.tsx`, `ProjectsDashboard.tsx`, `ClientsDashboard.tsx`: Main layout and routing components.
  - `LiveAnalysis.tsx`: Orchestrates the sequential AI generation process.
- **/src/lib/**: Core utilities and state management.
  - `firebase.ts`: Firebase initialization and auth.
  - `storage.ts`: Firestore database wrappers (`projectStore`, `clientStore`).
  - `aiConfigStore.ts`: Local storage management for AI prompt configurations.
- **/src/services/**: External integrations.
  - `aiService.ts`: Orchestrates calls to the Gemini API using configurations.
- **/src/data/**: Static data and defaults.
  - `defaultAIConfigs.ts`: Baseline system prompts and schemas for AI agents.
- **/src/types.ts**: Global TypeScript interfaces and type definitions.

## Data Flow
1. **Input**: User provides a website URL and context in `InputEngine.tsx`.
2. **Analysis**: `LiveAnalysis.tsx` orchestrates sequential calls to `aiService.ts`.
3. **AI Generation**: `aiService.ts` fetches configs from `aiConfigStore`, formats prompts, and calls the Gemini API.
4. **Storage**: Results are aggregated into an `AuditData` object and saved to Firestore via `projectStore`.
5. **Presentation**: The `Dashboard` loads the project from Firestore and passes data to respective tab components for rendering.

## Data Schemas
Core schemas are defined in `/src/types.ts`. Key entities include:
- `Project`: Represents a website audit project.
- `Client`: Represents a business entity linked to projects.
- `AuditData`: The aggregated output of all AI analysis steps (Executive Summary, Scores, Blueprint, Content, Stitch Prompts).
- `AIFunctionConfig`: Configuration for individual AI agents (model, prompt, temperature).
