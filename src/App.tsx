import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Art, Editor } from './Editor.tsx'
import { Scoreboard } from './Scoreboard.tsx'
import { beginRound, completeRound, endGame, MAX_ROUNDS, newGame } from './game.ts'
import type { Game, Round } from './game.ts'
import { scoreGame } from './scoring.ts'
import { decodeLibrary, emptyLibrary, encodeLibrary, loadLibrary, mergeLibrary, saveLibrary } from './storage.ts'
import type { Library } from './storage.ts'

type Page = 'home' | 'setup' | 'history' | 'editor' | 'scores'
const fallbackName = (index: number) => `Player ${index + 1}`
const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' })
const base = import.meta.env.BASE_URL

function initial() {
  try {
    return { library: loadLibrary(localStorage), error: '' }
  } catch {
    return { library: emptyLibrary(), error: 'Saved games could not be read. You can import a backup; new changes may replace unreadable data.' }
  }
}

function Setup({ remembered, start }: { remembered: string[]; start: (names: string[], planned: number) => void }) {
  const [count, setCount] = useState(Math.min(5, Math.max(2, remembered.length || 3)))
  const [names, setNames] = useState(Array.from({ length: 5 }, (_, i) => remembered[i] ?? fallbackName(i)))
  const [planned, setPlanned] = useState('3')
  return <>
    <section className="heading"><p className="eyebrow">Game setup</p><h1>Set the table</h1><p className="muted">Pick your players and get rolling.</p></section>
    <form className="panel setup" onSubmit={(event: FormEvent) => {
      event.preventDefault()
      start(names.slice(0, count).map((name, i) => name.trim() || fallbackName(i)), Number(planned))
    }}>
      <fieldset><legend>How many players?</legend><div className="count-options">
        {[2, 3, 4, 5].map(number => <button key={number} type="button" className="button"
          aria-pressed={count === number} onClick={() => setCount(number)}>{number}</button>)}
      </div></fieldset>
      {names.slice(0, count).map((name, i) => <label key={i}>Player {i + 1}
        <input value={name} placeholder={fallbackName(i)} maxLength={40} onFocus={event => event.target.select()}
          onChange={event => setNames(names.map((existing, index) => index === i ? event.target.value : existing))} />
      </label>)}
      <label>Planned rounds<input type="number" inputMode="numeric" min="1" max={MAX_ROUNDS} value={planned}
        required onChange={event => setPlanned(event.target.value)} /></label>
      <button className="button primary wide">Start game</button>
    </form>
  </>
}

function RoundPlan({ game, save }: { game: Game; save: (planned: number) => void }) {
  const [value, setValue] = useState(String(game.planned))
  const minimum = Math.max(1, game.rounds.length + (game.draft ? 1 : 0))
  return <form className="round-plan" onSubmit={event => {
    event.preventDefault()
    const planned = Number(value)
    if (Number.isInteger(planned) && planned >= minimum && planned <= MAX_ROUNDS) save(planned)
  }}>
    <label>Planned rounds<input type="number" min={minimum} max={MAX_ROUNDS} inputMode="numeric" value={value}
      required onChange={event => setValue(event.target.value)} /></label>
    <button className="button" disabled={Number(value) === game.planned}>Update plan</button>
  </form>
}

