'use client';

import { catalog } from '@astraflame/science';
import {
  claimTrialStatements,
  createCampaign,
  replayCampaign,
  trainingDiagnostic,
  trainingProgress,
  transitionCampaign,
  type CampaignRecord,
} from '@astraflame/game-core';
import {
  CampaignRecordSchema,
  PublicCampaignViewSchema,
  type CampaignAction,
} from '@astraflame/shared';
import type { PublicController, State } from './public-controller';
import type { ActionResult, PassportExport, PublicView } from './public-transport';

const STORAGE_KEY = 'astraflame.localCampaign.v1';
const LOCAL_RUNTIME_ID = '00000000-0000-4000-8000-000000000001';

function makeUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function projectView(record: CampaignRecord): PublicView {
  const view = replayCampaign(record, catalog);
  const s = view.state;
  return PublicCampaignViewSchema.parse({
    protocol: 'public-campaign-v1',
    runtimeId: LOCAL_RUNTIME_ID,
    sessionId: record.sessionId,
    revision: record.events.length,
    activeMission: s.activeMission,
    completedMissions: s.completedMissions,
    trainingStep: trainingProgress(view).step,
    installedPartIds: s.setup.installedParts.map((p) => p.partId),
    diagnostic: view.training.diagnosticRevision !== null ? trainingDiagnostic(view) : null,
    sourceReviewed: view.sourceReviewed,
    selectedExperimentId: view.selectedExperimentId,
    predictionLocked: s.predictions.length > 0,
    passport: s.passport,
    inspectedExperimentIds: s.inspectedExperimentIds,
    prediction: s.predictions.at(-1)?.prediction ?? null,
    explanation: view.explanation,
    appraisals: view.appraisals,
    habitat: view.habitat,
    decision: s.decision?.verdict ?? null,
    proposalCount: s.proposals.length,
    trialStatements:
      s.activeMission === 'claim-trial'
        ? claimTrialStatements.map(({ id, text, origin }) => ({ id, text, origin }))
        : [],
    scope: 'educational-progress-not-scientific-certification',
  });
}

function loadOrCreateRecord(): CampaignRecord {
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = CampaignRecordSchema.safeParse(JSON.parse(raw));
        if (parsed.success && parsed.data.datasetVersion === catalog.datasetVersion) {
          replayCampaign(parsed.data, catalog);
          return parsed.data;
        }
      }
    } catch {
      // Fall through to create a fresh local campaign record.
    }
  }
  const fresh = createCampaign(makeUuid(), catalog, new Date().toISOString());
  saveRecord(fresh);
  return fresh;
}

function saveRecord(record: CampaignRecord): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage quota errors in restricted browser contexts.
  }
}

/**
 * Browser-local PublicController backed by @astraflame/game-core and localStorage.
 * Enables full interactive 5-mission campaign play without requiring a database server.
 */
export function createLocalPublicController(): PublicController {
  let record: CampaignRecord | null = null;
  let state: State = {
    phase: 'booting',
    view: null,
    expiresAt: null,
    last: null,
    notice: null,
    retryAt: null,
    canRetry: false,
  };
  const listeners = new Set<() => void>();
  const set = (patch: Partial<State>) => {
    state = { ...state, ...patch };
    listeners.forEach((l) => l());
  };

  return {
    get: () => state,
    subscribe(l: () => void) {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    async boot() {
      record = loadOrCreateRecord();
      set({
        phase: 'ready',
        view: projectView(record),
        expiresAt: null,
        last: null,
        notice: null,
        retryAt: null,
        canRetry: false,
      });
    },
    async act(action: CampaignAction): Promise<boolean> {
      if (!record) record = loadOrCreateRecord();
      const nowIso = new Date().toISOString();
      const prevAt = record.events.at(-1)?.at ?? record.startedAt;
      const safeAt = nowIso >= prevAt ? nowIso : prevAt;

      const outcome = transitionCampaign(record, action, catalog, safeAt);
      if (!outcome.ok) {
        const result: ActionResult = {
          ok: false,
          view: projectView(record),
          code: outcome.code,
          message: outcome.message,
        };
        set({ phase: 'ready', last: { action, result }, notice: null });
        return true;
      }

      record = outcome.record;
      saveRecord(record);
      const nextView = projectView(record);
      const result: ActionResult = {
        ok: true,
        view: nextView,
        ...(outcome.feedback ? { feedback: outcome.feedback } : {}),
      };
      set({ phase: 'ready', view: nextView, last: { action, result }, notice: null });
      return true;
    },
    async retry() {
      if (!record) {
        record = loadOrCreateRecord();
      }
      set({
        phase: 'ready',
        view: projectView(record),
        notice: null,
        canRetry: false,
        retryAt: null,
      });
    },
    async restart() {
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.removeItem(STORAGE_KEY);
        } catch {
          // Ignore storage removal errors.
        }
      }
      record = createCampaign(makeUuid(), catalog, new Date().toISOString());
      saveRecord(record);
      set({
        phase: 'ready',
        view: projectView(record),
        expiresAt: null,
        last: null,
        notice: null,
        retryAt: null,
        canRetry: false,
      });
    },
    async exportPassport(): Promise<PassportExport | null> {
      if (!record) record = loadOrCreateRecord();
      const view = projectView(record);
      return {
        sessionId: view.sessionId,
        revision: view.revision,
        passport: view.passport,
        scope: view.scope,
      };
    },
  };
}
