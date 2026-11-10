# AstraFlame System Architecture

**Project:** AstraFlame · **Team:** Team Ocean · **Event:** NASA Space Apps Challenge 2026

## 1. Monorepo Structure

AstraFlame is organized as an npm workspaces monorepo separating shared schemas, scientific computation, mission rules, and the Next.js web observatory:

- `packages/shared` (`@astraflame/shared`): Zod validation schemas, canonical condition types, API contracts, and equipment definitions.
- `packages/science` (`@astraflame/science`): Primary-source catalog validation, SHA-256 integrity verification, 78-record flight corpus exports, 4-rung evidence ladder, exploration atmosphere profiles, and multi-criteria Euclidean-Gaussian ranker.
- `packages/game-core` (`@astraflame/game-core`): Deterministic mission state machine and server-side grading rules.
- `apps/web` (`@astraflame/web`): Next.js 16 App Router application with React 19, Three.js WebGL/3D flow-duct chamber, and server/client scientific views.
- `data/`: Canonical JSON datasets (`experiments.json`, `saffire.json`, `luci.json`, `findings.json`, `sources.json`), SHA-256 fixture manifest (`integrity.json`), and rights ledger (`asset-rights.json`).

## 2. Data & Provenance Pipeline

1. **Ingestion & UTF-8 Hygiene:** All JSON datasets are stored as UTF-8 without Byte Order Marks (BOM) to ensure deterministic parsing across Node.js and Next.js Turbopack/Webpack bundlers.
2. **Calibration:** `bass2-B20` records `17.4 vol% O₂` from NASA/TM-20210011385 Table A.1 (PDF p. 112 / print p. 104).
3. **Integrity:** `scripts/validate-sources.ts` verifies SHA-256 checksums in `data/integrity.json` and resolves every catalog citation against `sources.json`.

## 3. Scientific Intelligence Layer

- **Ranking (`relevance.ts`, `corpus.ts`):** Computes weighted Euclidean-Gaussian similarity across oxygen concentration, flow velocity, pressure, gravity regime, and material class.
- **ML Flammability Predictor (`model-lab.ts`):** Fits an L2-regularized logistic regression (`lambda = 1`) over 41 BASS-II tests (PMMA and SIBAL fabric) with `N=1000` bootstrap resamples for 90% confidence intervals and leave-one-crew-session-out cross-validation.
- **Physics Domain Safety Gate:** Evaluates every query across material, gravity, oxygen, pressure, and airflow bounds before permitting a prediction. Out-of-domain queries (such as lunar 0.166 g or Martian 0.38 g habitats) return `null` from `predict()` and display an explicit abstention explanation.
