'use client';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { ExperimentsResponseSchema, type Coverage, type Experiment } from '@astraflame/shared';
import { callApi, Failure, useLatestRequest } from './client-api';
import { CoverageNote, Kind, type SourceRef } from './evidence-ui';
import { FilmGlyph } from './film-glyph';
import type { Pending } from './tool-kit';

const known = (e: Experiment, field: keyof Experiment['conditions']) => {
  const c = e.conditions[field];
  return c.status === 'known' ? `${c.value}${'unit' in c ? ` ${c.unit}` : ''}` : 'Unknown';
};

export function RecordCard({ experiment, sources }: { experiment: Experiment; sources: readonly SourceRef[] }) {
  const claim = experiment.claims[0];
  const pressure = known(experiment, 'pressureKpa');
  const src = sources.find((s) => experiment.sourceIds.includes(s.id));

  return (
    <article className="exhibit" data-testid="atlas-exhibit">
      <div className="exhibit-visual" aria-hidden="true">
        <div style={{ width: '100%', maxWidth: 380 }}>
          <FilmGlyph />
        </div>
      </div>
      <div className="exhibit-body">
        <p className="eyebrow" style={{ margin: 0, color: 'var(--accent-text)' }}>
          {experiment.program} · Test {experiment.testId} · Admitted Exhibit
        </p>
        <h2>
          <Link href={`/experiments/${experiment.id}`}>{experiment.title}</Link>
        </h2>
        {claim && (
          <p className="exhibit-claim">
            <Kind kind={claim.kind} /> {claim.text}
          </p>
        )}
        <dl className="readouts">
          <div>
            <dt>Calibrated O₂</dt>
            <dd>{known(experiment, 'oxygenPct')}</dd>
          </div>
          <div>
            <dt>Material</dt>
            <dd>{known(experiment, 'material')}</dd>
          </div>
          <div>
            <dt>Initial airflow</dt>
            <dd>{known(experiment, 'flowCmS')}</dd>
          </div>
          <div>
            <dt>Pressure</dt>
            <dd data-unknown={pressure === 'Unknown' ? '' : undefined}>
              {pressure === 'Unknown' ? 'Not recorded' : pressure}
            </dd>
          </div>
        </dl>
        <div className="exhibit-footer">
          <Link className="btn btn-primary" href={`/experiments/${experiment.id}`}>
            Inspect {experiment.testId} Dossier <span aria-hidden="true">→</span>
          </Link>
          <p className="meta" style={{ margin: 0 }}>
            Source:{' '}
            {src ? (
              <a href={src.url} rel="noopener noreferrer" target="_blank">
                {src.title} (NASA NTRS)<span aria-hidden="true"> ↗</span>
              </a>
            ) : (
              experiment.sourceIds[0]
            )}
          </p>
        </div>
      </div>
    </article>
  );
}

// ---------- Experiment Atlas ----------
export type AtlasQuery = {
  q?: string | undefined;
  program?: string | undefined;
  material?: string | undefined;
  flowDirection?: string | undefined;
  gravity?: string | undefined;
  sourceId?: string | undefined;
  observation?: string | undefined;
  oxygenPct?: number | undefined;
  pressureKpa?: number | undefined;
  flowCmS?: number | undefined;
};

