import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

const root = document.getElementById('root')!

// The built page arrives with its top already rendered (scripts/prerender.mjs),
// and someone may have started typing in the finder before this ran. Carry
// that text and focus over, because the live app replaces the static markup.
const early = root.querySelector<HTMLInputElement>('.finder__input')
const prefill = early?.value
  ? { query: early.value, focus: document.activeElement === early }
  : undefined

createRoot(root).render(
  <StrictMode>
    <App prefill={prefill} />
  </StrictMode>,
)
