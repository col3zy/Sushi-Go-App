import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App.tsx'
import './style.css'

declare const __PUBLIC_ORIGIN__: string

const app = !__PUBLIC_ORIGIN__ || location.origin === __PUBLIC_ORIGIN__ ? <App /> :
  <main className="shell">
    <h1>Open Sushi Go Scorekeeper</h1>
    <p>This copy does not save games. Use the official address to keep your saves separate from other sites.</p>
    <a className="button primary" href={__PUBLIC_ORIGIN__}>Open the scorekeeper</a>
  </main>

createRoot(document.getElementById('root')!).render(<StrictMode>{app}</StrictMode>)
