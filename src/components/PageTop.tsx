import type { SkillSummary } from '../types/skill';
import { skills } from '../data/catalog';
import { jurisdictions } from '../data/jurisdictions';
import { categories } from '../data/categories';
import { REPO_URL } from '../config';
import { trackOutboundLink } from '../lib/analytics';
import { ZIGPON_LINK } from '../zigpon';
import { HeroFinder } from './HeroFinder';
import { ArrowDownIcon, GithubIcon, MoonIcon, ScaleIcon, SunIcon } from './Icons';

/*
 * The top of the page, kept in its own module so the build can render it to
 * static HTML (src/prerender.tsx) and the app renders exactly the same markup.
 * Nothing here may read browser state during render.
 */

const activeCategories = categories.filter((c) => skills.some((s) => s.category === c.id));

interface TopbarProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export function Topbar({ theme, onToggleTheme }: TopbarProps) {
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <header className="topbar">
      <div className="shell topbar__inner">
        <div className="brand">
          <span className="brand__mark">
            <ScaleIcon size={17} />
          </span>
          {ZIGPON_LINK ? (
            <span className="brand__names">
              Legal Skills
              <a className="brand__by" href={ZIGPON_LINK}>
                by Zigpon
              </a>
            </span>
          ) : (
            'Legal Skills'
          )}
        </div>
        <div className="topbar__actions">
          {/* The static skill index. Pre-rendered with the page top, so even a
              crawler that runs no script finds every skill page from here. */}
          <a className="ghost-btn" href="s/" style={{ textDecoration: 'none' }}>
            <span>All skills</span>
          </a>
          {/* Both icons are rendered and CSS shows the right one, so the
              pre-rendered page is correct before the app has loaded. */}
          <button
            type="button"
            className="ghost-btn ghost-btn--icon"
            onClick={onToggleTheme}
            aria-label={`Switch to ${next} theme`}
            title={`Switch to ${next} theme`}
          >
            <SunIcon className="theme-icon theme-icon--sun" />
            <MoonIcon className="theme-icon theme-icon--moon" />
          </button>
          <a
            className="ghost-btn"
            href={REPO_URL}
            target="_blank"
            rel="noreferrer noopener"
            style={{ textDecoration: 'none' }}
            onClick={() => trackOutboundLink('github-repo')}
          >
            <GithubIcon />
            <span className="ghost-btn__label">GitHub</span>
          </a>
        </div>
      </div>
    </header>
  );
}

/** Text typed into the pre-rendered finder before the app took over. */
export interface FinderPrefill {
  query: string;
  focus: boolean;
}

interface HeroProps {
  onOpen: (skill: SkillSummary) => void;
  onBrowse: (query: string) => void;
  onBrowseAll: () => void;
  /** Opens an agent the finder recommended, on the Agents tab. */
  onOpenAgent: (agentId: string) => void;
  prefill?: FinderPrefill;
}

export function Hero({ onOpen, onBrowse, onBrowseAll, onOpenAgent, prefill }: HeroProps) {
  return (
    <section className="hero">
      <div className="shell hero__inner">
        <span className="hero__eyebrow">
          <span className="hero__eyebrow-dot" aria-hidden />
          Free and open source · No sign-up · Nothing you type leaves your browser
        </span>
        <h1 className="hero__title">
          Reusable legal skills for
          <br />
          the AI tools you already use.
        </h1>
        <p className="hero__lede">
          Describe what you are working on and get a structured, jurisdiction-specific prompt for
          contracts, privacy, employment, disputes, regulatory, tax, estate planning, health and car insurance claims,
          ready to run in any model.
        </p>

        <HeroFinder
          onOpen={onOpen}
          onBrowse={onBrowse}
          onOpenAgent={onOpenAgent}
          initialQuery={prefill?.query}
          autoFocus={prefill?.focus}
        />

        <div className="hero__links">
          <button
            type="button"
            className="hero__link"
            onClick={() =>
              document
                .getElementById('sample-answers')
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
          >
            See a sample answer
            <ArrowDownIcon size={14} />
          </button>
          <span className="hero__links-sep" aria-hidden>
            ·
          </span>
          <button type="button" className="hero__link" onClick={onBrowseAll}>
            Browse all {skills.length} skills
            <ArrowDownIcon size={14} />
          </button>
        </div>
        <div className="hero__stats">
          <div className="hero__stat">
            <span className="hero__stat-value">{skills.length}</span>
            <span className="hero__stat-label">skills</span>
          </div>
          <div className="hero__stat">
            <span className="hero__stat-value">{jurisdictions.length}</span>
            <span className="hero__stat-label">jurisdictions</span>
          </div>
          {/* The practice area hubs (static pages, so crawlers follow this too). */}
          <a className="hero__stat hero__stat--link" href="areas/">
            <span className="hero__stat-value">{activeCategories.length}</span>
            <span className="hero__stat-label">practice areas</span>
          </a>
          <div className="hero__stat">
            <span className="hero__stat-value">0</span>
            <span className="hero__stat-label">accounts required</span>
          </div>
        </div>
      </div>
    </section>
  );
}
