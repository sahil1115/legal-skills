import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { loadSkillDetails } from './data/catalog'

const root = document.getElementById('root')!

// The built page arrives with its top already rendered (scripts/prerender.mjs),
// and someone may have started typing in the finder before this ran. Carry
// that text and focus over, because the live app replaces the static markup.
const early = root.querySelector<HTMLInputElement>('.finder__input')
const prefill = early?.value
  ? { query: early.value, focus: document.activeElement === early }
  : undefined

// Prompts, sources and the rest of each skill's detail come as a second file.
// Start fetching it now, so it is usually in before anyone opens a skill.
void loadSkillDetails()

createRoot(root).render(
  <StrictMode>
    <App prefill={prefill} />
  </StrictMode>,
)
