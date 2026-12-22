import { useEffect, useRef, useState } from 'react';
import { downloadSkillPack, type PackExtras } from '../lib/pack';
import { DownloadIcon } from './Icons';

type PackState = 'idle' | 'working' | 'done' | 'failed';

/** How long "Downloaded" stays before the button reads as itself again. */
const DONE_MS = 4000;

interface PackButtonProps {
  /** The skills to pack, in the order the README should list them. */
  ids: readonly string[];
  /** README title, e.g. "United Kingdom · Employment". */
  title: string;
  filename: string;
  /** The button's resting label. */
  label: string;
  className?: string;
  /** For an agent: stage order and the agent's own prompt. */
  extras?: PackExtras;
  /** Called once the download has started. */
  onDownloaded?: (count: number) => void;
}

/**
 * Downloads a set of skills as one ZIP of Agent Skills folders, ready to copy
 * into an AI tool's skills folder, with a README saying how. The pack is
 * built in the browser; the button says while it works, when the file is on
 * its way, and if it could not be made.
 */
export function PackButton({
  ids,
  title,
  filename,
  label,
  className = 'link-btn pack-btn',
  extras,
  onDownloaded,
}: PackButtonProps) {
  const [state, setState] = useState<PackState>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function run() {
    if (state === 'working' || ids.length === 0) return;
    clearTimeout(timer.current);
    setState('working');
    const ok = await downloadSkillPack(ids, title, filename, extras);
    setState(ok ? 'done' : 'failed');
    if (ok) onDownloaded?.(ids.length);
    timer.current = setTimeout(() => setState('idle'), ok ? DONE_MS : DONE_MS * 2);
  }

  const text =
    state === 'working'
      ? 'Packing…'
      : state === 'done'
        ? `Downloaded ${filename}`
        : state === 'failed'
          ? 'Could not build the pack. Try again'
          : label;

  return (
    <button
      type="button"
      className={className}
      onClick={run}
      aria-busy={state === 'working'}
      data-state={state}
      title="A ZIP with one Agent Skills folder per skill (SKILL.md and skill.json), the shared safety rules and a README on installing them. Built in your browser."
    >
      <DownloadIcon size={14} />
      <span aria-live="polite">{text}</span>
    </button>
  );
}
