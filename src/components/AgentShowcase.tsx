import { useId, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { agents } from '../data/agents';
import { getCategory } from '../data/categories';
import { getSkill } from '../data/catalog';
import { trackShowcaseAgentOpened } from '../lib/analytics';
import { AgentIcon, ArrowRightIcon, CategoryIcon, CheckIcon, CheckpointIcon } from './Icons';

interface AgentShowcaseProps {
  onOpenAgent: (agentId: string) => void;
}

/** "Contract Review Agent" reads as "Contract Review" in a list headed Agents. */
const shortName = (name: string) => name.replace(/ Agent$/, '');

/** The first sentence of "when to use": the situation, without the alternatives that follow it. */
const firstSentence = (text: string) => text.split(/(?<=\.)\s+(?=[A-Z])/)[0];

/**
 * "Hand over the whole matter": the agents, shown on the page itself rather
 * than behind the Agents tab.
 *
 * An explorer rather than a wall of cards: every agent is one row in a list,
 * named with its practice area, and the one selected is laid out in full
 * beside it — its stages left to right with the pause for review between
 * them, what you provide, a worked example and the document it ends with.
 * Thirteen cards took four screens to scroll past on the way to the catalogue;
 * this takes one, and the agent that fits is found by reading a list, not by
 * opening cards. On phones the list becomes a swipeable row of names above the
 * same panel.
 */
export function AgentShowcase({ onOpenAgent }: AgentShowcaseProps) {
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const [selected, setSelected] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  if (agents.length === 0) return null;

  const agent = agents[selected] ?? agents[0];
  const area = getCategory(agent.category);
  const required = agent.inputs.filter((i) => i.required);
  const optional = agent.inputs.length - required.length;
  const tabId = (i: number) => `${baseId}-tab-${i}`;
  const panelId = `${baseId}-panel`;

  const open = () => {
    trackShowcaseAgentOpened(agent.id);
    onOpenAgent(agent.id);
  };

  // A tab list: arrows move along it and select as they go, Home and End jump.
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const last = agents.length - 1;
    const next =
      event.key === 'ArrowDown' || event.key === 'ArrowRight'
        ? selected === last ? 0 : selected + 1
        : event.key === 'ArrowUp' || event.key === 'ArrowLeft'
          ? selected === 0 ? last : selected - 1
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : null;
    if (next === null) return;
    event.preventDefault();
    setSelected(next);
    const tab = tabs.current[next];
    tab?.focus();
    tab?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };

  return (
    <section className="flows" aria-labelledby={titleId}>
      <div className="shell">
        <div className="flows__head">
          <p className="flows__eyebrow">
            <AgentIcon size={14} />
            {agents.length} agents
          </p>
          <h2 className="flows__title" id={titleId}>
            Hand over the whole matter, not one prompt
          </h2>
          <p className="flows__lead">
            An agent runs several skills in order as one prompt. It stops after each one for you to check and correct, then
            finishes with a single document to act on. Paste it into the AI tool you already use.
          </p>
        </div>

        <div className="studio">
          <div className="studio__list" role="tablist" aria-orientation="vertical" aria-label="Agents" onKeyDown={onKeyDown}>
            {agents.map((a, i) => {
              const isOn = i === selected;
              return (
                <button
                  key={a.id}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={tabId(i)}
                  aria-selected={isOn}
                  aria-controls={panelId}
                  tabIndex={isOn ? 0 : -1}
                  className={`studio__item${isOn ? ' is-on' : ''}`}
                  onClick={() => setSelected(i)}
                >
                  <span className="studio__item-icon" aria-hidden>
                    <CategoryIcon id={a.category} size={16} />
                  </span>
                  <span className="studio__item-text">
                    <span className="studio__item-name">{shortName(a.name)}</span>
                    <span className="studio__item-meta">
                      {getCategory(a.category).name} · {a.steps.length} skills
                    </span>
                  </span>
                  <ArrowRightIcon size={14} className="studio__item-caret" />
                </button>
              );
            })}
          </div>

          <div className="studio__panel" role="tabpanel" id={panelId} aria-labelledby={tabId(selected)}>
            <div className="studio__body" key={agent.id}>
              <div className="studio__top">
                <span className="studio__area">
                  <CategoryIcon id={agent.category} size={14} />
                  {area.name}
                </span>
                <span className="studio__count">
                  {agent.steps.length} skills · {agent.steps.length} reviews · 1 document
                </span>
              </div>

              <h3 className="studio__name">{agent.name}</h3>
              <p className="studio__desc">{agent.description}</p>

              <ol className="studio__pipe" style={{ '--stages': agent.steps.length + 1 } as CSSProperties}>
                {agent.steps.map((step, i) => (
                  <li className="studio__stage" key={step.skillId}>
                    <span className="studio__node" aria-hidden>
                      {i + 1}
                    </span>
                    <span className="studio__pause" title="Pauses here for your review">
                      <CheckpointIcon size={12} />
                      <span className="sr-only">then pauses for your review</span>
                    </span>
                    <span className="studio__stage-name">{getSkill(step.skillId)?.name ?? step.skillId}</span>
                    <span className="studio__stage-purpose">{step.purpose}</span>
                    {step.gate && (
                      <span className="studio__gate" title={step.gate}>
                        Depends on the facts
                      </span>
                    )}
                  </li>
                ))}
                <li className="studio__stage studio__stage--end">
                  <span className="studio__node" aria-hidden>
                    <CheckIcon size={13} />
                  </span>
                  <span className="studio__stage-name">{agent.deliverable.name}</span>
                  <span className="studio__stage-purpose">{agent.deliverable.description}.</span>
                </li>
              </ol>

              <div className="studio__facts">
                <div className="studio__fact studio__fact--wide">
                  <h4 className="studio__label">Use it when</h4>
                  <p className="studio__when">{firstSentence(agent.whenToUse)}</p>
                </div>
                <div className="studio__fact">
                  <h4 className="studio__label">You provide</h4>
                  <ul className="studio__inputs">
                    {required.map((input) => (
                      <li key={input.name}>{input.name}</li>
                    ))}
                    {optional > 0 && <li className="studio__inputs-more">+ {optional} optional</li>}
                  </ul>
                </div>
                <div className="studio__fact">
                  <h4 className="studio__label">For example</h4>
                  <p className="studio__example">{agent.example.scenario}</p>
                </div>
              </div>

              <div className="studio__actions">
                <button type="button" className="studio__open" onClick={open}>
                  Open the {shortName(agent.name)} agent
                  <ArrowRightIcon size={16} />
                </button>
                <a className="studio__page" href={`agents/${agent.id.replace(/^agent-/, '')}/`}>
                  Read the whole workflow
                </a>
              </div>
            </div>
          </div>
        </div>

        <p className="flows__note">
          <CheckpointIcon size={13} />
          This mark is a pause for your review. Pauses are on by default; turn them off on the agent to get everything
          in one reply.
        </p>
      </div>
    </section>
  );
}
