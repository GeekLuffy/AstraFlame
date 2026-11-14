import { AuraAvatar, type AuraMood, type AuraState } from './aura-avatar';

/** AURA indicator in a layout slot (server-safe inline vector stage). */
export function AuraStage({ state = 'idle', mood, className = '' }: { state?: AuraState; mood?: AuraMood; className?: string }) {
  return <div className={`pix-stage ${className}`} data-state={state}><AuraAvatar state={state} {...(mood ? { mood } : {})} /></div>;
}
