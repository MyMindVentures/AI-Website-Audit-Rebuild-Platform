# AuditOS - Project Overview & Developer Guide

## Overview
AuditOS is an AI-powered website audit and rebuild platform. It analyzes target websites, generates business insights, identifies critical issues, and produces AI-driven content and UI component prompts (Stitch prompts) for website redesigns.

## Environment Setup
1. **Prerequisites**: Node.js (v18+), npm.
2. **Installation**:
   ```bash
   npm install
   ```
3. **Environment Variables**:
   Create a `.env` file based on `.env.example` (if present) or ensure Firebase configuration is provided via `firebase-applet-config.json` or environment variables.
   Required variables typically include:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`

## Build, Run, and Test Instructions
- **Development Server**:
  ```bash
  npm run dev
  ```
  Runs the app in development mode on port 3000.
- **Production Build**:
  ```bash
  npm run build
  ```
  Builds the app for production to the `dist` folder.
- **Linting**:
  ```bash
  npm run lint
  ```
- **Testing**:
  *(Note: Test suite to be implemented. All new functions must include unit tests covering normal, edge, and failure cases.)*
  ```bash
  npm run test
  ```

## CI/CD Flow
1. **Pre-commit**: Developers must run linting, formatting, and type-checking before committing.
2. **Pull Request**: Automated checks run `npm run lint` and `npm run build`.
3. **Merge**: Merging to the `main` branch triggers a production build and deployment to the hosting environment (e.g., Firebase Hosting or Vercel).

## Contribution Guide
1. **Adhere to Guardrails**: All contributions MUST strictly follow the rules defined in `AGENTS.md`.
2. **Branching**: Use feature branches (`feature/your-feature-name`).
3. **Documentation**: Update `INDEX.md`, `API_CONTRACTS.md`, and inline JSDoc comments for any architectural or functional changes.
4. **Changelog**: Add an entry to `CHANGELOG.md` for every significant diff.
5. **Testing**: Ensure all new logic is covered by tests.
