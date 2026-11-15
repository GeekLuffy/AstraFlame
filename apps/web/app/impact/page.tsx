import type { Metadata } from 'next';
import Link from 'next/link';
import { fullFindings, fullSources } from '@astraflame/science';

export const metadata: Metadata = {
  title: 'Space-to-Earth Impact',
  description:
    'How NASA microgravity combustion insights from BASS-II and Saffire translate to terrestrial wildfire modeling, leaner propulsion, and enclosed-space fire sensors.',
};

const PILLARS = [
  {
    id: 'wildfire',
    num: '01',
    tag: 'Wildfire & Smoldering',
    title: 'Low-Flow Extinction & Smoldering Spread',
    mechanism: 'BASS-II Opposed-Flow Flame Spread (1–15 cm/s)',
    description:
      'Removing buoyant plumes isolates how slow opposed airflow governs flame spread and extinction limits over solid fuels. Those boundary-layer thresholds calibrate Earth smoldering models in oxygen-depleted peatlands, timber duff, and post-fire mop-up zones.',
    evidence:
      'BASS-II observed sustained burning down to low opposed flow rates before radiative losses force extinction.',
    href: '/atlas',
    cta: 'Inspect BASS-II records →',
  },
  {
    id: 'propulsion',
    num: '02',
    tag: 'Clean Propulsion',
    title: 'Lean-Burn & Low-Soot Flame Regimes',
    mechanism: 'Diffusion-Dominated Spherical Flames',
    description:
      'Buoyancy-free flames burn cooler, rounder, and with sharply reduced soot inception. Isolating molecular diffusion and radiative cooling helps terrestrial turbine and engine engineers design ultra-lean, low-particulate burners without buoyancy masking kinetics.',
    evidence:
      'Microgravity tests isolate blue, soot-free reaction zones at oxygen levels where 1 g flames produce luminous soot.',
    href: '/lab',
    cta: 'Compare 0 g vs 1 g in 3D Lab →',
  },
  {
    id: 'sensors',
    num: '03',
    tag: 'Industrial Safety',
    title: 'Multi-Modal Enclosed-Space Fire Sensors',
    mechanism: 'Saffire Duct Diagnostics & Radiometer Fusion',
    description:
      'Conventional ceiling smoke detectors rely on buoyant plumes that fail in microgravity—and in stratified industrial ducts, underground mines, cargo bays, and submarines. Fusing IR radiometry, O₂/CO₂ telemetry, and airflow catches smoldering before flashover.',
    evidence:
      'Saffire spacecraft burns show how ducted airflow, pressure, and multi-sensor signatures diverge from open-room 1 g fires.',
    href: '/challenge',
    cta: 'Explore 9-Stage SI Pipeline →',
  },
] as const;

