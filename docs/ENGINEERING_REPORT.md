# AstraFlame Engineering Report

**Project:** AstraFlame · **Team:** Team Ocean · **Event:** NASA Space Apps Challenge 2026

## 1. Problem Statement & Engineering Approach

Microgravity removes buoyancy-driven natural convection, causing spacecraft flames to burn differently than terrestrial fires—often appearing dimmer, cooler, spherical, and sensitive to low-speed cabin ventilation (0–5 cm/s). Decades of NASA data across BASS-II, Saffire, and LUCI are distributed across technical reports and tabular appendices. AstraFlame unifies these records into a single verifiable observatory.

## 2. Key Engineering Decisions

### 2.1 Ground-Truth Calibration of BASS-II Test B20
During source verification against NASA Technical Report `NASA/TM-20210011385` (Table A.1, PDF page 112 / print page 104), the calibrated oxygen concentration for test `bass2-B20` was established at **17.4 vol% O₂** rather than uncalibrated sensor drift values (16.4–16.5%). Both `apps/web/data/experiments.json` and `data/experiments.json` reflect this calibrated figure with explicit provenance notes.

### 2.2 Bounded Machine Learning & Honest Abstention
Rather than deploying an unconstrained classifier that extrapolates into untested lunar or Martian atmospheres, AstraFlame enforces a two-stage architecture:
1. **Domain Gate:** Checks whether the query's material, gravity regime, oxygen percentage, pressure, and airflow fall inside or near the observed BASS-II training manifold.
2. **L2 Logistic Predictor (`N=1000` Bootstraps):** Emits calibrated flame-establishment probabilities and bootstrap intervals only when the Domain Gate returns `in` or `near`.

### 2.3 Exploration Atmospheres Gap Analysis
Using `atmospheres.ts` and `gaps.ts`, AstraFlame maps NASA's **EA-A (34% O₂ @ 56.5 kPa)** and **EA-Alt (28.5% O₂ @ 66.2 kPa)** profiles directly against the 56 BASS-II orbital tests, demonstrating quantitatively where orbital flight coverage ends and where new lunar-surface experiments are required.
