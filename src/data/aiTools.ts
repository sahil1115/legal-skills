/**
 * The AI tools a prompt can be handed to in one click from the skill sheet.
 *
 * Each URL is the tool's own "new chat" landing page and nothing else. The
 * prompt never goes into the URL: it travels by clipboard, so the user's
 * details are not put in a link, a browser history entry or a server log.
 * The user pastes it into the new chat themselves.
 *
 * Listed alphabetically so no tool is promoted over another. The prompts stay
 * provider-neutral (the audit enforces that); only this launcher names tools.
 */

export type AiToolId = 'chatgpt' | 'claude' | 'copilot' | 'gemini' | 'le-chat' | 'perplexity';

export interface AiTool {
  id: AiToolId;
  /** The name shown on the button: "Copy & open in {name}". */
  name: string;
  /** Who makes it, shown under the name in the menu. */
  maker: string;
  /** HTTPS landing page that starts a new chat. Never carries prompt text. */
  url: string;
}

export const AI_TOOLS: readonly AiTool[] = [
  { id: 'chatgpt', name: 'ChatGPT', maker: 'OpenAI', url: 'https://chatgpt.com/' },
  { id: 'claude', name: 'Claude', maker: 'Anthropic', url: 'https://claude.ai/new' },
  { id: 'copilot', name: 'Copilot', maker: 'Microsoft', url: 'https://copilot.microsoft.com/' },
  { id: 'gemini', name: 'Gemini', maker: 'Google', url: 'https://gemini.google.com/app' },
  { id: 'le-chat', name: 'Le Chat', maker: 'Mistral AI', url: 'https://chat.mistral.ai/chat' },
  { id: 'perplexity', name: 'Perplexity', maker: 'Perplexity', url: 'https://www.perplexity.ai/' },
];

const STORAGE_KEY = 'legal-skills:ai-tool';

export function getAiTool(id: string | null | undefined): AiTool | undefined {
  return AI_TOOLS.find((t) => t.id === id);
}

/**
 * The tool picked last time, if any. A preference like the theme, not client
 * data, so it is the one thing from the sheet that persists.
 */
export function loadPreferredAiTool(): AiTool | undefined {
  try {
    return getAiTool(localStorage.getItem(STORAGE_KEY));
  } catch {
    return undefined;
  }
}

export function savePreferredAiTool(id: AiToolId): void {
  try {
    localStorage.setItem(STORAGE_KEY, id);
  } catch {
    // Private browsing or blocked storage: the choice just won't persist.
  }
}
