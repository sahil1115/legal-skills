/**
 * The script for the static skill pages (`/s/<skill-id>/`) and agent pages
 * (`/agents/<slug>/`): the composer that runs a skill or agent on the page itself. What a visitor types is written into the
 * prompt beside it, then copied and opened in their AI tool in one click.
 *
 * Bundled on its own by scripts/build-share-pages.mjs, without React or the
 * catalogue, so the pages stay light. It shares the app's prompt code, so the
 * same words produce the same prompt in both places.
 *
 * What is typed lives in the form only. It is never stored, put in a link or
 * sent to analytics: events carry the skill or agent id, the tool id and
 * whether the visitor had written anything.
 *
 * An agent page sets `data-kind="agent"` and `data-header="AGENT INPUTS"` on
 * the body, and carries the prompt without review pauses beside the one shown,
 * for its checkpoint switch.
 */
import { AI_TOOLS, getAiTool, loadPreferredAiTool, savePreferredAiTool } from '../data/aiTools';
import { copyTextSync } from '../lib/clipboard';
import { isFilled, promptFields, promptSegments, type FieldValues, type InputsHeader } from '../lib/fill';
import { pasteHint } from '../lib/handoff';

const IDLE_NOTE = 'Free, no sign-up. What you type stays on this page.';
/** Tallest a box grows before it scrolls, as in the app. */
const MAX_HEIGHT = 260;

const skillId = document.body.dataset.skill ?? '';
const skillLabel = document.body.dataset.label ?? skillId;
const isAgent = document.body.dataset.kind === 'agent';
const header: InputsHeader = isAgent ? 'AGENT INPUTS' : 'INPUTS';
/** What the page runs, in status messages. */
const noun = isAgent ? 'inputs' : 'details';
const pre = document.querySelector<HTMLPreElement>('#prompt');
const run = document.querySelector<HTMLElement>('#run');

if (pre && run) start(pre, run);

function count(path: string, title: string): void {
  try {
    window.goatcounter?.count?.({ path: `${path}/${skillId}`, title: `${title}: ${skillLabel}`, event: true });
  } catch {
    // Counting must never break the page.
  }
}

