import { useRef } from 'react';
import type { Agent, CategoryId, SkillSummary } from '../types/skill';
import { agentSkills } from '../data/agents';
import { getSkill } from '../data/catalog';
import { getCategory } from '../data/categories';
import { AgentPanel } from './AgentPanel';
import { ArrowRightIcon, CategoryIcon } from './Icons';

interface AgentsTabProps {
  agents: Agent[];
  onOpenSkill: (skill: SkillSummary) => void;
  /** The agent shown in full. The app owns it so the finder can pick one. */
  selectedId?: string;
  onSelect: (id: string) => void;
}

/**
 * The Agents tab: a compact card per agent, then the chosen agent in full.
 * One agent at a time keeps the tab readable however many are added; each
 * card says what goes in, how many stages it runs and what comes out.
 */
export function AgentsTab({ agents, onOpenSkill, selectedId, onSelect }: AgentsTabProps) {
  const selected = agents.find((a) => a.id === selectedId) ?? agents[0];
  const panelRef = useRef<HTMLDivElement>(null);

  const choose = (id: string) => {
    onSelect(id);
    // Bring the panel into view when the cards have pushed it off screen.
    requestAnimationFrame(() => {
      const el = panelRef.current;
      if (el && el.getBoundingClientRect().top > window.innerHeight * 0.6) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  if (!selected) return null;

  return (
    <>
      <div className="agent-picker" role="group" aria-label="Choose an agent">
        {agents.map((agent) => {
          const active = agent.id === selected.id;
          return (
            <button
              key={agent.id}
              type="button"
              className={`agent-pick${active ? ' agent-pick--active' : ''}`}
              aria-pressed={active}
              aria-controls="agent-panel"
              onClick={() => choose(agent.id)}
            >
              <span className="agent-pick__areas" aria-hidden>
                {stageAreas(agent).map((id) => (
                  <span className="agent-pick__area" key={id} title={getCategory(id).name}>
                    <CategoryIcon id={id} size={14} />
                  </span>
                ))}
                <span className="agent-pick__stages">{agent.steps.length} stages</span>
              </span>
              <span className="agent-pick__name">{agent.name}</span>
              <span className="agent-pick__desc">{agent.description}</span>
              <span className="agent-pick__out">
                <ArrowRightIcon size={13} />
                {agent.deliverable.name}
              </span>
            </button>
          );
        })}
      </div>

      <div id="agent-panel" ref={panelRef} className="agent-picker__panel">
        <AgentPanel key={selected.id} agent={selected} onOpenSkill={onOpenSkill} />
      </div>
    </>
  );
}

/** The practice areas an agent's stages run in, first appearance first. */
function stageAreas(agent: Agent): CategoryId[] {
  const seen = new Set<CategoryId>();
  for (const skill of agentSkills(agent, getSkill)) seen.add(skill.category);
  return [...seen];
}
