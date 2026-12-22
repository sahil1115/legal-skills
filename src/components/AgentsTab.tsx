import { useLayoutEffect, useRef } from 'react';
import type { Agent, SkillSummary } from '../types/skill';
import { AgentPanel } from './AgentPanel';
import { CategoryIcon } from './Icons';

interface AgentsTabProps {
  agents: Agent[];
  onOpenSkill: (skill: SkillSummary) => void;
  /** The agent shown in full. The app owns it so the finder can pick one. */
  selectedId?: string;
  onSelect: (id: string) => void;
}

/**
 * The Agents tab: one slim row of agents by name, then the chosen one ready to
 * run. Choosing between agents is the explorer's job, further up the page, so
 * here the names only switch: they no longer stand five rows deep between a
 * visitor who has chosen and the form.
 */
export function AgentsTab({ agents, onOpenSkill, selectedId, onSelect }: AgentsTabProps) {
  const selected = agents.find((a) => a.id === selectedId) ?? agents[0];
  const rowRef = useRef<HTMLDivElement>(null);
  const activeId = selected?.id;

  // On phones the row scrolls sideways: keep the chosen name in sight, moving
  // only the row, so the page's own scroll to the panel is left alone.
  useLayoutEffect(() => {
    const row = rowRef.current;
    const chip = row?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (row && chip) row.scrollLeft = chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2;
  }, [activeId]);

  if (!selected) return null;

  return (
    <>
      <div className="agent-switch" role="group" aria-label="Choose an agent" ref={rowRef}>
        {agents.map((agent) => (
          <button
            key={agent.id}
            type="button"
            className="agent-switch__item"
            aria-pressed={agent.id === selected.id}
            aria-controls="agent-panel"
            title={agent.description}
            onClick={() => onSelect(agent.id)}
          >
            <CategoryIcon id={agent.category} size={14} />
            {agent.name.replace(/ Agent$/, '')}
          </button>
        ))}
      </div>

      <div id="agent-panel" className="agent-panel">
        <AgentPanel key={selected.id} agent={selected} onOpenSkill={onOpenSkill} />
      </div>
    </>
  );
}
