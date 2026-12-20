import { useRef, useState } from 'react'
import { addCard, cards, isNigiri, kinds, MAX_CARDS, pairCard, removeCard } from './game.ts'
import type { Game, Hand, Kind, Round } from './game.ts'
import { scoreGame, scoreRound } from './scoring.ts'

const sprite = `${import.meta.env.BASE_URL}cards.svg`
export function Art({ kind }: { kind: Kind }) {
  return <svg className="art" viewBox="0 0 80 64" aria-hidden="true"><use href={`${sprite}#${kind}`} /></svg>
}

type Props = {
  game: Game
  round: Round
  index: number
  update: (round: Round) => void
  done: () => void
}

export function Editor({ game, round, index, update, done }: Props) {
  const [player, setPlayer] = useState(0)
  const [undo, setUndo] = useState<{ player: number; hand: Hand }[]>([])
  const playerTabs = useRef<(HTMLButtonElement | null)[]>([])
  const editing = index < game.rounds.length
  const canAdvance = !editing && player < game.players.length - 1
  const hand = round.hands[player]
  const score = scoreRound(round)[player]
  const cumulative = scoreGame(game).rows.find(row => row.player === player)!.subtotal
  const { counts, points } = score

  function change(next: Hand) {
    if (next === hand) return
    setUndo(history => [...history.slice(-99), { player, hand }])
    update({ hands: round.hands.map((other, i) => i === player ? next : other) })
  }

  function undoLast() {
    const last = undo.at(-1)
    if (!last) return
    update({ hands: round.hands.map((other, i) => i === last.player ? last.hand : other) })
    setUndo(undo.slice(0, -1))
    setPlayer(last.player)
  }

  function advance() {
    const next = player + 1
    setPlayer(next)
    window.scrollTo(0, 0)
    const tab = playerTabs.current[next]
    tab?.focus({ preventScroll: true })
    tab?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }

  const usedNigiri = new Set(hand.pairs.map(pair => pair.nigiri))
  const tempuraLeft = counts.tempura % 2
  const sashimiLeft = counts.sashimi % 3
  return <>
    <section className="heading">
      <p className="eyebrow">{editing ? 'Editing completed round · autosaved' : 'Card entry'}</p>
      <h1>Round {index + 1} <span>of {game.planned}</span></h1>
      <p className="muted">{editing ? 'Changes update the standings immediately.' : 'Tap the cards in front of each player.'}</p>
    </section>
    <div className="entry-toolbar">
      <nav className="players" aria-label="Select player">
        {game.players.map((name, i) => <button key={i} ref={tab => { playerTabs.current[i] = tab }}
          aria-pressed={i === player} onClick={() => setPlayer(i)}>
          <strong>{name}</strong><small>{round.hands[i].cards.length} cards</small>
        </button>)}
      </nav>
      <div className="quick-score">
        <div><small>{editing ? 'Round score' : 'Provisional round'}</small><strong>{score.total} <span>pts</span></strong></div>
        <div><small>Completed total</small><strong>{cumulative} <span>pts</span></strong></div>
        <button className="button small" onClick={undoLast} disabled={!undo.length}>↶ Undo</button>
      </div>
    </div>
    <section className="grid" aria-label="Add cards">
      {kinds.map(kind => <button key={kind} className={`tile tile-${kind}`} aria-label={`Add ${cards[kind]}`}
        disabled={hand.cards.length >= MAX_CARDS} onClick={() => change(addCard(hand, kind))}>
        <span className="count">{counts[kind]}</span><Art kind={kind} /><span>{cards[kind]}</span>
      </button>)}
    </section>
    {hand.cards.length >= MAX_CARDS && <p className="muted">Collection limit reached. Remove a card to add more.</p>}
    <section className="panel collection">
      <h2>{game.players[player]}’s tray <span className="pill">{hand.cards.length}</span></h2>
      {hand.cards.length === 0 && <p className="muted">No cards yet. Tap the pictures above to fill this tray.</p>}
      {counts.wasabi > 0 && <div className="pairing">
        <h3>Wasabi pairings</h3>
        <p className="muted">Match the physical cards; the next Nigiri played uses available Wasabi. Unused Wasabi scores zero.</p>
        {hand.cards.filter(card => card.kind === 'wasabi').map((card, i) => {
          const pairedId = hand.pairs.find(pair => pair.wasabi === card.id)?.nigiri
          const paired = hand.cards.find(entry => entry.id === pairedId)
          return <div key={card.id} className="pair-row">
            <div className={`stack ${paired ? 'paired' : ''}`} aria-hidden="true">
              <Art kind="wasabi" />{paired && <Art kind={paired.kind} />}
            </div>
            <label>Wasabi {i + 1}
              <select value={pairedId ?? ''} onChange={event => change(pairCard(hand, card.id, Number(event.target.value) || undefined))}>
                <option value="">Unpaired</option>
                {hand.cards.filter(entry => isNigiri(entry.kind)).map((entry, j) =>
                  <option key={entry.id} value={entry.id} disabled={usedNigiri.has(entry.id) && entry.id !== pairedId}>
                    {cards[entry.kind]} · Nigiri {j + 1}
                  </option>)}
              </select>
            </label>
            <button className="icon-button" aria-label={`Remove Wasabi ${i + 1}`} onClick={() => change(removeCard(hand, card.id))}>×</button>
          </div>
        })}
      </div>}
      <ul className="tray">
        {hand.cards.filter(card => card.kind !== 'wasabi').map(card =>
          <li key={card.id}>
            <Art kind={card.kind} />
            <span>{cards[card.kind]}{usedNigiri.has(card.id) && <small>On Wasabi</small>}</span>
            <button className="icon-button" aria-label={`Remove ${cards[card.kind]}`} onClick={() => change(removeCard(hand, card.id))}>×</button>
          </li>)}
      </ul>
      <div className="scoring-notes">
        {counts.tempura > 0 && <p>{counts.tempura} Tempura: {points.Tempura} points.{tempuraLeft ? ' 1 unpaired.' : ''}</p>}
        {counts.sashimi > 0 && <p>{counts.sashimi} Sashimi: {points.Sashimi} points.{sashimiLeft ? ` Need ${3 - sashimiLeft} more for another 10 points.` : ''}</p>}
        {counts.dumpling > 0 && <p>{counts.dumpling} Dumplings: {points.Dumplings} points.</p>}
        <p>{score.maki} Maki icons: {points.Maki} points{editing ? '.' : ' (provisional until all trays are entered).'}</p>
        {score.puddings > 0 && <p>{score.puddings} Pudding · kept for the end of the game.</p>}
      </div>
    </section>
    <footer className="entry-footer">
      <button className="button primary wide" onClick={canAdvance ? advance : done}>
        {editing ? 'Done editing' : canAdvance ? 'Next player' : 'Complete round'}
      </button>
    </footer>
  </>
}
