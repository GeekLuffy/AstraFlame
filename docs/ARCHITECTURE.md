# AstraFlame System Architecture & 3D Graphics Pipeline
**Project:** AstraFlame Microgravity Fire Safety Observatory  
**Author:** Team Ocean (NASA Space Apps Challenge 2026)

---

## 1. Monorepo Structure

```
blue-sphere-v2/
├── apps/
│   └── web/                   # Next.js 16 App Router application
│       ├── app/               # Routes: /lab, /atlas, /adventure, /proof, etc.
│       ├── components/        # UI components, 3D scenes, gauges
│       │   ├── lab/           # Flame Lab chamber, console, telemetry strip
│       │   ├── three/         # Three.js 3D WebGL scenes & GLSL shaders
│       │   └── viz/           # Telemetry gauges, SVG morphology
│       └── lib/               # Evidence engine, ML models, ontology
├── packages/
│   ├── science/               # Combustion physics and empirical database
│   ├── shared/                # Feature flags, data contracts, routes
│   └── game-core/             # Public campaign and mission challenge logic
└── docs/                      # Architectural and design documentation
```

---

## 2. Evidence Ontology & Deterministic Heuristics

Rather than delegating combustion outcomes to ungrounded LLMs, AstraFlame employs a deterministic evidence matching engine:
1. **Multi-Dimensional Query**: Maps user conditions across Gravity, Oxygen Concentration ($O_2$), Total Pressure ($P$), Duct Airflow ($v$), and Material.
2. **Tolerance Window**: Matches against empirical tests from BASS-II (ISS glovebox), Saffire IV–VI (Cygnus cargo craft), and simulated lunar gravity burns.
3. **Evidence Classification**:
   - `direct`: Complete physical match across all active dimensions within NASA experimental tolerance.
   - `analog`: Closely related condition offering qualitative scientific insights.
   - `mechanistic / none`: Query sits outside known experimental boundary; AstraFlame abstains from predicting an unverified outcome.

---

## 3. 3D WebGL Graphics Pipeline

1. **Rendering Engine**: Three.js WebGL2 renderer with ACESFilmic tone mapping and soft room environment reflections via PMREM.
2. **Asset Streaming**: Lazy GLTF loader streaming low-poly models of the glovebox chamber, still camera, and infrared thermal radiometer.
3. **Procedural Combustion Volume**:
   - Custom GLSL volumetric raymarching for microgravity spherical diffusion flames.
   - Dynamic buoyancy ratio mapping based on gravitational field strength ($g \in [0, 1]$).
4. **Resilience & Fallback**:
   - Automatically degrades to a qualitative 2D SVG vector chamber when WebGL2 hardware acceleration is unavailable.
   - Full context loss management on route changes to ensure zero VRAM leaks.
