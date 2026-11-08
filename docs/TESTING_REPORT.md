# AstraFlame Testing Report

**Project:** AstraFlame · **Team:** Team Ocean · **Event:** NASA Space Apps Challenge 2026

## Verification Pipeline Summary

AstraFlame enforces an automated end-to-end verification pipeline via `npm run check`:

1. **Linting (`npm run lint`):** ESLint with `--max-warnings 0` across all workspaces.
2. **Type Safety (`npm run typecheck`):** Strict `tsc --noEmit` across the root monorepo and Next.js generated route types (`next typegen`).
3. **Unit & Property Tests (`npm test`):** Vitest suite covering:
   - Complete 78-test NASA corpus, 62 findings, and 19 NTRS sources (`tests/unit/astraflame-corpus.test.ts`).
   - BASS-II B20 `17.4 vol% O₂` calibration and UTF-8 BOM-free JSON verification.
   - Bounded L2 logistic regression (`N=1000` bootstraps) and Physics Domain Safety Gate abstention.
   - Schema contracts, citation lineage, deterministic mission rules, and 2,000-step seeded property checks.
4. **Data Integrity (`npm run validate:data`):** SHA-256 fixture checksum verification against `data/integrity.json` and full citation resolution.
5. **Science Evaluations (`npm run eval:science`):** Benchmark verification for retrieval ranking, faithfulness, and expected abstentions.
6. **Security & Rights Audit (`npm run security`):** Scans tracked files for leaked credentials, unapproved environment reads, raw HTML injection, and media rights entries in `data/asset-rights.json`.
7. **Production Build (`npm run build`):** Compiles all Next.js App Router pages and static routes.
