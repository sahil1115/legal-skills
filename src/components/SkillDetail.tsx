import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReviewStatus, SkillDetails, SkillSummary, SourceAuthority } from '../types/skill';
import { getJurisdiction } from '../data/jurisdictions';
import { getCategory } from '../data/categories';
import { getIndustry } from '../data/industries';
import { DEFAULT_DISCLAIMER } from '../data/disclaimer';
import { composePrompt, LEGAL_SAFETY_BLOCK } from '../data/safety';
import { getFullSkill, getSkill, useDetailsState, type DetailsState } from '../data/catalog';
import { downloadSkillJson, downloadSkillMarkdown } from '../lib/export';
import {
  fillPrompt,
  isFilled,
  promptFields,
  promptSegments,
  withSituation,
  type FieldValues,
} from '../lib/fill';
import { dropSituation, editSituation, getSituation, shareSituation } from '../lib/situation';
import { GrowingTextarea, PromptFields } from './PromptFields';
import { copyTextSync, useCopyToClipboard } from '../hooks/useCopyToClipboard';
import { LaunchMenu } from './LaunchMenu';
import type { AiTool } from '../data/aiTools';
import { useDialog } from '../hooks/useDialog';
import { JurisdictionFlag } from './Flag';
import {
  hostOf,
  trackOutboundLink,
  trackPromptCopied,
  trackPromptLaunched,
  trackSkillDownloaded,
  trackSkillShared,
} from '../lib/analytics';
import {
  CheckIcon,
  CloseIcon,
  CopyIcon,
  DownloadIcon,
  InfoIcon,
  ShareIcon,
  ShieldIcon,
} from './Icons';

interface SkillDetailProps {
  skill: SkillSummary;
  onClose: () => void;
  onTagSelect: (tag: string) => void;
  onOpenSkill: (skill: SkillSummary) => void;
}

/** Human labels for the source-authority tiers, ordered strongest first. */
const AUTHORITY_LABEL: Record<SourceAuthority, string> = {
  primary: 'Primary law',
  regulator: 'Regulator instrument',
  guidance: 'Guidance',
  secondary: 'Secondary',
};

const AUTHORITY_ORDER: SourceAuthority[] = ['primary', 'regulator', 'guidance', 'secondary'];

const REVIEW_LABEL: Record<ReviewStatus, string> = {
  unverified: 'Unverified',
  'community-reviewed': 'Community reviewed',
  'practitioner-reviewed': 'Practitioner reviewed',
};

const REVIEW_EXPLAINER: Record<ReviewStatus, string> = {
  unverified:
    'Drafted against the sources listed below, but not signed off by a lawyer qualified in this jurisdiction. Treat every legal proposition it produces as unconfirmed.',
  'community-reviewed':
    'Checked by a contributor with relevant knowledge, but not by a qualified practitioner. Still verify before relying on it.',
  'practitioner-reviewed':
    'Checked by a lawyer qualified in this jurisdiction as at the review date. Law changes — confirm currency before relying on it.',
};

/**
 * Fill-in answers per skill, kept in memory for the life of the tab so closing
 * a skill and coming back does not lose them. Deliberately not localStorage:
 * these are client facts and must not outlive the session or reach disk.
 */
const drafts = new Map<string, FieldValues>();
const NO_VALUES: FieldValues = Object.freeze({});

/**
 * The skill's share page, built by scripts/build-share-pages.mjs. Unlike the
 * `#id` deep link it is a real path, so X, LinkedIn, Slack and messaging apps
 * preview it with this skill's name and description. Opening it lands on the
 * skill. It never carries fill-in answers.
 */
function shareUrl(id: string): string {
  return new URL(`s/${id}/`, document.baseURI).href;
}

/** The paste shortcut to name in the hand-off note, or none on touch screens. */
function pasteHint(): string {
  if (window.matchMedia('(pointer: coarse)').matches) return 'paste it into the message box';
  const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  return `paste with ${mac ? '⌘V' : 'Ctrl+V'}`;
}

