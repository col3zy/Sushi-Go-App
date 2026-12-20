import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App.tsx'
import './style.css'

declare const __PUBLIC_URL__: string

const app = !__PUBLIC_URL__ || location.origin === new URL(__PUBLIC_URL__).origin ? <App /> :
  <main className="shell">
    <h1>Open Sushi Go Scorekeeper</h1>
    <p>This copy does not save games. Use the official address to access your saves.</p>
    <a className="button primary" href={__PUBLIC_URL__}>Open the scorekeeper</a>
  </main>

createRoot(document.getElementById('root')!).render(<StrictMode>{app}</StrictMode>)
