# AI Agent Instructions & Guardrails

These instructions dictate the behavior of AI coding agents working on this repository. The system automatically loads this file to guide agent behavior.

## Strict Guardrails
- **Architecture Boundaries**: Maintain strict separation of concerns between UI components (`/src/components`), state/storage (`/src/lib`), and external services (`/src/services`).
- **Naming Conventions**: Use PascalCase for React components, camelCase for functions and variables, and UPPER_SNAKE_CASE for constants.
- **Typing Rules**: Strict TypeScript is mandatory. Avoid `any`. Define interfaces in `/src/types.ts`.
- **Error Handling**: Use the central `handleFirestoreError` for database operations. Do not swallow errors; surface them to the UI or log them clearly.
- **Security**: Never expose API keys in client-side code (except Vite public env vars). Validate all data before writing to Firestore.
- **No Breaking Changes**: Do not introduce breaking changes to data schemas without explicit versioning or migration strategies.

## Coding Agent Instructions
- **Deterministic Edits**: Make precise, atomic changes.
- **No Side Effects**: Ensure functions are pure where possible. Document unavoidable side effects.
- **Preserve Style**: Adhere to the existing Tailwind CSS utility class patterns and Lucide React icon usage.
- **Documentation Sync**: Update relevant documentation and inline comments when modifying complex logic.

## Code Diff Mandate
Before executing a code edit, the agent must internally verify:
1. Purpose of the change.
2. Scope and affected modules.
3. Backward compatibility (especially for database schemas).
4. Potential risks.

## Inline Function Documentation
Every new or significantly modified complex function must include JSDoc comments detailing:
- Signature & Purpose
- Inputs (Params)
- Outputs (Returns)
- Side effects (e.g., writes to DB)
- Edge cases handled

## Testing & Quality
- Ensure robust error handling for all AI service calls and database transactions.
- Maintain existing folder structure. Do not relocate files without updating all imports.
- Validate data structures against defined TypeScript interfaces before saving.
