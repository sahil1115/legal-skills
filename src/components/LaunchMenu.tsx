import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import {
  AI_TOOLS,
  loadPreferredAiTool,
  savePreferredAiTool,
  type AiTool,
} from '../data/aiTools';
import { CheckIcon, ChevronDownIcon, LaunchIcon } from './Icons';

interface LaunchMenuProps {
  /** False until the prompt has loaded; the button does nothing until then. */
  ready: boolean;
  /**
   * Copies the prompt, synchronously, inside the click. Called before the
   * browser follows the link, so the copy finishes before the new tab takes
   * focus.
   */
  onLaunch: (tool: AiTool) => void;
}

/**
 * "Copy & open in {tool}": the sheet's primary action. One click copies the
 * filled prompt and opens a new chat in the user's AI tool; they paste and
 * send. The first click picks the tool, and the choice is remembered.
 *
 * Every entry is a real link to the tool's own new-chat page, so it opens in a
 * new tab without tripping popup blockers and works with middle-click. The
 * prompt is never put in the link.
 */
export function LaunchMenu({ ready, onLaunch }: LaunchMenuProps) {
  const [preferred, setPreferred] = useState<AiTool | undefined>(loadPreferredAiTool);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const items = () => Array.from(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);

  // Focus the remembered tool (or the first) when the menu opens.
  useEffect(() => {
    if (!open) return;
    const list = items();
    const current = list.find((el) => el.dataset.tool === preferred?.id);
    (current ?? list[0])?.focus();
  }, [open, preferred?.id]);

  // A click anywhere else closes the menu.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: globalThis.MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const launch = useCallback(
    (e: MouseEvent<HTMLAnchorElement>, tool: AiTool) => {
      if (!ready) {
        e.preventDefault();
        return;
      }
      onLaunch(tool);
      savePreferredAiTool(tool.id);
      setPreferred(tool);
      setOpen(false);
      // The menu item that had focus is about to unmount; keep focus on the
      // button so the sheet's keyboard handling carries on from there.
      requestAnimationFrame(() =>
        wrapRef.current?.querySelector<HTMLElement>('.launch__main')?.focus(),
      );
    },
    [ready, onLaunch],
  );

  const onMenuKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const list = items();
    const at = list.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'Escape') {
      // Close the menu, not the whole sheet.
      e.stopPropagation();
      e.preventDefault();
      setOpen(false);
      toggleRef.current?.focus();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      list[(at + 1) % list.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      list[(at - 1 + list.length) % list.length]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      list[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      list[list.length - 1]?.focus();
    } else if (e.key === 'Tab') {
      setOpen(false);
    }
  };

  return (
    <div className={`launch${preferred ? ' launch--split' : ''}`} ref={wrapRef}>
      {preferred ? (
        <a
          className={`btn btn--primary launch__main${ready ? '' : ' is-disabled'}`}
          href={preferred.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-disabled={!ready}
          onClick={(e) => launch(e, preferred)}
        >
          <LaunchIcon />
          <span className="launch__label">
            Copy &amp; open in <strong>{preferred.name}</strong>
          </span>
        </a>
      ) : null}
      <button
        type="button"
        ref={toggleRef}
        className={
          preferred ? 'btn btn--primary launch__toggle' : 'btn btn--primary launch__main'
        }
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={preferred ? 'Choose a different AI tool' : undefined}
        disabled={!ready}
        onClick={() => setOpen((o) => !o)}
      >
        {preferred ? null : (
          <>
            <LaunchIcon />
            <span className="launch__label">Copy &amp; open in…</span>
          </>
        )}
        <ChevronDownIcon className={`launch__chevron${open ? ' is-open' : ''}`} />
      </button>

      {open && (
        <div
          className="launch__menu"
          role="menu"
          aria-label="Open the prompt in"
          ref={menuRef}
          onKeyDown={onMenuKeyDown}
        >
          <p className="launch__menu-head">Copy the prompt, then open</p>
          {AI_TOOLS.map((tool) => (
            <a
              key={tool.id}
              role="menuitem"
              data-tool={tool.id}
              className="launch__item"
              href={tool.url}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={-1}
              onClick={(e) => launch(e, tool)}
            >
              <span className="launch__item-text">
                <span className="launch__item-name">{tool.name}</span>
                <span className="launch__item-maker">{tool.maker}</span>
              </span>
              {preferred?.id === tool.id ? (
                <CheckIcon className="launch__item-icon launch__item-icon--current" />
              ) : (
                <LaunchIcon className="launch__item-icon" />
              )}
            </a>
          ))}
          <p className="launch__menu-foot">
            Your details travel by clipboard, never in the link. Using another tool? Copy the prompt
            instead.
          </p>
        </div>
      )}
    </div>
  );
}