async function copyText(text: string): Promise<boolean> {
  if (copyTextSync(text)) return true;
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** Adds prompt text, with each <placeholder> marked as the built page marks it. */
function appendPlain(parent: Node, text: string): void {
  let at = 0;
  for (const match of text.matchAll(/<[^\n]{1,220}?>/g)) {
    parent.appendChild(document.createTextNode(text.slice(at, match.index)));
    const slot = document.createElement('span');
    slot.className = 'slot';
    slot.textContent = match[0];
    parent.appendChild(slot);
    at = match.index + match[0].length;
  }
  parent.appendChild(document.createTextNode(text.slice(at)));
}

/** The other version of an agent's prompt, carried as JSON beside the page. */
function readAlternate(): string | null {
  const el = document.getElementById('prompt-alternate');
  if (!el?.textContent) return null;
  try {
    const text: unknown = JSON.parse(el.textContent);
    return typeof text === 'string' ? text : null;
  } catch {
    return null;
  }
}

function start(pre: HTMLPreElement, run: HTMLElement): void {
  const shown = pre.textContent ?? '';
  // An agent's switch moves between the prompt with review pauses (shown) and
  // the one without (carried alongside). The inputs block is the same in both.
  const alternate = readAlternate();
  const pauses = run.querySelector<HTMLInputElement>('[data-checkpoints]');
  const pauseHint = run.querySelector<HTMLElement>('[data-checkpoints-hint]');
  let template = shown;
  const fields = promptFields(template, header);
  const situation = run.querySelector<HTMLTextAreaElement>('#situation')!;
  const details = [...run.querySelectorAll<HTMLTextAreaElement>('[data-key]')];
  const status = run.querySelector<HTMLElement>('#run-status')!;
  const progress = run.querySelector<HTMLElement>('[data-progress]');
  const example = run.querySelector<HTMLButtonElement>('[data-example]');
  const clear = run.querySelector<HTMLButtonElement>('[data-clear]');
  const promptTitle = document.querySelector<HTMLElement>('[data-prompt-title]');
  const tools = [...run.querySelectorAll<HTMLAnchorElement>('[data-tool]')];
  const exampleText = example?.dataset.example ?? '';

  let current = '';
  let personal = false;
  /** The tool just opened, while its hand-off note is showing. */
  let sentTo: string | null = null;

  function answers(): FieldValues {
    return Object.fromEntries(details.map((el) => [el.dataset.key!, el.value]));
  }

  function note(): string {
    const hasSituation = isFilled(situation.value);
    const answered = details.filter((el) => isFilled(el.value)).length;
    const some = `${answered} of ${fields.length} ${noun}`;
    if (hasSituation && answered > 0) return `Your situation and ${some} are in the prompt.`;
    if (hasSituation && situation.value.trim() === exampleText.trim())
      return 'The example is in the prompt. Run it as it is, or swap in your own facts.';
    if (hasSituation) return 'Your situation is in the prompt. The model asks for anything it leaves out.';
    if (answered > 0) return `${some} are in the prompt.`;
    return IDLE_NOTE;
  }

  function say(text: string, tone: '' | 'sent' | 'error' = ''): void {
    status.textContent = text;
    status.dataset.tone = tone;
  }

  function grow(el: HTMLTextAreaElement): void {
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight + 2, MAX_HEIGHT)}px`;
    el.style.overflowY = el.scrollHeight + 2 > MAX_HEIGHT ? 'auto' : 'hidden';
  }

  /** Rewrites the prompt from the form. The text shown is the text copied. */
  function render(): void {
    const segments = promptSegments(template, answers(), situation.value, header);
    const next = document.createDocumentFragment();
    for (const segment of segments) {
      if (segment.kind === 'filled') {
        const mark = document.createElement('mark');
        mark.className = 'yours';
        mark.textContent = segment.text;
        next.appendChild(mark);
      } else {
        appendPlain(next, segment.text);
      }
    }
    pre.replaceChildren(next);
    // The app's prompt ends with a newline; so does this one.
    current = `${segments.map((s) => s.text).join('')}\n`;

    const answered = details.filter((el) => isFilled(el.value)).length;
    const filled = isFilled(situation.value) || answered > 0;
    // The sample scenario is not the visitor's own matter, so it isn't counted as one.
    personal = answered > 0 || (filled && situation.value.trim() !== exampleText.trim());
    run.dataset.filled = String(filled);
    if (progress) progress.textContent = `${answered} of ${fields.length}`;
    if (example) example.hidden = filled;
    if (clear) clear.hidden = !filled;
    if (promptTitle) promptTitle.textContent = filled ? 'Your prompt' : 'The prompt';
    sentTo = null;
    say(note());

    // Keep their words in view in the prompt box, under the heading above them.
    const first = pre.querySelector<HTMLElement>('.yours');
    if (first) pre.scrollTop += first.getBoundingClientRect().top - pre.getBoundingClientRect().top - 84;
  }

  if (pauses && alternate !== null) {
    pauses.addEventListener('change', () => {
      template = pauses.checked ? shown : alternate;
      if (pauseHint) pauseHint.textContent = (pauses.checked ? pauseHint.dataset.on : pauseHint.dataset.off) ?? '';
      render();
    });
  }

  for (const el of [situation, ...details]) {
    el.addEventListener('input', () => {
      grow(el);
      render();
    });
  }

  // A closed <details> has no layout, so its boxes are sized when it opens.
  run.querySelector('details')?.addEventListener('toggle', () => details.forEach(grow));

  example?.addEventListener('click', () => {
    situation.value = exampleText;
    grow(situation);
    render();
    // This button has just gone; the one in its place takes the focus, which
    // unlike the text box doesn't bring up a phone's keyboard.
    clear?.focus({ preventScroll: true });
  });

  clear?.addEventListener('click', () => {
    for (const el of [situation, ...details]) {
      el.value = '';
      grow(el);
    }
    render();
    pre.scrollTop = 0;
    situation.focus({ preventScroll: true });
  });

  function showPreferred(): void {
    const preferred = loadPreferredAiTool()?.id;
    for (const link of tools) link.classList.toggle('tool--last', link.dataset.tool === preferred);
  }

  for (const link of tools) {
    link.addEventListener('click', () => {
      const tool = getAiTool(link.dataset.tool) ?? AI_TOOLS[0];
      const suffix = personal ? '-filled' : '';
      const label = personal ? ' (filled)' : '';
      // The copy runs inside the click, before the new tab takes focus.
      void copyText(current).then((ok) => {
        if (!ok) {
          say('Copy failed. Select the prompt text and copy it by hand.', 'error');
          return;
        }
        sentTo = tool.name;
        const pausing = isAgent && pauses?.checked !== false ? ' It will stop after stage 1 for your review.' : '';
        say(`Copied. In ${tool.name}, ${pasteHint()} and send.${pausing}`, 'sent');
        if (isAgent) {
          count(`agent-open-${tool.id}${suffix}`, `Agent open in ${tool.id}${label}`);
          count(`agent-page-run-${tool.id}${suffix}`, `Open from agent page in ${tool.id}${label}`);
        } else {
          count(`open-${tool.id}${suffix}`, `Open in ${tool.id}${label}`);
          count(`page-run-${tool.id}${suffix}`, `Open from skill page in ${tool.id}${label}`);
        }
      });
      savePreferredAiTool(tool.id);
      showPreferred();
    });
  }

  document.addEventListener('visibilitychange', () => {
    if (sentTo && document.visibilityState === 'visible') {
      sentTo = null;
      say('Got an answer? Check each [VERIFY] point against the sources before relying on it.', 'sent');
    }
  });

  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
    const label = button.querySelector<HTMLElement>('[data-label]');
    const idle = label?.textContent ?? '';
    let timer = 0;
    button.addEventListener('click', () => {
      void copyText(current).then((ok) => {
        button.dataset.state = ok ? 'copied' : 'error';
        if (label) label.textContent = ok ? 'Copied' : 'Copy failed';
        say(
          ok
            ? 'Prompt copied. Paste it into the AI tool you use.'
            : 'Copy failed. Select the prompt text and copy it by hand.',
          ok ? 'sent' : 'error',
        );
        if (ok && isAgent) {
          count(personal ? 'agent-copy-filled' : 'agent-copy', personal ? 'Agent copy (filled)' : 'Agent copy');
          count(personal ? 'agent-page-copy-filled' : 'agent-page-copy', personal ? 'Copy filled from agent page' : 'Copy from agent page');
        } else if (ok) {
          count(personal ? 'page-copy-filled' : 'page-copy', personal ? 'Copy filled from skill page' : 'Copy from skill page');
        }
        clearTimeout(timer);
        timer = window.setTimeout(() => {
          delete button.dataset.state;
          if (label) label.textContent = idle;
        }, 2200);
      });
    });
  }

  for (const link of document.querySelectorAll('[data-open-app]')) {
    link.addEventListener('click', () =>
      isAgent ? count('agent-page-open', 'Open in app from agent page') : count('page-open', 'Open in app from skill page'),
    );
  }

  // "Run it" links further down the page come back to the composer, ready to type.
  for (const link of document.querySelectorAll('[data-to-run]')) {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      run.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
      situation.focus({ preventScroll: true });
    });
  }

  // On narrow screens a bar keeps the composer one tap away once it is off screen.
  const bar = document.querySelector<HTMLElement>('[data-run-bar]');
  if (bar && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      bar.hidden = entry.isIntersecting || entry.boundingClientRect.top > 0;
    }).observe(run);
  }

  showPreferred();
  render();
}
