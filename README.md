# AstraFlame: SI-Powered Microgravity Fire Safety Observatory

**NASA Space Apps Challenge 2026 — Flame in Freefall | Team Ocean (Raipur, India)**

AstraFlame is an interactive, super-intelligence (SI) powered research observatory and fire-safety analysis platform built on decades of NASA microgravity combustion experiments. Designed for mission planners, combustion researchers, and spaceflight safety reviewers, AstraFlame summarizes, ranks, compares, and interprets experimental flight data while enforcing strict provenance and honest domain abstention.

---

## Core Scientific Capabilities

- **Unified NASA Flight Corpus (78+ Test Records):** Integrates 56 BASS-II orbital tests (`experiments.json`), 20 large-scale Cygnus spacecraft burns (`saffire.json`), and 2 suborbital lunar-gravity simulated runs (`luci.json`), backed by 62 verified NASA findings (`findings.json`) and 19 NASA Technical Reports Server (NTRS) citations (`sources.json`).
- **Ground-Truth Calibration (BASS-II B20):** Calibrates test `bass2-B20` to **17.4 vol% O₂** per NASA Technical Report `NASA/TM-20210011385`, Table A.1 (PDF page 112 / print page 104), correcting uncalibrated sensor drift (16.4–16.5%).
- **Multi-Criteria Similarity Ranking:** Weighted Euclidean-Gaussian distance metric across oxygen concentration, airflow velocity, chamber pressure, gravity regime, and material class.
- **4-Rung Combustion Evidence Ladder:** Separates evidence into *Direct*, *Analogous*, *Mechanistic*, and *Research Gap* rungs so missing flight data is never disguised as safety confirmation.
- **Bounded L2 Logistic Regression & Physics Domain Safety Gate:** Predicts flame establishment probability within the verified ISS BASS-II envelope with **N=1000 bootstrap confidence intervals** and automatically abstains when queried about untested lunar/Martian habitats or unseen materials.
- **Exploration Atmospheres Matrix:** Evaluates NASA's **EA-A (34% O₂ @ 56.5 kPa)** and **EA-Alt (28.5% O₂ @ 66.2 kPa)** habitat scenarios against historical flight data.

---

## Key Observatory Routes

| Route | Purpose |
| :--- | :--- |
| `/` | Gravity Lens & Observatory Overview |
| `/challenge` | 9-Stage SI Evidence Pipeline (EA-A / EA-Alt toggle) |
| `/dashboard` | Evidence Workstation & Research Intelligence |
| `/atlas` | Complete 78-Record Flight Corpus & Catalog Explorer |
| `/experiments/[id]` | Individual NASA Test Dossier with Page-Level Provenance |
| `/compare` | Controlled Multi-Record Comparison with Comparability Warnings |
| `/model-lab` | Bounded ML Flammability Predictor & Physics Domain Safety Gate |
| `/lab` | Interactive 3D Microgravity Flow-Duct Chamber (WebGL2 & SVG) |
| `/adventure` | 3D Space Station Microgravity Adventure & Training |
| `/fire-safety` | Unified Fire Safety Matrix & Spacecraft Material Risk |
| `/proof` | 60-Second Empirical Evidence Verification Player |
| `/gaps` | Exploration Atmospheres Matrix & Condition Coverage |
| `/brief` | Printable Mission Evidence Brief (`Team Ocean`) |

---

## Local Development & Verification

Requires **Node.js 24+** (see `.nvmrc`).

```sh
npm ci
npm run dev        # Start local observatory at http://127.0.0.1:3000
npm test           # Run Vitest unit & integration test suite
npm run build      # Validate full Next.js static production build
```

---

## Documentation

- [Design System & UI Tokens](docs/DESIGN_SYSTEM.md)
- [System Architecture & 3D Graphics Pipeline](docs/ARCHITECTURE.md)
- [Deployment & Vercel Monorepo Guide](docs/DEPLOYMENT.md)
- [System Architecture](docs/SYSTEM_ARCHITECTURE.md)
- [Engineering Report](docs/ENGINEERING_REPORT.md)
- [Feature Documentation](docs/FEATURE_DOCUMENTATION.md)
- [Installation Guide](docs/INSTALLATION_GUIDE.md)
- [Testing Report](docs/TESTING_REPORT.md)

---

*Built by **Team Ocean** for NASA Space Apps Challenge 2026. Independent educational and research software; not NASA-endorsed and not an operational fire-safety certification tool.*
