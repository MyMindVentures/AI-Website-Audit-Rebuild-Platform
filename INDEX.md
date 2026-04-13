# Central Module & Documentation Index

## Documentation
- `AGENTS.md`: Strict guardrails, coding instructions, and diff mandates for AI agents.
- `ARCHITECTURE.md`: High-level system architecture, data flow, and module overview.
- `README.md`: Environment setup, build/run/test instructions, CI/CD flow, and contribution guide.
- `API_CONTRACTS.md`: Data schemas, external API contracts, and internal storage APIs.
- `TASKLIST.md`: Auto-updating task list for project tracking.
- `CHANGELOG.md`: Record of all significant code changes.

## Source Code (`/src`)

### Components (`/src/components`)
- `App.tsx`: Main application router and state provider.
- `Dashboard.tsx`: Main layout wrapper for project views.
- `ProjectsDashboard.tsx`: UI for listing and managing projects.
- `ClientsDashboard.tsx`: UI for listing and managing clients.
- `ClientDetailView.tsx`: UI for viewing specific client details and linked projects.
- `LiveAnalysis.tsx`: UI and orchestration for the sequential AI analysis process.
- `AIControls.tsx`: UI for managing AI prompt configurations.
- `InputEngine.tsx`: Initial form for starting a new project analysis.
- **/tabs/**: Sub-components for the project dashboard.
  - `ReportTab.tsx`: Displays the executive summary and critical issues.
  - `BusinessAudienceTab.tsx`: Displays business understanding and target audience data.
  - `ScoresTab.tsx`: Displays UX/UI/SEO scores.
  - `ImprovementsTab.tsx`: Displays quick wins and revenue opportunities.
  - `BlueprintTab.tsx`: Displays the generated sitemap and page structures.
  - `ContentTab.tsx`: UI for generating and editing page content.
  - `StitchTab.tsx`: UI for viewing and copying Stitch UI prompts.
  - `PreviewTab.tsx`: UI for deploying the rebuilt website.
  - `NotesTab.tsx`: UI for project-specific notes.
  - `AnalysisLogTab.tsx`: Displays the step-by-step log of the live analysis.
- **/ui/**: Reusable UI elements.
  - `ConfirmModal.tsx`: Standardized confirmation dialog.

### Services (`/src/services`)
- `aiService.ts`: Core integration with the Gemini API. Exposes `runAIFunction`.

### Library & State (`/src/lib`)
- `firebase.ts`: Firebase initialization and auth configuration.
- `projectStore.ts`: Firestore database wrapper for Project entities.
- `clientStore.ts`: Firestore database wrapper for Client entities.
- `aiConfigStore.ts`: Local storage management for AI configurations.

### Hooks (`/src/hooks`)
- `useFirestore.ts`: React hooks for subscribing to Firestore collections.
- `useLiveAnalysis.ts`: Custom hook managing the sequential AI analysis orchestration state.
- `/src/data/defaultAIConfigs.ts`: Default system prompts and schemas.
- `/src/types.ts`: Global TypeScript interfaces and enums.
