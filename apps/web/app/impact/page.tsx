import type { Metadata } from 'next';
import Link from 'next/link';
import { fullFindings, fullSources } from '@astraflame/science';

export const metadata: Metadata = {
  title: 'Space-to-Earth Impact',
  description: 'How NASA microgravity combustion insights from BASS-II, Saffire, and LUCI translate to terrestrial wildfire modeling, cleaner combustion, and industrial safety sensors.',
};

const PILLARS = [
  {
    id: 'wildfire',
    eyebrow: 'Terrestrial Transfer · 01',
    title: 'Wildfire & Smoldering Spread Modeling',
    nasaLink: 'BASS-II Opposed-Flow Flame Spread & Low-Flow Extinction',
    description:
      'In microgravity, removing buoyant plumes isolates how slow opposed airflow (1–15 cm/s) governs flame spread and extinction limits over solid fuels. Those exact boundary-layer extinction thresholds calibrate Earth smoldering models in oxygen-depleted peatlands, timber duff, and post-fire mop-up zones.',
    evidence: 'BASS-II observed sustained burning down to low opposed flow rates before radiative losses force extinction.',
    href: '/atlas',
    cta: 'Inspect BASS-II flow records',
  },
  {
    id: 'propulsion',
    eyebrow: 'Terrestrial Transfer · 02',
    title: 'Cleaner Lean-Burn & Low-Soot Propulsion',
    nasaLink: 'Diffusion-Dominated Spherical Flames & Soot-Free Regimes',
    description:
      'Buoyancy-free flames burn cooler, rounder, and with dramatically reduced soot inception. Isolating molecular diffusion and radiative cooling in orbital tests helps terrestrial turbine and internal-combustion engineers design ultra-lean, low-particulate burners without turbulent buoyancy masking reaction kinetics.',
    evidence: 'Microgravity tests isolate blue, soot-free reaction zones at oxygen concentrations where 1 g flames produce luminous soot.',
    href: '/lab',
    cta: 'Compare 0 g vs 1 g in 3D Lab',
  },
  {
    id: 'sensors',
    eyebrow: 'Terrestrial Transfer · 03',
    title: 'Multi-Modal Industrial & Enclosed-Space Fire Sensors',
    nasaLink: 'Saffire Large-Scale Duct Diagnostics & Radiometer Fusion',
    description:
      'Conventional ceiling smoke detectors rely on buoyant hot-gas plumes that do not rise in microgravity—and fail in stratified industrial ducts, underground mines, aircraft cargo bays, and submarines. Multi-modal fusion (IR radiometry + gas-phase O₂/CO₂ + airflow telemetry) detects smoldering and radiative anomalies before flashover.',
    evidence: 'Saffire spacecraft burns demonstrate how ducted airflow, pressure, and multi-sensor signatures diverge from open-room 1 g fires.',
    href: '/challenge',
    cta: 'Explore 9-Stage SI Pipeline',
  },
] as const;

export default function ImpactPage() {
  return (
    <div className="wrap page">
      <nav aria-label="Breadcrumb" className="crumbs">
        <Link href="/">Home</Link> / Space-to-Earth Impact
      </nav>

      <header className="page-hero">
        <p className="eyebrow">Objective 4 · Terrestrial Transferability</p>
        <h1>From Orbital Fire Safety to Earth</h1>
        <p className="lede">
          Removing gravity strips away buoyant convection, revealing fundamental flame physics across{' '}
          {fullSources.length} NASA technical reports and {fullFindings.length} verified findings. Here is how
          microgravity combustion science directly improves fire safety and clean energy on Earth.
        </p>
      </header>

      <div className="grid-3" style={{ marginTop: 24 }}>
        {PILLARS.map((p) => (
          <article
            key={p.id}
            className="panel stack"
            style={{
              justifyContent: 'space-between',
              gap: 16,
              background:
                'radial-gradient(circle at 90% 10%, rgba(56, 189, 248, 0.12), transparent 55%), radial-gradient(circle at 10% 95%, rgba(255, 176, 32, 0.1), transparent 50%), rgba(13, 20, 38, 0.78)',
              borderColor: 'rgba(125, 211, 252, 0.24)',
            }}
          >
            <div className="stack" style={{ gap: 10 }}>
              <p className="eyebrow" style={{ margin: 0 }}>{p.eyebrow}</p>
              <h2 style={{ fontSize: 'var(--step-1)', margin: 0 }}>{p.title}</h2>
              <p className="meta" style={{ color: '#38bdf8', margin: 0 }}>{p.nasaLink}</p>
              <p style={{ margin: 0 }}>{p.description}</p>
              <blockquote style={{ margin: 0, paddingLeft: 12, borderLeft: '2px solid rgba(255,176,32,0.5)', fontSize: '0.92rem', opacity: 0.9 }}>
                {p.evidence}
              </blockquote>
            </div>
            <div>
              <Link className="btn btn-quiet btn-sm" href={p.href}>{p.cta}</Link>
            </div>
          </article>
        ))}
      </div>

      <section className="panel" style={{ marginTop: 28 }}>
        <p className="eyebrow">Scientific Honesty Boundary</p>
        <p className="meta" style={{ margin: 0 }}>
          AstraFlame separates <strong>physical mechanism transfer</strong> (e.g., diffusion-controlled extinction, multi-modal sensor fusion)
          from <strong>direct numerical extrapolation</strong>. Quantitative predictions for untested terrestrial or lunar geometries remain gated
          by our Physics Domain Safety Gate in <Link href="/model-lab">Model Lab</Link>.
        </p>
      </section>
    </div>
  );
}
