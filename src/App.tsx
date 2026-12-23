import { useCallback, useEffect, useRef, useState } from 'react';
import type { TabId } from './types/skill';
import { skills } from './data/catalog';
import { isWorkflowTag } from './data/tags';
import { useSkillFilters } from './hooks/useSkillFilters';
import { useSkillRoute } from './hooks/useSkillRoute';
import { Catalogue } from './components/Catalogue';
import { SkillDetail } from './components/SkillDetail';
import { WorkedExamples } from './components/WorkedExamples';
import { AgentShowcase } from './components/AgentShowcase';
import { Hero, Topbar, type FinderPrefill } from './components/PageTop';
import { RoadmapPanel } from './components/RoadmapPanel';
import { AgentsTab } from './components/AgentsTab';
import { agents, agentsById } from './data/agents';
import { AGENT_ITEMS, CONNECTOR_ITEMS } from './data/roadmap';
import { AgentIcon, ConnectorIcon, SkillIcon } from './components/Icons';
import { REPO_URL } from './config';
import { ZIGPON_LINK } from './zigpon';
import {
  analyticsEnabled,
  initAnalytics,
  trackOutboundLink,
  trackPageView,
  trackSkillViewed,
} from './lib/analytics';

const TABS: { id: TabId; label: string; count: number | null }[] = [
  { id: 'skills', label: 'Skills', count: skills.length },
  { id: 'agents', label: 'Agents', count: agents.length },
  { id: 'connectors', label: 'Connectors', count: null },
];

/** The section's heading says what the open tab is for. */
const TAB_HEADS: Record<TabId, { title: string; lede: string }> = {
  skills: {
    title: 'Skills for every legal need',
    lede: 'Choose where your matter is, then open a skill or a whole practice area. Or search names, tags and the prompts themselves.',
  },
  agents: {
    title: 'Run a whole matter',
    lede: 'Give the agent your facts once, then copy one prompt into the AI tool you already use. It works through every stage and ends with a document to act on.',
  },
  connectors: {
    title: 'Connect your documents',
    lede: 'Not built yet: a way for skills to read from where your documents already live.',
  },
};

interface AppProps {
  /** Anything typed into the pre-rendered finder before the app loaded. */
  prefill?: FinderPrefill;
}

/**
 * An agent named in the address, as its own page links here: `?agent=irs-dispute`
 * (the id without its prefix) or the full id. Read once, on load.
 */
function agentFromUrl(): string | undefined {
  try {
    const name = new URLSearchParams(window.location.search).get('agent');
    if (!name) return undefined;
    return (agentsById.get(name) ?? agentsById.get(`agent-${name}`))?.id;
  } catch {
    return undefined;
  }
}