export function App() {
  const [loaded] = useState(initial)
  const [library, setLibrary] = useState(loaded.library)
  const latest = useRef(library)
  const [storageError, setStorageError] = useState(loaded.error)
  const [page, setPage] = useState<Page>('home')
  const [index, setIndex] = useState(0)
  const [summary, setSummary] = useState<number>()
  const [notice, setNotice] = useState('')
  const [offline, setOffline] = useState('')
  const [backupUrl, setBackupUrl] = useState('')
  const file = useRef<HTMLInputElement>(null)
  const game = library.games.find(entry => entry.id === library.activeId)
  const resumable = game && !game.ended ? game : library.games.find(entry => !entry.ended)
  const editorRound = game && (game.rounds[index] ?? game.draft)

  useEffect(() => {
    if (!import.meta.env.PROD) return
    if (!('serviceWorker' in navigator) || !isSecureContext) {
      setOffline('Offline setup needs HTTPS (or localhost).')
      return
    }
    const lifetime = new AbortController()
    setOffline('Preparing offline play…')
    navigator.serviceWorker.register(`${base}sw.js`)
      .then(registration => {
        const worker = registration.installing
        const check = () => {
          if (!lifetime.signal.aborted && worker?.state === 'redundant' && !registration.active) {
            setOffline('Offline setup failed. Reload while online to try again.')
          }
        }
        worker?.addEventListener('statechange', check, { signal: lifetime.signal })
        check()
        return navigator.serviceWorker.ready
      })
      .then(() => { if (!lifetime.signal.aborted) setOffline('Ready for offline play') })
      .catch(() => {
        if (!lifetime.signal.aborted) setOffline('Offline setup failed. Reload while online to try again.')
      })
    return () => lifetime.abort()
  }, [])

  useEffect(() => {
    if (page !== 'history') return
    const url = URL.createObjectURL(new Blob([encodeLibrary(library)], { type: 'application/json' }))
    setBackupUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [library, page])

  function commit(next: Library) {
    latest.current = next
    setLibrary(next)
    try {
      saveLibrary(localStorage, next)
      setStorageError('')
    } catch {
      setStorageError('Local save failed. Your changes are still open here; export a backup before closing the app.')
    }
  }

  function go(next: Page) {
    setNotice('')
    setPage(next)
    window.scrollTo(0, 0)
  }

  function update(next: Game) {
    commit({ ...latest.current, games: latest.current.games.map(entry => entry.id === next.id ? next : entry) })
  }

  function open(entry: Game) {
    if (latest.current.activeId !== entry.id) commit({ ...latest.current, activeId: entry.id })
    setIndex(entry.rounds.length)
    setSummary(undefined)
    go(!entry.ended && entry.draft ? 'editor' : 'scores')
  }

  function start(players: string[], planned: number) {
    const id = typeof crypto.randomUUID === 'function' ? crypto.randomUUID()
      : Array.from(crypto.getRandomValues(new Uint32Array(4)), value => value.toString(16).padStart(8, '0')).join('')
    const next = newGame(id, new Date().toISOString(), players, planned)
    const current = latest.current
    commit({ ...current, names: [...players, ...current.names.slice(players.length)], activeId: id, games: [next, ...current.games] })
    setIndex(0)
    setSummary(undefined)
    go('editor')
  }

  async function importFile(selected: File) {
    try {
      if (selected.size > 10 * 1024 * 1024) throw new Error('Backup too large')
      const imported = decodeLibrary(await selected.text())
      const previous = latest.current
      const next = mergeLibrary(previous, imported)
      commit(next)
      const added = next.games.length - previous.games.length
      setNotice(added ? `Imported ${added} ${added === 1 ? 'game' : 'games'}.` : 'No new games found. Existing games were kept.')
    } catch {
      setNotice('Could not import this backup. No saved games were changed.')
    }
  }

  function deleteGame(entry: Game) {
    if (!window.confirm(`Delete the game with ${entry.players.join(', ')}? This cannot be undone.`)) return
    const current = latest.current
    commit({
      ...current, activeId: current.activeId === entry.id ? null : current.activeId,
      games: current.games.filter(item => item.id !== entry.id),
    })
    setNotice('Game deleted.')
  }

  function updateRound(round: Round) {
    if (!game) return
    update(index < game.rounds.length ? completeRound(game, round, index) : { ...game, draft: round })
  }

  function finishRound() {
    if (!game || !editorRound) return
    if (index === game.rounds.length) {
      if (editorRound.hands.some(hand => !hand.cards.length) && !window.confirm('One or more trays are empty. Complete this round anyway?')) return
      const next = completeRound(game, editorRound)
      if (next === game) {
        setNotice('Check the Wasabi pairings before completing this round.')
        return
      }
      update(next)
    }
    setSummary(game.ended ? undefined : index)
    go('scores')
  }

  function nextRound(entry: Game) {
    const next = beginRound(entry)
    if (next !== entry) update(next)
    setIndex(next.rounds.length)
    if (next.draft) go('editor')
  }

  function finishGame(entry: Game) {
    const message = entry.draft ? 'End this game? The unfinished round will not count, but its cards will be available if you reopen the game.'
      : 'End this game and apply the final pudding scores?'
    if (!window.confirm(message)) return
    update(endGame(entry))
    setSummary(undefined)
  }

  return <div className="shell">
    <header className="topbar">
      <button className="brand" onClick={() => go('home')} aria-label="Sushi Go Scorekeeper home">
        <img src={`${base}icon.svg`} width="36" height="36" alt="" /><span>Sushi Go <small>Scorekeeper</small></span>
      </button>
      {page !== 'home' && (page === 'editor' ?
        <button className="button small" onClick={() => { setSummary(undefined); go('scores') }}>Scoreboard</button> :
        <button className="button small" onClick={() => go('home')}>Home</button>)}
    </header>
    <main>
      {storageError && <p className="notice warning" role="alert">{storageError}</p>}
      {notice && <p className="notice" role="status">{notice}</p>}
      {page === 'home' && <>
        <section className="hero">
          <div className="hero-art"><Art kind="maki2" /><Art kind="salmon" /><Art kind="pudding" /></div>
          <p className="eyebrow">Your tabletop companion</p><h1>Sushi Go<br />Scorekeeper</h1>
          <p>Play the cards. Tap the tray. We’ll count the points.</p>
        </section>
        <div className="home-actions">
          <button className="button primary wide" onClick={() => go('setup')}>New game</button>
          <button className="button wide" disabled={!resumable} onClick={() => resumable && open(resumable)}>Resume game</button>
          <button className="button wide" onClick={() => go('history')}>Game history</button>
        </div>
        <p className="home-note">Private by design · Saved on this device{offline && <> · <span role="status">{offline}</span></>}</p>
      </>}
      {page === 'setup' && <Setup remembered={library.names} start={start} />}
      {page === 'history' && <>
        <section className="heading"><p className="eyebrow">Saved on this device</p><h1>Game history</h1></section>
        {!library.games.length && <p className="panel muted">No saved games yet.</p>}
        <ul className="history">{library.games.map(entry => {
          const winners = entry.ended ? scoreGame(entry).rows.filter(row => row.rank === 1) : []
          return <li className="panel" key={entry.id}>
            <h2>{entry.players.join(' · ')}</h2>
            <p className="muted">{dateFormat.format(new Date(entry.createdAt))} · {entry.rounds.length}/{entry.planned} rounds · {entry.ended ? 'Finished' : 'In progress'}</p>
            {!!winners.length && <p>{winners.map(row => entry.players[row.player]).join(' & ')} · {winners[0].total} pts</p>}
            <div className="actions">
              <button className="button" onClick={() => open(entry)}>{entry.ended ? 'View results' : 'Resume game'}</button>
              <button className="button danger" onClick={() => deleteGame(entry)}>Delete</button>
            </div>
          </li>
        })}</ul>
        <section className="panel"><h2>Local backup</h2>
          <p className="muted">Export before clearing Safari data or switching devices. Backups contain player names and game history in plain JSON; keep them private. Import adds games without replacing matching games.</p>
          <div className="actions">
            <a className="button" href={backupUrl || undefined} download="sushi-go-backup.json">Export JSON</a>
            <button className="button" onClick={() => file.current?.click()}>Import JSON</button>
            <input ref={file} type="file" accept=".json,application/json" hidden onChange={event => {
              const selected = event.target.files?.[0]
              event.target.value = ''
              if (selected) void importFile(selected)
            }} />
          </div>
        </section>
      </>}
      {page === 'editor' && game && editorRound &&
        <Editor key={`${game.id}-${index}`} game={game} index={index} round={editorRound} update={updateRound} done={finishRound} />}
      {page === 'scores' && game &&
        <Scoreboard key={`${game.id}-${summary ?? 'board'}`} game={game} summary={summary} edit={i => { setIndex(i); go('editor') }} actions={<section className="panel">
          <h2>Manage game</h2>
          <RoundPlan key={`${game.id}-${game.planned}`} game={game} save={planned => update({ ...game, planned })} />
          <div className="actions">
            {game.ended ? <button className="button" onClick={() => {
              update({ ...game, ended: false })
              setSummary(undefined)
            }}>Reopen game</button> : <>
              {(game.draft || game.rounds.length < MAX_ROUNDS) && <button className="button primary" onClick={() => nextRound(game)}>
                {game.draft ? 'Continue round' : game.rounds.length >= game.planned ? 'Add another round' : 'Begin next round'}
              </button>}
              {!!game.rounds.length && <button className="button" onClick={() => finishGame(game)}>End game</button>}
            </>}
          </div>
        </section>} />}
    </main>
  </div>
}