export function Atlas({
  initial,
  query,
  facets,
  sources,
}: {
  initial: { items: Experiment[]; total: number; coverage: Coverage };
  query: AtlasQuery;
  facets: { program: string[]; material: string[]; flowDirection: string[] };
  sources: SourceRef[];
}) {
  const [state, setState] = useState<Pending<{ items: Experiment[]; total: number; coverage: Coverage }>>({
    status: 'done',
    data: initial,
  });
  const [last, setLast] = useState<URLSearchParams | null>(null);
  const begin = useLatestRequest();

  const run = async (params: URLSearchParams) => {
    const r = begin();
    setLast(params);
    setState({ status: 'loading' });
    const result = await callApi(`/api/experiments?${params}`, ExperimentsResponseSchema, undefined, r.signal);
    if (!r.isCurrent()) return;
    setState(result.ok ? { status: 'done', data: result.data } : { status: 'failed', failure: result });
    if (result.ok) history.replaceState(null, '', params.size ? `/atlas?${params}` : '/atlas');
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();
    for (const [k, v] of new FormData(event.currentTarget)) {
      if (typeof v === 'string' && v.trim()) params.set(k, v.trim());
    }
    void run(params);
  };

  const facet = (name: keyof typeof facets, label: string) => (
    <div className="field">
      <label htmlFor={`atlas-${name}`}>{label}</label>
      <select id={`atlas-${name}`} name={name} defaultValue={query[name] ?? ''}>
        <option value="">Any</option>
        {facets[name].map((v) => (
          <option key={v} value={v}>
            {v}
          </option>
        ))}
      </select>
    </div>
  );

  const data = state.status === 'done' ? state.data : null;

  return (
    <div className="atlas-main">
      <form
        className="atlas-search atlas-search-card"
        role="search"
        aria-label="Search admitted experiments"
        action="/atlas"
        method="get"
        onSubmit={submit}
      >
        <div className="search-row">
          <div className="field">
            <label htmlFor="atlas-q">Search admitted dossiers</label>
            <input
              id="atlas-q"
              name="q"
              type="search"
              defaultValue={query.q}
              maxLength={200}
              placeholder="e.g. PMMA, opposed flow, 17.4%"
              aria-describedby="atlas-q-hint"
            />
          </div>
          <button className="btn btn-primary" type="submit" disabled={state.status === 'loading'}>
            Search
          </button>
          <a className="btn btn-quiet" href="/atlas">
            Reset
          </a>
        </div>
        <small id="atlas-q-hint">All search terms must match a primary-source-verified record.</small>

        <fieldset className="filter-row">
          <legend>Filter admitted catalog</legend>
          {facet('program', 'Program')}
          {facet('material', 'Material')}
          {facet('flowDirection', 'Flow direction')}
        </fieldset>

        <details
          className="disclose atlas-more"
          open={
            !!(
              query.sourceId ||
              query.observation ||
              query.gravity ||
              query.oxygenPct !== undefined ||
              query.pressureKpa !== undefined ||
              query.flowCmS !== undefined
            )
          }
        >
          <summary>Measured condition &amp; NASA source filters</summary>
          <div className="filter-row atlas-more-grid">
            <div className="field">
              <label htmlFor="atlas-sourceId">NASA source</label>
              <select id="atlas-sourceId" name="sourceId" defaultValue={query.sourceId ?? ''}>
                <option value="">Any</option>
                {sources.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="atlas-observation">Observation text</label>
              <input
                id="atlas-observation"
                name="observation"
                type="text"
                maxLength={200}
                defaultValue={query.observation}
                placeholder="e.g. burned entire sample"
              />
            </div>
            <div className="field">
              <label htmlFor="atlas-gravity">Gravity regime</label>
              <input
                id="atlas-gravity"
                name="gravity"
                type="text"
                maxLength={200}
                defaultValue={query.gravity}
                placeholder="e.g. microgravity"
              />
            </div>
            <div className="field">
              <label htmlFor="atlas-oxygenPct">Recorded O₂ (vol%)</label>
              <input
                id="atlas-oxygenPct"
                name="oxygenPct"
                type="number"
                min={0}
                max={100}
                step="any"
                defaultValue={query.oxygenPct}
              />
            </div>
            <div className="field">
              <label htmlFor="atlas-pressureKpa">Recorded pressure (kPa)</label>
              <input
                id="atlas-pressureKpa"
                name="pressureKpa"
                type="number"
                min={0}
                step="any"
                defaultValue={query.pressureKpa}
              />
            </div>
            <div className="field">
              <label htmlFor="atlas-flowCmS">Recorded airflow (cm/s)</label>
              <input
                id="atlas-flowCmS"
                name="flowCmS"
                type="number"
                min={0}
                step="any"
                defaultValue={query.flowCmS}
              />
            </div>
          </div>
          <small>
            Measured filters match only values explicitly recorded in the NASA source; unknown fields are never assumed.
          </small>
        </details>
      </form>

      <section aria-labelledby="atlas-results" aria-busy={state.status === 'loading'}>
        <h2 id="atlas-results" className="sr-only">
          Results
        </h2>
        <div className="results-meta" aria-live="polite">
          {state.status === 'loading' ? (
            <span>Searching admitted catalog…</span>
          ) : (
            data && (
              <span>
                {data.total} admitted dossier{data.total === 1 ? '' : 's'} matched
              </span>
            )
          )}
          <span>Status: primary-source cell verified</span>
        </div>
        {state.status === 'failed' && <Failure failure={state.failure} onRetry={last ? () => void run(last) : undefined} />}
        {state.status === 'loading' && <div className="loading-bar" aria-hidden="true" />}
        {data &&
          (data.items.length ? (
            data.items.map((e) => <RecordCard key={e.id} experiment={e} sources={sources} />)
          ) : (
            <div className="notice" data-tone="info">
              <p>
                <strong>No admitted dossier matches those filters.</strong> Only BASS-II B20 is currently admitted for automated claim scoring; quarantined legacy rows are excluded.
              </p>
              <p>
                <a className="btn btn-primary btn-sm" href="/atlas">
                  Reset and show B20
                </a>
              </p>
            </div>
          ))}
        <div style={{ marginTop: 20 }}>
          <CoverageNote coverage={(data ?? initial).coverage} />
        </div>
      </section>
    </div>
  );
}
