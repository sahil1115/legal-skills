import { renderToString } from 'react-dom/server';
import { Hero, Topbar } from './components/PageTop';
import { WorkedExamples } from './components/WorkedExamples';
import { AgentShowcase } from './components/AgentShowcase';

const noop = () => {};

/**
 * The top of the page as static HTML, written into dist/index.html at build
 * time by scripts/prerender.mjs. The browser paints it as soon as the HTML
 * and CSS arrive, instead of waiting for the full app bundle to download,
 * compile and run. src/main.tsx then replaces it with the live app, which
 * renders the same components, so nothing above the catalogue moves.
 *
 * Wrappers must match App's: div.app > header + main > hero, examples, agents.
 */
export function renderShell(): string {
  return renderToString(
    <div className="app">
      <Topbar theme="light" onToggleTheme={noop} />
      <main>
        <Hero onOpen={noop} onBrowse={noop} onBrowseAll={noop} onOpenAgent={noop} />
        <WorkedExamples onOpen={noop} />
        <AgentShowcase onOpenAgent={noop} />
      </main>
    </div>,
  );
}
