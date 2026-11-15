<p align="center">
  <img src="docs/assets/astraflame-banner.svg" alt="AstraFlame — Evidence-Bounded Microgravity Fire Safety Observatory" width="100%" />
</p>

<p align="center">
  <a href="https://astraflame-ocean.vercel.app/"><img src="https://img.shields.io/badge/🚀_Live_App-astraflame--ocean.vercel.app-0f525e?style=for-the-badge" alt="Live App" /></a>
  <a href="https://astraflame-ocean.vercel.app/judge-guide"><img src="https://img.shields.io/badge/🧭_Start_Here-Judge_Guide-c2410c?style=for-the-badge" alt="Judge Guide" /></a>
  <a href="https://astraflame-ocean.vercel.app/lab"><img src="https://img.shields.io/badge/🔥_3D_Flame_Lab-WebGL2_%2B_IR-f97316?style=for-the-badge" alt="3D Flame Lab" /></a>
  <a href="https://astraflame-ocean.vercel.app/impact"><img src="https://img.shields.io/badge/🧱_CAD_STEM_Kit-STL_%2F_GLB_%2F_SVG-0f766e?style=for-the-badge" alt="Open STEM CAD Kit" /></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16.5.1-092e38?style=flat-square&logo=nextdotjs" alt="Next.js 16.5.1" />
  <img src="https://img.shields.io/badge/React-19-0f525e?style=flat-square&logo=react" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.9-0369a1?style=flat-square&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Three.js-WebGL2-c2410c?style=flat-square&logo=threedotjs" alt="Three.js" />
  <img src="https://img.shields.io/badge/NASA_NTRS-19_Primary_Sources-14b8a6?style=flat-square" alt="NASA NTRS" />
</p>

---

> [!IMPORTANT]
> **Scientific Honesty First:** Fire in space does not behave like fire on Earth. Instead of hallucinating safety verdicts when flight data is missing, **AstraFlame** routes every query through a **Physics Domain Safety Gate** and a **Quarantine Ledger** (`55` unverified rows excluded from automated claims) so users always see what NASA actually measured versus what remains unknown.

## 🌌 Four Regimes at a Glance

<p align="center">
  <img src="docs/assets/flame-physics-strip.svg" alt="Four Microgravity and Exploration Combustion Regimes" width="100%" />
</p>

- **78 Mapped Flight & Suborbital Records:** Integrates **56 BASS-II** orbital tests, **20 Cygnus Saffire** large-scale spacecraft burns, and **2 LUCI** lunar-gravity sounding-rocket runs, backed by **62 verified findings** and **19 NASA NTRS citations**.
- **Ground-Truth Calibration (`BASS-II B20`):** Calibrates test `bass2-B20` to **17.4 vol% O₂** per `NASA/TM-20210011385` Table A.1 (PDF p. 112), correcting uncalibrated sensor drift (`16.4–16.5%`).
- **Physics Domain Safety Gate:** Bounded L2 logistic regression predictor (`N=1000` bootstrap confidence intervals) that blocks extrapolation and explains *why* when inputs leave the verified microgravity envelope (e.g., **Artemis EA-A 34% O₂ @ 56.5 kPa**).

---

## 🏗️ System Architecture

```mermaid
flowchart LR
  A["🛰️ NASA NTRS Primary Corpus<br/>(BASS-II · Saffire · LUCI)"] --> B["🛡️ Provenance & Quarantine Ledger<br/>(78 Mapped · 55 Quarantined)"]
  B --> C["⚙️ Deterministic Science Engine<br/>(@astraflame/science · Zod)"]
  C --> D["🚧 Physics Domain Safety Gate<br/>(Direct · Analog · Mechanistic · Abstain)"]
  D --> E["🔥 3D Flame Lab (/lab)<br/>WebGL2 Duct + IR Thermal + Telemetry"]
  D --> F["🔬 Evidence Workstation (/dashboard)<br/>Atlas · Flame Vision · Ask AURA · Compare"]
  D --> G["🚀 5 Interactive 3D Missions (/missions)<br/>BASS-II Training Bay · Passport"]
```

---

## 🧭 Platform Tour & Key Routes

