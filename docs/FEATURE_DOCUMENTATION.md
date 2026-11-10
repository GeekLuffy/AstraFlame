# AstraFlame Feature Documentation

**Project:** AstraFlame · **Team:** Team Ocean · **Event:** NASA Space Apps Challenge 2026

## 1. Challenge Mode (`/challenge`)
Answers how NASA microgravity combustion evidence applies to future lunar habitats in nine structured stages (*Find → Compare → Summarize → Rank → Interpret → Gap Matrix → Next Experiment → Physics Domain Gate Abstention*), with an interactive toggle between **EA-A (34% O₂ / 56.5 kPa)** and **EA-Alt (28.5% O₂ / 66.2 kPa)**.

## 2. Experiment Atlas (`/atlas`) & Test Dossiers (`/experiments/[id]`)
Browse and filter all **78 flight and suborbital records** (56 BASS-II, 20 Saffire I–VI, 2 LUCI) by program, material, oxygen percentage, airflow velocity, and outcome. Every record opens a dedicated dossier with verbatim NASA observations, hardware notes, and NTRS PDF page links.

## 3. Controlled Comparison (`/compare`)
Select any two records across BASS-II and Saffire to inspect which experimental variables were held constant, which changed, and automatic comparability warnings when multiple parameters or test scales differ simultaneously.

## 4. AI Model Lab (`/model-lab`)
Interactive L2 logistic regression flammability predictor (`N=1000` bootstrap confidence intervals) paired with the **Physics Domain Safety Gate**. Includes one-click presets for in-domain ISS tests (`B20` at 17.4% O₂) and out-of-domain abstention scenarios (Lunar EA-A and unseen materials).

## 5. Exploration Atmospheres & Gaps (`/gaps`)
Displays the O₂ × airflow coverage grid across BASS-II alongside the Exploration Atmospheres Matrix comparing EA-A and EA-Alt against historical flight coverage.

## 6. Interactive 3D Flame Lab (`/lab`) & Printable Mission Brief (`/brief`)
- `/lab`: Interactive 3D microgravity flow-duct chamber comparing simulated gravity, airflow, and oxygen shifts against NASA test B20.
- `/brief`: Print-ready **Mission Evidence Brief** formatted for safety reviewers and hackathon judges.
