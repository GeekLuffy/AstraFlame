'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import type { FlameVisionDataset } from '@/lib/vision';

type Props = {
  datasets: FlameVisionDataset[];
};

function pointsToSvg(poly: [number, number][]): string {
  return poly.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}

export function VisionStudio({ datasets }: Props) {
  const [selectedSlug, setSelectedSlug] = useState(datasets[0]?.slug ?? '');
  const [frameIndex, setFrameIndex] = useState(0);
  const [showOutlines, setShowOutlines] = useState(true);
  const [showBbox, setShowBbox] = useState(true);
  const [showRoi, setShowRoi] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const dataset = useMemo(
    () => datasets.find((d) => d.slug === selectedSlug) ?? datasets[0],
    [datasets, selectedSlug]
  );

  const safeIndex = dataset ? Math.min(frameIndex, Math.max(0, dataset.frames.length - 1)) : 0;
  const frame = dataset?.frames[safeIndex];

  const peakArea = useMemo(
    () => (dataset ? Math.max(1, ...dataset.frames.map((f) => f.area_px)) : 1),
    [dataset]
  );

  const sparkPoints = useMemo(() => {
    if (!dataset || dataset.frames.length <= 1) return '';
    return dataset.frames
      .map((f, idx) => {
        const x = (idx / Math.max(1, dataset.frames.length - 1)) * 420;
        const y = 78 - (f.area_px / peakArea) * 68;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [dataset, peakArea]);

  if (!dataset || !frame) {
    return <div className="surface-card">No flame-vision datasets found.</div>;
  }

  const activeDataset = dataset;
  const [fw, fh] = activeDataset.frame_size;
  const [rx0, ry0, rx1, ry1] = activeDataset.roi;
  const [bx0, by0, bx1, by1] = frame.bbox;
  const [cx, cy] = frame.centroid;

  const luminousShare = frame.area_px > 0 ? Math.round((frame.luminous_px / frame.area_px) * 100) : 0;
  const blueShare = frame.area_px > 0 ? Math.max(0, 100 - luminousShare) : 0;

  function selectDataset(slug: string) {
    setSelectedSlug(slug);
    setFrameIndex(0);
  }

  function scrubFrame(nextIndex: number) {
    setFrameIndex(nextIndex);
    if (activeDataset.kind === 'video' && videoRef.current) {
      const targetTime = activeDataset.frames[nextIndex]?.t ?? 0;
      videoRef.current.currentTime = targetTime;
    }
  }

  return (
    <div className="vs-shell">
      <div className="vs-tabs" role="tablist" aria-label="NASA Optical Telemetry Datasets">
        {datasets.map((item) => {
          const active = item.slug === dataset.slug;
          return (
            <button
              key={item.slug}
              type="button"
              role="tab"
              aria-selected={active}
              className={`vs-tab ${active ? 'vs-tab-active' : ''}`}
              onClick={() => selectDataset(item.slug)}
            >
              <span className="vs-tab-prog">{item.program}</span>
              <span className="vs-tab-title">{item.title}</span>
              <span className="vs-tab-meta">
                {item.frames.length} {item.frames.length === 1 ? 'frame' : 'frames'} · {item.frame_size[0]}×{item.frame_size[1]}
              </span>
            </button>
          );
        })}
      </div>

      <div className="vs-grid">
        <div className="vs-stage-card">
          <div className="vs-stage-head">
            <div>
              <span className="badge badge-accent">{dataset.version}</span>
              <h2 className="vs-stage-title">{dataset.title}</h2>
              <p className="vs-stage-sub">{dataset.summary}</p>
            </div>
            <div className="vs-toggles">
              <label className="vs-toggle">
                <input type="checkbox" checked={showOutlines} onChange={(e) => setShowOutlines(e.target.checked)} />
                <span>Contours ({frame.outlines.length})</span>
              </label>
              <label className="vs-toggle">
                <input type="checkbox" checked={showBbox} onChange={(e) => setShowBbox(e.target.checked)} />
                <span>BBox & Centroid</span>
              </label>
              <label className="vs-toggle">
                <input type="checkbox" checked={showRoi} onChange={(e) => setShowRoi(e.target.checked)} />
                <span>ROI Gate</span>
              </label>
            </div>
          </div>

          <div className="vs-viewport" style={{ aspectRatio: `${fw} / ${fh}` }}>
            {dataset.kind === 'video' ? (
              <video
                ref={videoRef}
                src={dataset.mediaSrc}
                poster={dataset.posterSrc}
                controls
                playsInline
                muted
                className="vs-media"
                onTimeUpdate={(e) => {
                  const t = e.currentTarget.currentTime;
                  let best = 0;
                  let bestDiff = Infinity;
                  dataset.frames.forEach((f, i) => {
                    const diff = Math.abs(f.t - t);
                    if (diff < bestDiff) {
                      bestDiff = diff;
                      best = i;
                    }
                  });
                  setFrameIndex(best);
                }}
              />
            ) : (
              <img src={dataset.mediaSrc} alt={dataset.title} className="vs-media" />
            )}

            <svg
              className="vs-overlay"
              viewBox={`0 0 ${fw} ${fh}`}
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {showRoi && (
                <rect
                  x={rx0 * fw}
                  y={ry0 * fh}
                  width={(rx1 - rx0) * fw}
                  height={(ry1 - ry0) * fh}
                  fill="none"
                  stroke="rgba(56, 189, 248, 0.45)"
                  strokeWidth={Math.max(2, fw * 0.002)}
                  strokeDasharray="10 8"
                />
              )}

              {showOutlines &&
                frame.outlines.map((poly, idx) => (
                  <polygon
                    key={idx}
                    points={pointsToSvg(poly)}
                    fill="rgba(255, 176, 32, 0.14)"
                    stroke="#38bdf8"
                    strokeWidth={Math.max(2, fw * 0.0028)}
                    strokeLinejoin="round"
                  />
                ))}

              {showBbox && (
                <g>
                  <rect
                    x={bx0}
                    y={by0}
                    width={Math.max(1, bx1 - bx0)}
                    height={Math.max(1, by1 - by0)}
                    fill="none"
                    stroke="#ffb020"
                    strokeWidth={Math.max(2, fw * 0.0025)}
                    strokeDasharray="6 5"
                  />
                  <line
                    x1={cx - fw * 0.025}
                    y1={cy}
                    x2={cx + fw * 0.025}
                    y2={cy}
                    stroke="#34d399"
                    strokeWidth={Math.max(2, fw * 0.0025)}
                  />
                  <line
                    x1={cx}
                    y1={cy - fh * 0.025}
                    x2={cx}
                    y2={cy + fh * 0.025}
                    stroke="#34d399"
                    strokeWidth={Math.max(2, fw * 0.0025)}
                  />
                  <circle
                    cx={cx}
                    cy={cy}
                    r={Math.max(4, fw * 0.006)}
                    fill="#34d399"
                  />
                </g>
              )}
            </svg>
          </div>

          {dataset.frames.length > 1 && (
            <div className="vs-timeline">
              <div className="vs-timeline-head">
                <span>
                  Frame {safeIndex + 1} / {dataset.frames.length} · t = {frame.t.toFixed(1)}s ({dataset.sample_fps} fps)
                </span>
                <span>Peak flame area: {peakArea.toLocaleString('en-US')} px</span>
              </div>
              <svg viewBox="0 0 420 84" className="vs-sparkline" role="img" aria-label="Flame pixel area over time">
                <polyline fill="none" stroke="#38bdf8" strokeWidth="2" points={sparkPoints} />
                <line
                  x1={(safeIndex / Math.max(1, dataset.frames.length - 1)) * 420}
                  y1={0}
                  x2={(safeIndex / Math.max(1, dataset.frames.length - 1)) * 420}
                  y2={84}
                  stroke="#ffb020"
                  strokeWidth="2"
                />
              </svg>
              <input
                type="range"
                min={0}
                max={dataset.frames.length - 1}
                value={safeIndex}
                onChange={(e) => scrubFrame(Number(e.target.value))}
                className="vs-scrubber"
                aria-label="Scrub telemetry frame"
              />
            </div>
          )}
        </div>

        <aside className="vs-telemetry-card">
          <div className="vs-panel-label">Frame Optical Telemetry</div>
          <div className="vs-kpi-grid">
            <div className="vs-kpi">
              <span className="vs-kpi-label">Flame Area</span>
              <strong className="vs-kpi-value">{frame.area_px.toLocaleString('en-US')} px</strong>
              <span className="vs-kpi-sub">{(frame.area_frac * 100).toFixed(2)}% of frame</span>
            </div>
            <div className="vs-kpi">
              <span className="vs-kpi-label">Regions</span>
              <strong className="vs-kpi-value">{frame.regions}</strong>
              <span className="vs-kpi-sub">
                {frame.width_px}×{frame.height_px} px span
              </span>
            </div>
            <div className="vs-kpi">
              <span className="vs-kpi-label">Mean Brightness</span>
              <strong className="vs-kpi-value">{frame.mean_brightness.toFixed(1)}</strong>
              <span className="vs-kpi-sub">{(frame.saturated_frac * 100).toFixed(1)}% saturated</span>
            </div>
            <div className="vs-kpi">
              <span className="vs-kpi-label">Centroid (x, y)</span>
              <strong className="vs-kpi-value">
                {Math.round(cx)}, {Math.round(cy)}
              </strong>
              <span className="vs-kpi-sub">px coordinates</span>
            </div>
          </div>

          <div className="vs-split-box">
            <div className="vs-split-head">
              <span>Luminous Soot vs. Blue Emission</span>
              <span>
                {luminousShare}% / {blueShare}%
              </span>
            </div>
            <div className="vs-split-bar">
              <div className="vs-split-lum" style={{ width: `${luminousShare}%` }} />
              <div className="vs-split-blue" style={{ width: `${blueShare}%` }} />
            </div>
            <div className="vs-split-counts">
              <span>Luminous: {frame.luminous_px.toLocaleString('en-US')} px</span>
              <span>Blue: {frame.blue_px.toLocaleString('en-US')} px</span>
            </div>
          </div>

          <div className="vs-flags-box">
            <div className="vs-panel-label">Telemetry Flags</div>
            {frame.flags.length === 0 ? (
              <span className="badge badge-pass">clean exposure · nominal contour</span>
            ) : (
              <div className="vs-flags-row">
                {frame.flags.map((flag) => (
                  <span key={flag} className="badge badge-warn">
                    {flag.replaceAll('_', ' ')}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="vs-note">
            <strong>Measurement Boundary:</strong> Units are{' '}
            <code>{dataset.units}</code>.{' '}
            {dataset.blue_note ? dataset.blue_note : 'Pixel segmentation only; no physical length scale is inferred without camera calibration.'}
          </div>

          {dataset.experimentId && (
            <div className="vs-links">
              <Link href={`/experiments/${dataset.experimentId}`} className="btn btn-primary btn-sm">
                Open NASA Record ({dataset.experimentId})
              </Link>
              <Link href="/compare" className="btn btn-ghost btn-sm">
                Compare Fair Tests
              </Link>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