export default function ImpactPage() {
  return (
    <div className="wrap page impact-page">
      <nav aria-label="Breadcrumb" className="crumbs">
        <Link href="/">Home</Link> / Space-to-Earth Impact
      </nav>

      <header className="page-head">
        <span className="mc-eyebrow">Objective 4 · Terrestrial Transferability</span>
        <h1>From Orbital Fire Safety to Earth</h1>
        <p className="lede">
          Removing gravity strips away buoyant convection, revealing fundamental flame physics across{' '}
          {fullSources.length} NASA technical reports and {fullFindings.length} verified findings. Here is how
          microgravity combustion science directly informs fire safety and clean combustion on Earth.
        </p>
      </header>

      <section className="impact-grid" aria-label="Space-to-Earth transfer pillars">
        {PILLARS.map((p) => (
          <article key={p.id} className="impact-card">
            <div className="stack" style={{ gap: 12 }}>
              <div className="impact-card-head">
                <span className="impact-num">{p.num}</span>
                <span className="impact-tag">{p.tag}</span>
              </div>
              <h2>{p.title}</h2>
              <p className="impact-mech">{p.mechanism}</p>
              <p className="impact-desc">{p.description}</p>
              <blockquote className="impact-quote">{p.evidence}</blockquote>
            </div>
            <div>
              <Link className="btn btn-quiet btn-sm" href={p.href}>
                {p.cta}
              </Link>
            </div>
          </article>
        ))}
      </section>

      <section className="impact-cad-section" aria-labelledby="impact-cad-title">
        <div className="impact-cad-head">
          <span className="impact-tag">Open STEM Hardware Kit</span>
          <h2 id="impact-cad-title">3D-Printable Classroom Models &amp; Engineering Blueprints</h2>
          <p>
            Watertight manifold CAD models (<code>.stl</code> for 3D printing, <code>.glb</code> for WebGL) and
            dimensioned vector blueprints (<code>.svg</code>) so schools, labs, and makerspaces can inspect or print
            microgravity combustion hardware.
          </p>
        </div>

        <div className="impact-cad-grid">
          <article className="impact-cad-card">
            <div className="impact-cad-preview">
              <img src="/cad/bass2-duct.svg" alt="Dimensioned CAD blueprint of the BASS-II flow duct" />
            </div>
            <h3>BASS-II Flow Duct</h3>
            <p>Beveled housing, quartz viewport, fan shroud, sample clamp, and N₂ quench nozzle.</p>
            <div className="impact-cad-links">
              <a className="btn btn-primary btn-sm" href="/cad/bass2-duct.stl" download>
                Download .STL
              </a>
              <a className="btn btn-quiet btn-sm" href="/cad/bass2-duct.glb" download>
                Download .GLB
              </a>
              <a className="btn btn-quiet btn-sm" href="/cad/bass2-duct.svg" target="_blank" rel="noreferrer">
                Blueprint .SVG ↗
              </a>
            </div>
          </article>

          <article className="impact-cad-card">
            <div className="impact-cad-preview">
              <img src="/cad/saffire-duct.svg" alt="Dimensioned CAD blueprint of the Cygnus Saffire duct" />
            </div>
            <h3>Cygnus Saffire Duct</h3>
            <p>Large-scale ribbed spacecraft cargo-module duct with central PMMA fuel slab.</p>
            <div className="impact-cad-links">
              <a className="btn btn-primary btn-sm" href="/cad/saffire-duct.stl" download>
                Download .STL
              </a>
              <a className="btn btn-quiet btn-sm" href="/cad/saffire-duct.glb" download>
                Download .GLB
              </a>
              <a className="btn btn-quiet btn-sm" href="/cad/saffire-duct.svg" target="_blank" rel="noreferrer">
                Blueprint .SVG ↗
              </a>
            </div>
          </article>

          <article className="impact-cad-card">
            <div className="impact-cad-preview">
              <img src="/cad/lunar-dome.svg" alt="Dimensioned CAD blueprint of the Artemis Lunar Habitat dome" />
            </div>
            <h3>Lunar Habitat Dome</h3>
            <p>Shelled 0.17 g surface habitat dome with airlock hatch for classroom fire-safety demos.</p>
            <div className="impact-cad-links">
              <a className="btn btn-primary btn-sm" href="/cad/lunar-dome.stl" download>
                Download .STL
              </a>
              <a className="btn btn-quiet btn-sm" href="/cad/lunar-dome.glb" download>
                Download .GLB
              </a>
              <a className="btn btn-quiet btn-sm" href="/cad/lunar-dome.svg" target="_blank" rel="noreferrer">
                Blueprint .SVG ↗
              </a>
            </div>
          </article>
        </div>
      </section>

      <section className="impact-boundary" aria-label="Scientific honesty boundary">
        <h2>Scientific Honesty Boundary: Mechanism Transfer vs. Extrapolation</h2>
        <p>
          AstraFlame separates <strong>physical mechanism transfer</strong> (diffusion-controlled extinction,
          multi-modal sensor fusion) from <strong>direct numerical extrapolation</strong>. Quantitative predictions for
          untested terrestrial or lunar geometries remain gated by our Physics Domain Safety Gate in{' '}
          <Link href="/model-lab">Model Lab</Link>.
        </p>
      </section>
    </div>
  );
}
