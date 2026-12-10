import { useId } from 'react';
import { agents } from '../data/agents';
import { getSkill } from '../data/catalog';
import { trackShowcaseAgentOpened } from '../lib/analytics';
import { AgentIcon, ArrowRightIcon, CheckIcon, CheckpointIcon } from './Icons';

interface AgentShowcaseProps {
  onOpenAgent: (agentId: string) => void;
}

/**
 * "Hand over the whole matter": the agents, shown on the page itself rather
 * than behind the Agents tab. Each card is the workflow at a glance, the
 * skills it chains, the pause for review between them and the one document it
 * ends with, and opens that agent in full.
 */
export function AgentShowcase({ onOpenAgent }: AgentShowcaseProps) {
  const titleId = useId();
  if (agents.length === 0) return null;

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

        <ul className="flows__grid">
          {agents.map((agent) => (
            <li key={agent.id} className="flow">
              <button
                type="button"
                className="flow__button"
                onClick={() => {
                  trackShowcaseAgentOpened(agent.id);
                  onOpenAgent(agent.id);
                }}
              >
                <span className="flow__top">
                  <span className="flow__icon" aria-hidden>
                    <AgentIcon size={20} />
                  </span>
                  <span className="flow__count">
                    {agent.steps.length} skills · {agent.steps.length} reviews
                  </span>
                </span>
                <span className="flow__name">{agent.name}</span>
                <span className="flow__desc">{agent.description}</span>

                <span className="flow__rail" aria-label={`Runs: ${agent.steps.map((s) => getSkill(s.skillId)?.name ?? s.skillId).join(', then ')}`}>
                  {agent.steps.map((step, i) => (
                    <span className="flow__step" key={step.skillId} aria-hidden>
                      <span className="flow__num">{i + 1}</span>
                      <span className="flow__skill">{getSkill(step.skillId)?.name ?? step.skillId}</span>
                      <CheckpointIcon size={12} className="flow__pause" />
                    </span>
                  ))}
                  <span className="flow__step flow__step--end" aria-hidden>
                    <span className="flow__num">
                      <CheckIcon size={11} />
                    </span>
                    <span className="flow__skill">{agent.deliverable.name}</span>
                  </span>
                </span>

                <span className="flow__go">
                  Open the agent
                  <ArrowRightIcon size={15} />
                </span>
              </button>
            </li>
          ))}
        </ul>

        <p className="flows__note">
          <CheckpointIcon size={13} />
          This mark is a pause for your review. Pauses are on by default; turn them off on the agent to get everything
          in one reply.
        </p>
      </div>
    </section>
  );
}
