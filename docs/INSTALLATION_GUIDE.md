# AstraFlame Installation Guide

**Project:** AstraFlame · **Team:** Team Ocean · **Event:** NASA Space Apps Challenge 2026

## Prerequisites
- **Node.js:** `v24.x` (see `.nvmrc`)
- **npm:** `v11.x` or compatible workspace-enabled npm

## Quick Start

1. **Install dependencies:**
   ```sh
   npm ci
   ```

2. **Start the local development server:**
   ```sh
   npm run dev
   ```
   Open [http://127.0.0.1:3000](http://127.0.0.1:3000) in your browser.

3. **Run the full verification pipeline:**
   ```sh
   npm run check
   ```
   This executes ESLint, TypeScript type-checking, Vitest unit & property tests, SHA-256 data validation, science benchmark evaluations, security/rights checks, and the production Next.js build.

## Optional Campaign Database
The research observatory, Challenge Mode, Model Lab, Atlas, Compare, Gaps, and Mission Brief run with zero external secrets or databases. For optional server-side mission persistence under `/missions/play`, configure a PostgreSQL instance using the variables documented in `.env.example`.