/** Phones and tablets get the system share sheet; desktops copy the link. */
function prefersShareSheet(): boolean {
  return typeof navigator.share === 'function' && window.matchMedia('(pointer: coarse)').matches;
}

const NO_DETAILS: SkillDetails = {
  prompt: '',
  sources: [],
  inputs: [],
  outputs: [],
  example: { scenario: '', result: '' },
};

/**
 * Stands in for the prompt and form in the moment before the details file
 * arrives (a skill opened from a link, or clicked within a second or two of
 * the page loading). If it cannot load, say so and offer the fix.
 */
function Pending({ state }: { state: DetailsState }) {
  if (state === 'failed') {
    return (
      <div className="pending pending--failed" role="alert">
        <p>This skill's prompt didn't load. Check your connection, then reload.</p>
        <button
          type="button"
          className="btn btn--secondary"
          onClick={() => window.location.reload()}
        >
          Reload
        </button>
      </div>
    );
  }
  return (
    // Visual only: the footer note announces "Loading the prompt…".
    <div className="pending" aria-hidden="true">
      <span className="pending__line" />
      <span className="pending__line" />
      <span className="pending__line pending__line--short" />
    </div>
  );
}

function formatDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function SkillDetail({ skill, onClose, onTagSelect, onOpenSkill }: SkillDetailProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const { copy, status } = useCopyToClipboard();
  const { copy: copyLink, status: linkStatus } = useCopyToClipboard(2600);

  const jurisdiction = getJurisdiction(skill.jurisdiction);
  const category = getCategory(skill.category);
  const disclaimer = skill.disclaimer ?? DEFAULT_DISCLAIMER;

  // The prompt, form, outputs, example and sources load just after the page.
  const detailsState = useDetailsState();
  const full = getFullSkill(skill.id);
  const ready = full !== undefined;
  const d = full ?? NO_DETAILS;

  // Answers belong to a skill. The sheet stays mounted when moving to a
  // related skill, so the stored id decides which answers are current.
  const [draft, setDraft] = useState(() => ({
    id: skill.id,
    values: drafts.get(skill.id) ?? NO_VALUES,
  }));
  const values = useMemo(
    () => (draft.id === skill.id ? draft.values : (drafts.get(skill.id) ?? NO_VALUES)),
    [draft, skill.id],
  );
  const setValues = useCallback(
    (next: FieldValues) => {
      drafts.set(skill.id, next);
      setDraft({ id: skill.id, values: next });
    },
    [skill.id],
  );

  // What they described in the finder, carried into this skill's prompt.
  // Undefined when the skill was opened any other way, or it was removed.
  const [carried, setCarried] = useState(() => ({
    id: skill.id,
    text: getSituation(skill.id),
  }));
  const situation = carried.id === skill.id ? carried.text : getSituation(skill.id);
  const hasSituation = isFilled(situation);
  const changeSituation = useCallback(
    (text: string) => {
      editSituation(skill.id, text);
      setCarried({ id: skill.id, text });
    },
    [skill.id],
  );
  const removeSituation = useCallback(() => {
    dropSituation(skill.id);
    setCarried({ id: skill.id, text: undefined });
  }, [skill.id]);

  const fields = useMemo(() => promptFields(d.prompt), [d.prompt]);
  const filledCount = fields.filter((f) => isFilled(values[f.key])).length;

  // The prompt shown and copied is the composed one, with any answers written
  // in, so what a user reads on screen is byte-for-byte what lands on their
  // clipboard. Exports stay unfilled: they are templates.
  const fullPrompt = useMemo(
    () =>
      composePrompt({ ...skill, ...d, prompt: withSituation(fillPrompt(d.prompt, values), situation) }),
    [skill, d, values, situation],
  );
  const segments = useMemo(
    () => promptSegments(d.prompt.trimEnd(), values, situation),
    [d.prompt, values, situation],
  );
  /** Anything of theirs is in the prompt: a situation, an answer, or both. */
  const personalised = filledCount > 0 || hasSituation;

  const sortedSources = useMemo(
    () =>
      [...d.sources].sort(
        (a, b) => AUTHORITY_ORDER.indexOf(a.authority) - AUTHORITY_ORDER.indexOf(b.authority),
      ),
    [d.sources],
  );

  const related = useMemo(
    () =>
      (skill.relatedSkills ?? []).map((id) => getSkill(id)).filter((s): s is SkillSummary => !!s),
    [skill.relatedSkills],
  );

  useDialog(sheetRef, closeRef, onClose);

  // Once answers go in, keep the preview showing the INPUTS block, which
  // otherwise sits below the fold of the prompt box. Only the box scrolls;
  // the page and the field being typed in stay where they are.
  const preRef = useRef<HTMLPreElement>(null);
  useEffect(() => {
    const pre = preRef.current;
    if (!pre || !personalised) return;
    const first = pre.querySelector('.prompt__filled, .prompt__slot');
    if (!first) return;
    const offset = first.getBoundingClientRect().top - pre.getBoundingClientRect().top;
    pre.scrollTop += offset - 48;
  }, [values, situation, personalised, ready]);

  // Reset scroll when navigating between skills without unmounting the sheet.
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [skill.id]);

  // The bar names the skill once the real title has scrolled up behind it.
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const root = scrollRef.current;
    const title = titleRef.current;
    if (!root || !title || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setStuck(!entry.isIntersecting), {
      root,
      rootMargin: '-56px 0px 0px 0px',
    });
    observer.observe(title);
    return () => observer.disconnect();
  }, []);

  // Reported only when the clipboard write actually succeeded — a blocked or
  // failed copy is not a copy. Note we send the skill's identity, never the
  // prompt text itself.
  const handleCopy = useCallback(() => {
    if (!ready) return;
    void copy(fullPrompt).then((ok) => {
      if (ok) trackPromptCopied(skill, personalised);
    });
  }, [ready, copy, fullPrompt, skill, personalised]);

  // "Copy & open in…". The copy is synchronous so it completes inside the
  // click, before the tool's tab opens and takes focus; if the browser refuses
  // it, the async clipboard API gets a try and the footer reports the result.
  // The tab opens either way: it is a plain link to the tool's new-chat page.
  const [launchState, setLaunch] = useState<{
    skillId: string;
    tool: AiTool;
    phase: 'sent' | 'back';
  } | null>(null);
  // A hand-off belongs to the skill it was made from.
  const launch = launchState?.skillId === skill.id ? launchState : null;
  const handleLaunch = useCallback(
    (tool: AiTool) => {
      if (!ready) return;
      if (copyTextSync(fullPrompt)) {
        trackPromptLaunched(skill, tool.id, personalised);
        setLaunch({ skillId: skill.id, tool, phase: 'sent' });
      } else {
        void copy(fullPrompt).then((ok) => {
          if (ok) {
            trackPromptLaunched(skill, tool.id, personalised);
            setLaunch({ skillId: skill.id, tool, phase: 'sent' });
          }
        });
      }
    },
    [ready, fullPrompt, skill, personalised, copy],
  );

  // Coming back from the tool, the note turns to what to do with the answer.
  useEffect(() => {
    if (launch?.phase !== 'sent') return;
    const onVisible = () => {
      if (document.visibilityState === 'visible') setLaunch((l) => l && { ...l, phase: 'back' });
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [launch?.phase]);

  useEffect(() => {
    if (launch?.phase !== 'back') return;
    const t = setTimeout(() => setLaunch(null), 20000);
    return () => clearTimeout(t);
  }, [launch?.phase]);

  // A cancelled share sheet is not a share and falls through to nothing; any
  // other share-sheet failure falls back to copying the link.
  const handleShare = useCallback(async () => {
    const url = shareUrl(skill.id);
    if (prefersShareSheet()) {
      try {
        await navigator.share({
          title: `${skill.name} · Legal Skills`,
          text: `${skill.name} (${jurisdiction.name}): a free, ready-to-run legal AI prompt.`,
          url,
        });
        trackSkillShared(skill, 'native');
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
      }
    }
    if (await copyLink(url)) trackSkillShared(skill, 'link');
  }, [skill, jurisdiction.name, copyLink]);

  // Reported only once the browser has actually been handed the file.
  const handleDownloadMarkdown = useCallback(() => {
    if (full && downloadSkillMarkdown(full)) trackSkillDownloaded(full, 'skill-md');
  }, [full]);

  const handleDownloadJson = useCallback(() => {
    if (full && downloadSkillJson(full)) trackSkillDownloaded(full, 'json');
  }, [full]);

  const copyLabel =
    status === 'copied'
      ? 'Prompt copied'
      : status === 'error'
        ? 'Copy failed'
        : personalised
          ? 'Copy your prompt'
          : 'Copy prompt';

  return (
    <div
      className="overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="sheet"
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="skill-detail-title"
      >
        {/* One scroll area for the whole sheet, so the content gets the height
            rather than a pinned header. The bar keeps Share and Close in reach
            and names the skill once its title has scrolled away. */}
        <div className="sheet__scroll" ref={scrollRef}>
          <div className={`sheet__bar${stuck ? ' sheet__bar--stuck' : ''}`}>
            <span className="sheet__bar-title" aria-hidden>
              {skill.name}
            </span>
            <div className="sheet__head-actions">
              <button
                type="button"
                className={`sheet__share${linkStatus === 'copied' ? ' sheet__share--done' : ''}`}
                onClick={() => void handleShare()}
                title="Share a link to this skill. Your details are never included."
              >
                {linkStatus === 'copied' ? <CheckIcon size={14} /> : <ShareIcon size={14} />}
                <span>
                  {linkStatus === 'copied'
                    ? 'Link copied'
                    : linkStatus === 'error'
                      ? 'Copy failed'
                      : 'Share'}
                </span>
              </button>
              <button
                ref={closeRef}
                type="button"
                className="sheet__close"
                onClick={onClose}
                aria-label="Close"
              >
                <CloseIcon />
              </button>
            </div>
          </div>

          <header className="sheet__head">
            <div className="sheet__head-meta">
              <div className="sheet__pills">
                <span className="pill pill--jurisdiction">
                  <JurisdictionFlag id={skill.jurisdiction} />
                  {jurisdiction.name}
                </span>
                <span className="pill">{category.name}</span>
                {skill.industries?.map((id) => (
                  <span className="pill" key={id}>
                    {getIndustry(id).name}
                  </span>
                ))}
              </div>
              <h2 className="sheet__title" id="skill-detail-title" ref={titleRef}>
                {skill.name}
              </h2>
              <p className="sheet__subtitle">{skill.description}</p>
            </div>
          </header>

          {/* Provenance sits directly under the title, before any legal content,
              so a reader sees how much this skill has been checked before they
              read anything they might act on. */}
          <div className={`provenance provenance--${skill.reviewStatus}`}>
            <div className="provenance__row">
              <div className="provenance__item">
                <span className="provenance__label">Review status</span>
                <span className="provenance__value">
                  <ShieldIcon size={13} />
                  {REVIEW_LABEL[skill.reviewStatus]}
                </span>
              </div>
              <div className="provenance__item">
                <span className="provenance__label">Last reviewed</span>
                <span className="provenance__value">
                  <time dateTime={skill.lastReviewed}>{formatDate(skill.lastReviewed)}</time>
                </span>
              </div>
              <div className="provenance__item">
                <span className="provenance__label">Version</span>
                <span className="provenance__value">v{skill.version}</span>
              </div>
              <div className="provenance__item">
                <span className="provenance__label">Sources</span>
                <span className="provenance__value">{ready ? d.sources.length : '…'}</span>
              </div>
            </div>
            <p className="provenance__note">{REVIEW_EXPLAINER[skill.reviewStatus]}</p>
          </div>

          <div className="sheet__body">
            {situation !== undefined && (
              <section className="section section--situation">
                <SituationCard
                  text={situation}
                  fieldCount={fields.length}
                  onChange={changeSituation}
                  onRemove={removeSituation}
                />
              </section>
            )}

            <section className="section">
              <h3 className="section__label">What this skill does</h3>
              <p className="section__text">{skill.whatItDoes}</p>
            </section>

            <section className="section">
              <h3 className="section__label">When to use it</h3>
              <p className="section__text">{skill.whenToUse}</p>
            </section>

            {!ready ? (
              <section className="section">
                <h3 className="section__label">Fill in your details</h3>
                <Pending state={detailsState} />
              </section>
            ) : fields.length > 0 ? (
              <section className="section">
                <h3 className="section__label">Fill in your details</h3>
                <PromptFields
                  fields={fields}
                  values={values}
                  inputs={d.inputs}
                  onChange={(key, value) => setValues({ ...values, [key]: value })}
                  onClear={() => setValues({})}
                />
              </section>
            ) : (
              <section className="section">
                <h3 className="section__label">Inputs</h3>
                <div className="deflist">
                  {d.inputs.map((input) => (
                    <div className="deflist__item" key={input.name}>
                      <div className="deflist__term">
                        {input.name}
                        {!input.required && <span className="deflist__optional">optional</span>}
                      </div>
                      <div className="deflist__desc">{input.description}</div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Straight after the form, so answers are seen landing in the
                prompt. On wide screens it becomes the sticky right column. */}
            <section className="section section--prompt">
              <h3 className="section__label">Prompt</h3>
              <div className="prompt">
                <div className="prompt__head">
                  <span className="prompt__head-label">
                    {personalised ? (
                      <>
                        <span className="prompt__key prompt__key--filled">
                          {filledCount > 0 ? 'Your details' : 'Your situation'}
                        </span>
                        <span className="prompt__key prompt__key--empty">Still to fill</span>
                      </>
                    ) : (
                      'Includes the shared legal-safety rules. Works with any LLM.'
                    )}
                  </span>
                  <button
                    type="button"
                    className={`btn btn--copy ${status === 'copied' ? 'btn--copied' : 'btn--secondary'}`}
                    onClick={handleCopy}
                    disabled={!ready}
                  >
                    {status === 'copied' ? <CheckIcon /> : <CopyIcon />}
                    {status === 'copied'
                      ? 'Copied'
                      : status === 'error'
                        ? 'Copy failed'
                        : personalised
                          ? 'Copy your prompt'
                          : 'Copy prompt'}
                  </button>
                </div>
                {!ready ? (
                  <div className="prompt__code prompt__code--pending">
                    <Pending state={detailsState} />
                  </div>
                ) : (
                  <pre className="prompt__code" ref={preRef}>
                    {segments.map((seg, i) =>
                      seg.kind === 'filled' ? (
                        <mark className="prompt__filled" key={i}>
                          {seg.text}
                        </mark>
                      ) : seg.kind === 'empty' ? (
                        <span className="prompt__slot" key={i}>
                          {seg.text}
                        </span>
                      ) : (
                        seg.text
                      ),
                    )}
                    {`\n\n${LEGAL_SAFETY_BLOCK}\n`}
                  </pre>
                )}
              </div>
            </section>

            {ready && (
              <>
                <section className="section">
                  <h3 className="section__label">Expected output</h3>
                  <div className="deflist">
                    {d.outputs.map((output) => (
                      <div className="deflist__item" key={output.name}>
                        <div className="deflist__term">{output.name}</div>
                        <div className="deflist__desc">{output.description}</div>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="section">
                  <h3 className="section__label">Example</h3>
                  <div className="example">
                    <div className="example__row">
                      <div className="example__label">Scenario</div>
                      <p className="example__text">{d.example.scenario}</p>
                    </div>
                    <div className="example__row">
                      <div className="example__label">What you get back</div>
                      <p className="example__text">{d.example.result}</p>
                    </div>
                  </div>
                </section>

                <section className="section">
                  <h3 className="section__label">Sources</h3>
                  <ul className="sources">
                    {sortedSources.map((source) => (
                      <li className="sources__item" key={source.citation}>
                        <div className="sources__head">
                          <span className={`authority authority--${source.authority}`}>
                            {AUTHORITY_LABEL[source.authority]}
                          </span>
                          <span className="sources__citation">{source.citation}</span>
                        </div>
                        {source.publisher && (
                          <div className="sources__publisher">{source.publisher}</div>
                        )}
                        {source.note && <p className="sources__note">{source.note}</p>}
                        {source.url && (
                          <a
                            className="sources__link"
                            href={source.url}
                            target="_blank"
                            rel="noreferrer noopener"
                            onClick={() => trackOutboundLink('legal-source', hostOf(source.url!))}
                          >
                            {source.url.replace(/^https?:\/\//, '')}
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                  <p className="sources__caveat">
                    Landing pages, not pinpoint citations. This catalogue deliberately does not
                    publish section numbers or deep links it has not verified — locate the provision
                    yourself and confirm it is current.
                  </p>
                </section>
              </>
            )}

            <section className="section">
              <h3 className="section__label">Classification</h3>
              <div className="meta-grid">
                <div>
                  <div className="meta-grid__item-label">Jurisdiction</div>
                  <div className="meta-grid__item-value">{jurisdiction.name}</div>
                  <div className="meta-grid__item-note">{jurisdiction.blurb}</div>
                </div>
                <div>
                  <div className="meta-grid__item-label">Legal area</div>
                  <div className="meta-grid__item-value">{category.name}</div>
                  <div className="meta-grid__item-note">{category.blurb}</div>
                </div>
              </div>
            </section>

            {related.length > 0 && (
              <section className="section">
                <h3 className="section__label">Works well with</h3>
                <div className="related">
                  {related.map((r) => {
                    const rj = getJurisdiction(r.jurisdiction);
                    return (
                      <button
                        type="button"
                        className="related__item"
                        key={r.id}
                        onClick={() => {
                          // Same matter, next step: the situation comes along.
                          shareSituation(situation, r.id);
                          onOpenSkill(r);
                        }}
                      >
                        <span className="related__name">{r.name}</span>
                        <span className="related__desc">{r.description}</span>
                        <span className="pill pill--jurisdiction">
                          <JurisdictionFlag id={r.jurisdiction} />
                          {rj.short}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            <section className="section">
              <h3 className="section__label">Tags</h3>
              <div className="tag-row">
                {skill.tags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    className="tag"
                    onClick={() => {
                      onTagSelect(tag);
                      onClose();
                    }}
                    title={`Filter by ${tag}`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </section>

            {/* Phones only: the footer keeps just the Copy action there. */}
            <section className="section section--downloads">
              <h3 className="section__label">Download</h3>
              <p className="section__text">
                For agent frameworks and other tools: an Agent Skills package or machine-readable
                JSON. These are the blank template, without your details.
              </p>
              <div className="downloads">
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={handleDownloadMarkdown}
                  disabled={!ready}
                >
                  <DownloadIcon />
                  SKILL.md
                </button>
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={handleDownloadJson}
                  disabled={!ready}
                >
                  <DownloadIcon />
                  JSON
                </button>
              </div>
            </section>

            <section className="section">
              <div className="disclaimer">
                <InfoIcon className="disclaimer__icon" />
                <p className="disclaimer__text">
                  <strong>Not legal advice.</strong> {disclaimer}
                </p>
              </div>
            </section>
          </div>
        </div>

        <footer className="sheet__foot">
          <LaunchMenu ready={ready} onLaunch={handleLaunch} />
          <button
            type="button"
            className={`btn ${status === 'copied' ? 'btn--copied' : 'btn--secondary'} sheet__copy`}
            title={copyLabel}
            onClick={handleCopy}
            disabled={!ready}
          >
            {status === 'copied' ? <CheckIcon /> : <CopyIcon />}
            <span className="sheet__copy-label">{copyLabel}</span>
          </button>
          <span
            className={`sheet__foot-note${launch ? ' sheet__foot-note--launch' : ''}`}
            role="status"
            aria-live="polite"
          >
            {status === 'error'
              ? 'Copy failed. Select the prompt text and copy it by hand.'
              : launch?.phase === 'sent'
                ? `Copied. In ${launch.tool.name}, ${pasteHint()} and send.`
                : launch?.phase === 'back'
                  ? 'Got an answer? Check each [VERIFY] point against the sources before relying on it.'
                  : status === 'copied'
                    ? 'Now paste it into the AI tool you use.'
                    : linkStatus === 'copied'
                      ? 'Link copied. It opens this skill, without your details.'
                      : !ready
                        ? detailsState === 'failed'
                          ? "The prompt didn't load."
                          : 'Loading the prompt…'
                        : hasSituation
                          ? filledCount === 0
                            ? 'Your situation is in the prompt. Ready to run.'
                            : `Your situation and ${filledCount} of ${fields.length} details are in the prompt.`
                          : fields.length > 0 && filledCount < fields.length
                            ? `${filledCount} of ${fields.length} details filled`
                            : ''}
          </span>
          <button
            type="button"
            className="btn btn--secondary sheet__download"
            onClick={handleDownloadMarkdown}
            disabled={!ready}
            title="Agent Skills-compatible Markdown package"
          >
            <DownloadIcon />
            SKILL.md
          </button>
          <button
            type="button"
            className="btn btn--secondary sheet__download"
            onClick={handleDownloadJson}
            disabled={!ready}
            title="Machine-readable JSON export"
          >
            <DownloadIcon />
            JSON
          </button>
        </footer>
      </div>
    </div>
  );
}

interface SituationCardProps {
  text: string;
  /** How many fill-in details the skill has, to say what else would help. */
  fieldCount: number;
  onChange: (text: string) => void;
  onRemove: () => void;
}

/**
 * What the visitor described in the finder, already written into the prompt.
 * Sits first in the sheet, so the first thing they see is their own matter
 * and that the prompt is ready to run, not an empty form.
 */
function SituationCard({ text, fieldCount, onChange, onRemove }: SituationCardProps) {
  const inPrompt = isFilled(text);
  return (
    <div className={`situation${inPrompt ? '' : ' situation--empty'}`}>
      <div className="situation__head">
        <label className="situation__label" htmlFor="situation-text">
          Your situation
        </label>
        {inPrompt && (
          <span className="situation__badge">
            <CheckIcon size={12} />
            In the prompt
          </span>
        )}
        <button type="button" className="link-btn situation__remove" onClick={onRemove}>
          Remove
        </button>
      </div>
      <GrowingTextarea
        id="situation-text"
        className="situation__input"
        value={text}
        placeholder="Describe what happened, who is involved and what you need"
        describedBy="situation-note"
        onChange={onChange}
      />
      <p className="situation__note" id="situation-note">
        Taken from what you typed in the finder and written into the prompt above its inputs. Add
        any facts you have.{' '}
        {fieldCount > 0
          ? `The ${fieldCount} details below sharpen the answer; the model asks about anything missing.`
          : 'The model asks about anything missing.'}{' '}
        It stays in this tab, and shared links leave it out.
      </p>
    </div>
  );
}