export default function App({ prefill }: AppProps) {
  const [linkedAgent] = useState(agentFromUrl);
  const [tab, setTab] = useState<TabId>(linkedAgent ? 'agents' : 'skills');
  const [agentId, setAgentId] = useState<string | undefined>(linkedAgent ?? agents[0]?.id);
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);
  const catalogueRef = useRef<HTMLElement>(null);

  // The URL owns which skill is open, so Back/Forward stay in sync.
  const { openSkill, open: handleOpen, close: handleClose } = useSkillRoute();

  const filterApi = useSkillFilters();
  const { filters, toggle, setQuery } = filterApi;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('legal-skills:theme', theme);
    } catch {
      // Private browsing or blocked storage — the theme just won't persist.
    }
  }, [theme]);

  // Analytics: no-ops entirely unless VITE_GOATCOUNTER_CODE is configured.
  // `initAnalytics` is idempotent, so StrictMode's double-invoked effect in
  // development cannot load the script or register pageviews twice.
  useEffect(() => {
    initAnalytics();
  }, []);

  // One pageview per navigation. The skill route is the only thing that changes
  // the URL, so opening a skill, moving between skills and returning to the
  // catalogue each register — rather than the whole app counting as one page.
  //
  // Each skill has its own hash URL, so its pageview *is* the "skill viewed"
  // record and shows up as a distinct path in the dashboard. The ref guard
  // means this fires once per actual navigation, never once per render.
  const lastPageKey = useRef<string | null>(null);
  useEffect(() => {
    const key = openSkill?.id ?? '';
    if (lastPageKey.current === key) return;
    lastPageKey.current = key;
    if (openSkill) trackSkillViewed(openSkill);
    else trackPageView();
  }, [openSkill]);

  // Not a hash link: the hash is the skill route, and "#catalogue" would be
  // read as a skill id.
  const scrollToCatalogue = useCallback(() => {
    catalogueRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  // From the catalogue back to the finder, ready to type. Focus comes first,
  // inside the click, or phones would not raise the keyboard.
  const describeSituation = useCallback(() => {
    document.querySelector<HTMLInputElement>('.finder__input')?.focus({ preventScroll: true });
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  }, []);

  // An agent the finder recommended: shown in full on the Agents tab, with the
  // page brought to it once the tab has rendered.
  const openAgent = useCallback((id: string) => {
    setAgentId(id);
    setTab('agents');
    requestAnimationFrame(() =>
      document.getElementById('agent-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
    );
  }, []);

  // Arriving from an agent's page: bring the agent into view, and take the
  // parameter out of the address so a reload or a shared link is the plain page.
  useEffect(() => {
    if (!linkedAgent) return;
    const params = new URLSearchParams(window.location.search);
    params.delete('agent');
    const query = params.toString();
    history.replaceState(history.state, '', `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`);
    const timer = window.setTimeout(
      () => document.getElementById('agent-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
      120,
    );
    return () => window.clearTimeout(timer);
  }, [linkedAgent]);

  // The finder's "see all matches" carries its text into the catalogue search,
  // which shows exact matches or, failing those, the closest ones.
  const browseFromFinder = useCallback(
    (query: string) => {
      setQuery(query);
      setTab('skills');
      scrollToCatalogue();
    },
    [setQuery, scrollToCatalogue],
  );

  // A tag picked inside the sheet filters the catalogue. The scroll waits for
  // the sheet to close, because closing restores focus to wherever the sheet
  // was opened from — possibly the hero — and that would scroll back up.
  const scrollOnClose = useRef(false);
  useEffect(() => {
    if (!openSkill && scrollOnClose.current) {
      scrollOnClose.current = false;
      scrollToCatalogue();
    }
  }, [openSkill, scrollToCatalogue]);

  const handleTagSelect = useCallback(
    (tag: string) => {
      // Workflow tags have their own "Task type" facet.
      const facet = isWorkflowTag(tag) ? 'tasks' : 'tags';
      if (!(filters[facet] as string[]).includes(tag)) toggle(facet, tag);
      setTab('skills');
      scrollOnClose.current = true;
    },
    [filters, toggle],
  );

  return (
    <div className="app">
      <Topbar
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
      />

      <main>
        <Hero
          onOpen={handleOpen}
          onBrowse={browseFromFinder}
          onBrowseAll={scrollToCatalogue}
          onOpenAgent={openAgent}
          prefill={prefill}
        />

        <WorkedExamples onOpen={handleOpen} />
        <AgentShowcase onOpenAgent={openAgent} />

        <section
          className="catalogue"
          ref={catalogueRef}
          aria-labelledby="catalogue-title"
        >
          <div className="shell">
            <div className="catalogue__head">
              <div>
                <h2 className="catalogue__title" id="catalogue-title">
                  {TAB_HEADS[tab].title}
                </h2>
                <p className="catalogue__lede">{TAB_HEADS[tab].lede}</p>
              </div>

              <div className="segmented" role="tablist" aria-label="Library sections">
                {TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    className="segmented__item"
                    aria-selected={tab === t.id}
                    onClick={() => setTab(t.id)}
                  >
                    {t.id === 'agents' && <AgentIcon size={15} />}
                    {t.id === 'skills' && <SkillIcon size={15} />}
                    {t.id === 'connectors' && <ConnectorIcon size={15} />}
                    {t.label}
                    {t.count !== null ? (
                      <span className="segmented__count">{t.count}</span>
                    ) : (
                      <span className="segmented__soon">Soon</span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {tab === 'skills' && <Catalogue api={filterApi} onOpen={handleOpen} onDescribe={describeSituation} />}

            {tab === 'agents' && (
              <div className="agents">
                <AgentsTab
                  agents={agents}
                  onOpenSkill={handleOpen}
                  selectedId={agentId}
                  onSelect={setAgentId}
                />
                <div className="panel">
                  <RoadmapPanel
                    icon={<AgentIcon size={18} />}
                    title="More agents"
                    body="Each planned agent chains existing skills the same way — one document in, a reviewed work product out, with a review pause between stages."
                    items={AGENT_ITEMS}
                    note={
                      <>
                        These are planned, not built. An agent is a few lines in{' '}
                        <code>src/data/agents.ts</code> once its skills exist, so new ones need no
                        interface changes.
                      </>
                    }
                  />
                </div>
              </div>
            )}

            {tab === 'connectors' && (
              <div className="panel">
                <RoadmapPanel
                  icon={<ConnectorIcon size={18} />}
                  title="Connectors"
                  body="Connectors will let a skill read from where your documents already live instead of relying on copy and paste. Any connector added here will be opt-in and configured locally — the project's default remains that nothing leaves your browser."
                  items={CONNECTOR_ITEMS}
                />
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="shell footer__inner">
          <p className="footer__note">
            <strong>Legal Skills is not a law firm and does not give legal advice.</strong> Every
            skill here produces AI-assisted research and drafting support that must be reviewed by a
            qualified lawyer in the relevant jurisdiction before you rely on it. The app is entirely
            client-side: no accounts, {!ZIGPON_LINK && 'no cookies, '}no API keys, and nothing you type
            is sent anywhere.
            {ZIGPON_LINK &&
              ' Cloudflare, which delivers this site, sets a security cookie and counts visits.'}
            {analyticsEnabled() &&
              ' Visits and clicks are counted anonymously, to see which skills get used.'}
          </p>
          <nav className="footer__links">
            {/* The static index, which links every skill page; also in the top bar. */}
            <a href="s/">All skills</a>
            <a href="areas/">Practice areas</a>
            <a href="agents/">Agents</a>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer noopener"
              onClick={() => trackOutboundLink('github-repo')}
            >
              GitHub
            </a>
            <a
              href={`${REPO_URL}/blob/main/CONTRIBUTING.md`}
              target="_blank"
              rel="noreferrer noopener"
              onClick={() => trackOutboundLink('github-contributing')}
            >
              Contribute a skill
            </a>
            <a
              href={`${REPO_URL}/issues`}
              target="_blank"
              rel="noreferrer noopener"
              onClick={() => trackOutboundLink('github-issues')}
            >
              Report an issue
            </a>
            <a
              href={`${REPO_URL}/blob/main/LICENSE`}
              target="_blank"
              rel="noreferrer noopener"
              onClick={() => trackOutboundLink('github-license')}
            >
              MIT License
            </a>
            <a
              href={`${REPO_URL}/blob/main/DISCLAIMER.md`}
              target="_blank"
              rel="noreferrer noopener"
              onClick={() => trackOutboundLink('github-disclaimer')}
            >
              Disclaimer
            </a>
          </nav>
        </div>
      </footer>

      {openSkill && (
        <SkillDetail
          skill={openSkill}
          onClose={handleClose}
          onTagSelect={handleTagSelect}
          onOpenSkill={handleOpen}
        />
      )}
    </div>
  );
}

function getInitialTheme(): 'light' | 'dark' {
  try {
    const stored = localStorage.getItem('legal-skills:theme');
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // Storage unavailable; fall through to the system preference.
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}
