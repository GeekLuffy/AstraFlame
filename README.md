# AstraFlame — Microgravity Fire Safety Observatory

**NASA Space Apps Challenge 2026 · Flame in Freefall · Team Ocean (Raipur, India)**

[![Live Demo](https://img.shields.io/badge/Live_App-astraflame--ocean.vercel.app-0f525e?style=for-the-badge)](https://astraflame-ocean.vercel.app/)
[![Judge Guide](https://img.shields.io/badge/Start_Here-Judge_Guide-c2410c?style=for-the-badge)](https://astraflame-ocean.vercel.app/judge-guide)
[![Next.js](https://img.shields.io/badge/Next.js-16.5.1-092e38?style=for-the-badge)](https://nextjs.org/)
[![Three.js](https://img.shields.io/badge/3D_Engine-Three.js_WebGL2-0f766e?style=for-the-badge)](https://threejs.org/)

**AstraFlame** is an evidence-bounded microgravity combustion observatory, interactive 3D flow-duct workbench, and STEM mission platform grounded in NASA’s **BASS-II**, **Saffire**, and **LUCI** flight records. Instead of guessing when flight data is missing, AstraFlame enforces a **Physics Domain Safety Gate** and a **Quarantine Ledger** that explicitly abstain whenever a user tests an unstudied atmosphere, gravity regime, or material.

---

## Why AstraFlame Matters

Fire in space does not behave like fire on Earth. Without buoyancy-driven convection, flames turn dim, spherical, and sensitive to tiny cabin ventilation flows (`0–5 cm/s`), while future lunar and Martian habitats plan elevated oxygen atmospheres such as **34% O₂ at 56.5 kPa (EA-A)**—regimes where orbital flight data is sparse or absent.

AstraFlame bridges primary NASA Technical Reports Server (NTRS) research and interactive 3D learning without fabricating safety verdicts:

- **78 Mapped Flight & Suborbital Records:** Integrates **56 BASS-II** orbital tests, **20 Cygnus Saffire** large-scale spacecraft burns, and **2 LUCI** lunar-gravity sounding-rocket runs, backed by **62 verified findings** and **19 NTRS citations**.
- **55 Quarantined Legacy Rows:** Unverified rows from earlier datasets are isolated from automated claim scoring until every table cell is checked against primary NASA pages.
- **Ground-Truth Calibration (`BASS-II B20`):** Calibrates test `bass2-B20` to **17.4 vol% O₂** per `NASA/TM-20210011385` Table A.1 (PDF p. 112), correcting uncalibrated sensor drift (`16.4–16.5%`).
- **Physics Domain Safety Gate:** A bounded L2 logistic regression predictor (`N=1000` bootstrap confidence intervals) that blocks extrapolation and explains *why* when inputs leave the verified microgravity envelope.

---

## System Architecture

```mermaid
flowchart LR
  A["NASA NTRS Primary Corpus<br/>(BASS-II · Saffire · LUCI)"] --> B["Provenance & Quarantine Ledger<br/>(78 Mapped · 55 Quarantined)"]
  B --> C["Deterministic Science Engine<br/>(@astraflame/science · Zod)"]
  C --> D["Physics Domain Safety Gate<br/>(Direct · Analog · Mechanistic · Abstain)"]
  D --> E["3D Flame Lab (/lab)<br/>WebGL2 Duct + IR Thermal + Telemetry"]
  D --> F["Evidence Workstation (/dashboard)<br/>Atlas · Flame Vision · Ask AURA · Compare"]
  D --> G["5 Interactive 3D Missions (/missions)<br/>BASS-II Training Bay · Passport"]
```

---

## Platform Tour & Key Routes

### 1. Guided Entry & Challenge Overview
| Route | Description |
| :--- | :--- |
| [`/`](https://astraflame-ocean.vercel.app/) | **Observatory Home & Gravity Lens** — Interactive 3D glovebox preview, 4-rung evidence ladder, and exploration overview |
| [`/judge-guide`](https://astraflame-ocean.vercel.app/judge-guide) | **Start Here · Judge Guide** — Track selector (`Quick 3-Min` / `Deep Audit`), interactive checklist, and live honesty-gate demo |
| [`/challenge`](https://astraflame-ocean.vercel.app/challenge) | **9-Stage Evidence Pipeline** — Toggle NASA **EA-A (34% O₂)** vs **EA-Alt (28.5% O₂)** against the flight corpus |
| [`/impact`](https://astraflame-ocean.vercel.app/impact) | **Worldwide Usefulness & Open STEM CAD Kit** — Mechanism-transfer pathways + downloadable **`.stl` / `.glb` / `.svg`** CAD models |

### 2. Interactive 3D Flame Lab & Missions
| Route | Description |
| :--- | :--- |
| [`/lab`](https://astraflame-ocean.vercel.app/lab) | **3D Flame Lab & Telemetry Workbench** — WebGL2 BASS-II flow duct, `IR Thermal` & `Part Labels` toggles, 1-click judge demos, live thermocouple/radiometer/O₂ traces, CSV notebook, and `?preset=` deep links |
| [`/missions`](https://astraflame-ocean.vercel.app/missions) | **5 Interactive 3D STEM Missions** — Station Arrival, BASS-II Assembly, Flame Detective, Claim Trial, and Lunar Habitat |
| [`/missions/bass-assembly/tour`](https://astraflame-ocean.vercel.app/missions/bass-assembly/tour) | **3D BASS-II Training Bay** — Interactive hardware inspection and recoverable fault-repair tour |
| [`/adventure`](https://astraflame-ocean.vercel.app/adventure) | **ISS 3D Adventure** — First-person microgravity station experience grounded in BASS-II B20 |
| [`/passport`](https://astraflame-ocean.vercel.app/passport) | **Evidence Passport** — Local session record separating verified source limitations from user notes |

### 3. Evidence Workstation & Research Tools
| Route | Description |
| :--- | :--- |
| [`/dashboard`](https://astraflame-ocean.vercel.app/dashboard) | **Evidence Workstation** — Central claim verification hub with quick jumps to AURA, Vision, Model Lab, and 60s Proof |
| [`/atlas`](https://astraflame-ocean.vercel.app/atlas) | **Experiment Atlas** — Interactive O₂-vs-airflow scatter plot (`EA-Alt` & `EA-A` bounds), search, and 78-record corpus table with CSV export |
| [`/experiments/[id]`](https://astraflame-ocean.vercel.app/experiments/bass2-b20) | **Test Dossiers** — Page-cited NASA test records paired with dimensioned `.svg` CAD engineering blueprints |
| [`/compare`](https://astraflame-ocean.vercel.app/compare) | **Fair-Test Comparator** — Dual 3D BASS-II vs. Saffire CAD chambers with automatic confounded-variable detection |
| [`/vision`](https://astraflame-ocean.vercel.app/vision) | **Flame Vision** — Optical telemetry inspector (contours, bounding box, soot vs. blue-emission split) |
| [`/model-lab`](https://astraflame-ocean.vercel.app/model-lab) | **AI Model Lab** — Bounded L2 logistic regression with live out-of-domain safety refusal |
| [`/ask`](https://astraflame-ocean.vercel.app/ask) | **Ask AURA** — Deterministic, primary-source citation guide with explicit abstention |
| [`/fire-safety`](https://astraflame-ocean.vercel.app/fire-safety) · [`/gaps`](https://astraflame-ocean.vercel.app/gaps) · [`/proof`](https://astraflame-ocean.vercel.app/proof) · [`/brief`](https://astraflame-ocean.vercel.app/brief) | **Fire Atlas**, **Research Frontier**, **60s Proof Player**, and printable **Mission Evidence Brief** |

---

## Workspace & Tech Stack

```text
astraflame-platform/
├── apps/web/               # Next.js 16.5.1 App Router, Three.js 3D scenes, CAD assets (/public/cad)
├── packages/shared/        # Strict Zod schemas, feature registry, and shared types
├── packages/science/       # Catalog, quarantine ledger, ranking, citation lineage, and safety gate
└── packages/game-core/     # BASS-II assembly definitions and mission campaign engine
```

- **Frontend & 3D:** Next.js `16.5.1`, React `19`, TypeScript `5.9`, CSS Modules, Three.js `0.186` (WebGL2 + GLSL shaders + `GLTFLoader` + SVG fallbacks)
- **CAD Assets:** Watertight `.glb`, 3D-printable `.stl`, and dimensioned `.svg` blueprints generated with [Sculta](https://github.com/wrong-nebula/sculta)
- **Validation & Testing:** Zod, Vitest, Playwright

---

## Local Development & Verification

Requires **Node.js 24+** (see `.nvmrc`).

```bash
git clone https://github.com/GeekLuffy/AstraFlame.git
cd AstraFlame
npm ci
npm run dev        # Start local observatory at http://127.0.0.1:3000
npm test           # Run Vitest unit & integration suite
npm run build      # Build production Next.js app (113 routes)
```

---

## Documentation

- [Design System & UI Tokens](docs/DESIGN_SYSTEM.md)
- [System Architecture & 3D Graphics Pipeline](docs/ARCHITECTURE.md)
- [Deployment & Vercel Monorepo Guide](docs/DEPLOYMENT.md)
- [Engineering Report](docs/ENGINEERING_REPORT.md)
- [Feature Documentation](docs/FEATURE_DOCUMENTATION.md)
- [Installation Guide](docs/INSTALLATION_GUIDE.md)
- [Testing Report](docs/TESTING_REPORT.md)

---

*Built by **Team Ocean** for NASA Space Apps Challenge 2026. Independent educational and research software grounded in public NASA NTRS publications; not NASA-endorsed and not an operational fire-safety certification tool.*
