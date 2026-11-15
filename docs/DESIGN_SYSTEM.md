# AstraFlame Design System & Specification
**Theme:** Ocean-Teal & Mission-Coral / Warm Risograph Field Lab & Retro-Sci Neo-Brutalism  
**Author:** Team Ocean (NASA Space Apps Challenge 2026)

---

## 1. Core Color Tokens

| Token | Hex | Role & Application |
|---|---|---|
| `--ultra` | `#0f525e` | Primary Ocean Teal; brand accents, primary borders, section highlights. |
| `--ultra-deep` | `#092e38` | Deep Midnight Ocean; site header, 3D chamber HUD background, console panels. |
| `--ultra-soft` | `#d9f3f0` | Soft Teal Tint; badges, hover backgrounds, subtle callouts. |
| `--sun` | `#f97316` | Mission Flame Orange; primary CTA buttons, active state indicators, high-contrast badges. |
| `--sun-soft` | `#ffedd5` | Warm solar tint; derived evidence chips, notification backings. |
| `--sun-ink` | `#9a3412` | High-contrast amber-orange text for accessible contrast on light backgrounds. |
| `--coral` | `#e11d48` | Mission Coral; boundary limits, safety alerts, radiometer heat flux peaks. |
| `--coral-ink` | `#9f1239` | High-contrast coral text for accessible warnings on light backgrounds. |
| `--mint` | `#14b8a6` | Telemetry Emerald / Mint; direct evidence matches, verified data status. |
| `--mint-soft` | `#ccfbf1` | Soft mint tint; observed evidence pills, positive telemetry badges. |
| `--ink` | `#0f172a` | Deep Slate Ink; crisp 2px/3px borders, typography, high-contrast drop shadows. |
| `--ink-2` | `#334155` | Secondary text and subdued label ink. |
| `--cloud` | `#fffaf3` | Warm Risograph Paper; primary application background, card surfaces. |

---

## 2. Neo-Brutalist Component Rules

1. **Borders & Shadows**:
   - Primary cards & containers use `2.5px solid var(--ink)` borders.
   - Hard offset drop shadows without fuzzy blur: `3px 3px 0 var(--ink)` (default) or `4px 4px 0 var(--ink)` (interactive hover).
   - Active tactile feedback on click: `transform: translate(2px, 2px); box-shadow: 1px 1px 0 var(--ink);`.

2. **Buttons**:
   - **Primary Action (`.btn-primary`, `.run`)**: Gradient of Mission Orange (`linear-gradient(135deg, #f97316 0%, #fb923c 100%)`) with dark slate ink text (`#0f172a`) and bold 800/900 weight.
   - **Quiet/Ghost Buttons**: `#fffaf3` paper background with solid ink border and tactile hover elevation.

3. **Status Badges & Chips**:
   - Pill-shaped (`border-radius: 999px`) with `1.5px` or `2px` solid borders.
   - Clear semantic color coding: Mint for Direct Match, Orange for Analog, Coral for Boundary Reached.

---

## 3. Typography Stack

- **Display Headings (`--display`)**: *Bricolage Grotesque* — expressive, humanistic geometric sans with high structural personality.
- **Body & Prose (`--body`)**: *Atkinson Hyperlegible* — engineered for maximum character distinction and effortless reading.
- **Telemetry & Science (`--mono`)**: *JetBrains Mono* — tabular numerals, telemetry data strings, protocol sequences, and coordinate readings.