### 1. Guided Entry & Challenge Overview
| Route | Highlight | Description |
| :--- | :---: | :--- |
| [`/`](https://astraflame-ocean.vercel.app/) | 🔭 | **Observatory Home & Gravity Lens** — Interactive 3D glovebox preview, 4-rung evidence ladder, and exploration overview |
| [`/judge-guide`](https://astraflame-ocean.vercel.app/judge-guide) | 🧭 | **Start Here · Judge Guide** — Track selector (`Quick 3-Min` / `Deep Audit`), interactive checklist, and live honesty-gate demo |
| [`/challenge`](https://astraflame-ocean.vercel.app/challenge) | ⚡ | **9-Stage Evidence Pipeline** — Toggle NASA **EA-A (34% O₂)** vs **EA-Alt (28.5% O₂)** against the flight corpus |
| [`/impact`](https://astraflame-ocean.vercel.app/impact) | 🧱 | **Worldwide Usefulness & Open STEM CAD Kit** — Mechanism-transfer pathways + downloadable **`.stl` / `.glb` / `.svg`** CAD models |

### 2. Interactive 3D Flame Lab & Missions
| Route | Highlight | Description |
| :--- | :---: | :--- |
| [`/lab`](https://astraflame-ocean.vercel.app/lab) | 🔥 | **3D Flame Lab & Telemetry Workbench** — WebGL2 BASS-II flow duct, `IR Thermal` & `Part Labels` toggles, 1-click judge demos, live thermocouple/radiometer/O₂ traces, CSV notebook, and `?preset=` deep links |
| [`/missions`](https://astraflame-ocean.vercel.app/missions) | 🎮 | **5 Interactive 3D STEM Missions** — Station Arrival, BASS-II Assembly, Flame Detective, Claim Trial, and Lunar Habitat |
| [`/missions/bass-assembly/tour`](https://astraflame-ocean.vercel.app/missions/bass-assembly/tour) | 🛠️ | **3D BASS-II Training Bay** — Interactive hardware inspection and recoverable fault-repair tour |
| [`/adventure`](https://astraflame-ocean.vercel.app/adventure) | 👩‍🚀 | **ISS 3D Adventure** — First-person microgravity station experience grounded in BASS-II B20 |
| [`/passport`](https://astraflame-ocean.vercel.app/passport) | 🪪 | **Evidence Passport** — Local session record separating verified source limitations from user notes |

### 3. Evidence Workstation & Research Tools
| Route | Highlight | Description |
| :--- | :---: | :--- |
| [`/dashboard`](https://astraflame-ocean.vercel.app/dashboard) | 📊 | **Evidence Workstation** — Central claim verification hub with quick jumps to AURA, Vision, Model Lab, and 60s Proof |
| [`/atlas`](https://astraflame-ocean.vercel.app/atlas) | 🗺️ | **Experiment Atlas** — Interactive O₂-vs-airflow scatter plot (`EA-Alt` & `EA-A` bounds), search, and 78-record corpus table with CSV export |
| [`/experiments/[id]`](https://astraflame-ocean.vercel.app/experiments/bass2-b20) | 📐 | **Test Dossiers** — Page-cited NASA test records paired with dimensioned `.svg` CAD engineering blueprints |
| [`/compare`](https://astraflame-ocean.vercel.app/compare) | ⚖️ | **Fair-Test Comparator** — Dual 3D BASS-II vs. Saffire CAD chambers with automatic confounded-variable detection |
| [`/vision`](https://astraflame-ocean.vercel.app/vision) | 👁️ | **Flame Vision** — Optical telemetry inspector (contours, bounding box, soot vs. blue-emission split) |
| [`/model-lab`](https://astraflame-ocean.vercel.app/model-lab) | 🤖 | **AI Model Lab** — Bounded L2 logistic regression with live out-of-domain safety refusal |
| [`/ask`](https://astraflame-ocean.vercel.app/ask) | 💬 | **Ask AURA** — Deterministic, primary-source citation guide with explicit abstention |
| [`/fire-safety`](https://astraflame-ocean.vercel.app/fire-safety) · [`/gaps`](https://astraflame-ocean.vercel.app/gaps) · [`/proof`](https://astraflame-ocean.vercel.app/proof) · [`/brief`](https://astraflame-ocean.vercel.app/brief) | 📄 | **Fire Atlas**, **Research Frontier**, **60s Proof Player**, and printable **Mission Evidence Brief** |

---

## 💻 Workspace & Tech Stack

```text
astraflame-platform/
├── apps/web/               # Next.js 16.5.1 App Router, Three.js 3D scenes, CAD assets (/public/cad)
├── packages/shared/        # Strict Zod schemas, feature registry, and shared types
├── packages/science/       # Catalog, quarantine ledger, ranking, citation lineage, and safety gate
├── packages/game-core/     # BASS-II assembly definitions and mission campaign engine
└── docs/assets/            # Animated SVG observatory banners & physics strip
```

> [!TIP]
> **Quick Start (Node.js 24+):** Clone `GeekLuffy/AstraFlame`, run `npm ci && npm run dev`, and open `http://127.0.0.1:3000/judge-guide` for the guided 3-minute tour.

```bash
git clone https://github.com/GeekLuffy/AstraFlame.git
cd AstraFlame
npm ci
npm run dev        # Start local observatory at http://127.0.0.1:3000
npm test           # Run Vitest unit & integration suite
npm run build      # Build production Next.js app (113 routes)
```

<details>
<summary><strong>📚 Project Documentation Index</strong></summary>

- [Design System & UI Tokens](docs/DESIGN_SYSTEM.md)
- [System Architecture & 3D Graphics Pipeline](docs/ARCHITECTURE.md)
- [Deployment & Vercel Monorepo Guide](docs/DEPLOYMENT.md)
- [Engineering Report](docs/ENGINEERING_REPORT.md)
- [Feature Documentation](docs/FEATURE_DOCUMENTATION.md)
- [Installation Guide](docs/INSTALLATION_GUIDE.md)
- [Testing Report](docs/TESTING_REPORT.md)

</details>

---

<p align="center">
  <em>Built by <strong>Team Ocean</strong> for NASA Space Apps Challenge 2026 · Grounded in public NASA NTRS publications · Independent research &amp; education software, not an operational fire-safety certification tool.</em>
</p>
