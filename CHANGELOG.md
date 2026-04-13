# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- `AGENTS.md`: Strict guardrails, coding instructions, and diff mandates for AI agents.
- `ARCHITECTURE.md`: High-level system architecture, data flow, and module overview.
- `README.md`: Environment setup, build/run/test instructions, CI/CD flow, and contribution guide.
- `API_CONTRACTS.md`: Data schemas, external API contracts, and internal storage APIs.
- `INDEX.md`: Central module and documentation index.
- `TASKLIST.md`: Auto-updating task list for project tracking.
- `CHANGELOG.md`: Record of all significant code changes.

### Changed
- **Architectural Refactoring**:
  - Extracted heavy orchestration logic from `LiveAnalysis.tsx` into a new custom hook `useLiveAnalysis.ts` to enforce separation of concerns between UI and business logic.
  - Split the monolithic `storage.ts` file into `projectStore.ts` and `clientStore.ts` to adhere to the Single Responsibility Principle.
  - Updated all internal imports to reflect the new storage module structure.
- Refined Audit UI to ensure all AI-generated data is accurately reflected across all sections.
- Replaced native `window.confirm` and `alert` calls with a custom `ConfirmModal` component in `ProjectsDashboard.tsx`, `ClientsDashboard.tsx`, `ClientDetailView.tsx`, and `AIControls.tsx` to ensure compatibility within iFrame environments.
