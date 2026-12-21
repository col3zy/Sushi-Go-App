import { useId, useState } from 'react'
import type { ReactNode } from 'react'
import type { Game } from './game.ts'
import { cards } from './game.ts'
import { cardInsights, categories, scoreGame } from './scoring.ts'

const colors = ['#9b3c2b', '#156454', '#61529e', '#905411', '#285982']

type Result = ReturnType<typeof scoreGame>

function CardInsights({ game }: { game: Game }) {
  const [sort, setSort] = useState<{ column: 'label' | 'count' | 'points' | 'average'; ascending: boolean }>({
    column: 'average', ascending: false,
  })
  const columns = [
    { key: 'label', label: 'Card' },
    { key: 'count', label: 'Count' },
    { key: 'points', label: 'Points' },
    { key: 'average', label: 'Pts/card' },
  ] as const
  const insights = cardInsights(game)
  const impact = (entries: typeof insights[number]['mostImpactful']) =>
    entries.length === 0 ? 'No eligible cards collected.' :
    entries.map(entry => entry.label).join(', ') + ` · ${entries[0].comparisonAverage.toFixed(2)} pts/card` +
    (entries.some(entry => entry.normalized) ? ' (pudding normalized)' : '')
  return <section className="panel card-insights">
    <h2>Cards &amp; conversation</h2>
    <p className="muted">Across all completed rounds. Favourite = most collected; impact = points per card, with pudding normalized. Ties share the spotlight.</p>
    {insights.map((stats, player) => <article className="player-insights" key={player}>
      <h3>{game.players[player]}</h3>
      <p className="muted"><small>{stats.totalCards} cards collected</small></p>
      {stats.totalCards > 0 ? <dl className="insight-highlights">
        <div><dt>Favourite card</dt><dd>{stats.favourites.map(kind => cards[kind]).join(', ')}
          {' · '}{stats.counts[stats.favourites[0]]} collected{stats.favourites.length > 1 ? ' each' : ''}</dd></div>
        <div><dt>Most impactful</dt><dd>{impact(stats.mostImpactful)}</dd></div>
        <div><dt>Least impactful</dt><dd>{impact(stats.leastImpactful)}</dd></div>
      </dl> : <p className="muted">No cards recorded for this player.</p>}
      <details>
        <summary>All card counts &amp; points</summary>
        <div className="table-scroll" tabIndex={0} role="region" aria-label={`Card totals for ${game.players[player]}`}>
        <table className="card-totals">
          <caption className="muted">Actual points for {game.players[player]} (before normalization)</caption>
          <thead><tr>{columns.map(column => <th key={column.key} scope="col"
            aria-sort={sort.column === column.key ? (sort.ascending ? 'ascending' : 'descending') : undefined}>
            <button className="text-button" onClick={() => setSort(current => ({
              column: column.key, ascending: current.column === column.key ? !current.ascending : column.key === 'label',
            }))}>
              {column.label}{sort.column === column.key && <span aria-hidden="true">{sort.ascending ? ' ↑' : ' ↓'}</span>}
            </button>
          </th>)}</tr></thead>
          <tbody>{[...stats.entries].sort((a, b) => {
            const left = a[sort.column]
            const right = b[sort.column]
            if (left === null) return right === null ? a.label.localeCompare(b.label) : 1
            if (right === null) return -1
            const comparison = typeof left === 'string' && typeof right === 'string'
              ? left.localeCompare(right) : Number(left) - Number(right)
            return (sort.ascending ? comparison : -comparison) || a.label.localeCompare(b.label)
          }).map(entry => <tr key={entry.label}>
            <th scope="row">{entry.label}
              {entry.label === 'Maki rolls' && <small className="muted">
                1-icon: {stats.counts.maki1} · 2-icon: {stats.counts.maki2} · 3-icon: {stats.counts.maki3}
              </small>}
            </th>
            <td>{entry.count}</td><td>{entry.points}</td><td>{entry.average === null ? '—' : entry.average.toFixed(2)}</td>
          </tr>)}</tbody>
        </table>
        </div>
      </details>
    </article>)}
    <p className="muted"><small>Tap a column heading to sort every player's card table; tap it again to reverse the order. Sets score within each round, including cards that earned zero. Nigiri gets base points; Wasabi gets only the extra bonus. Maki impact combines all roll types. For impact only, pudding uses (final pudding points + 6) ÷ puddings collected, so a −6 penalty becomes 0. The tables show actual points. With no puddings, there is no per-card average. Chopsticks is excluded from impact highlights and only counts cards left in the recorded trays, not earlier swaps or their strategic benefit.</small></p>
  </section>
}

function Chart({ game, rows }: { game: Game; rows: Result['rows'] }) {
  const label = useId()
  const steps = game.rounds.length
  const max = Math.max(1, ...rows.map(row => row.subtotal))
  const x = (i: number) => 38 + i * 288 / steps
  const y = (score: number) => 120 - score * 99 / max
  const ticks = [...new Set([0, ...Array.from({ length: Math.min(steps, 5) }, (_, i) =>
    Math.round((i + 1) * steps / Math.min(steps, 5)))])]
  return <section className="panel chart">
    <h2>Score over time</h2>
    <p className="muted">Cumulative round points, before pudding.</p>
    <svg viewBox="0 0 348 150" role="img" aria-labelledby={label}>
      <title id={label}>Cumulative points by round. Exact round values are in the scoreboard.</title>
      <path d="M38 21V120H326" fill="none" stroke="#cec0ac" />
      <text x="32" y="25" textAnchor="end">{max}</text>
      <text x="32" y="124" textAnchor="end">0</text>
      {ticks.map(i => <text key={i} x={x(i)} y="142" textAnchor="middle">{i === 0 ? 'Start' : `R${i}`}</text>)}
      {rows.map(row => <g key={row.player} stroke={colors[row.player]} fill={colors[row.player]}>
        <polyline fill="none" strokeWidth="2.5" points={row.cumulative.map((value, i) => `${x(i)},${y(value)}`).join(' ')} />
        {row.cumulative.map((value, i) => <circle key={i} cx={x(i)} cy={y(value)} r={steps > 12 ? 1.4 : 3} />)}
      </g>)}
    </svg>
    <ul className="legend">{game.players.map((name, i) => <li key={i}><span style={{ background: colors[i] }} />{name}</li>)}</ul>
  </section>
}

export function Scoreboard({ game, summary, edit, actions }: {
  game: Game; summary?: number; edit: (i: number) => void; actions: ReactNode
}) {
  const { rows, rounds } = scoreGame(game)
  const [roundIndex, setRoundIndex] = useState(summary ?? Math.max(0, rounds.length - 1))
  const [player, setPlayer] = useState<number | null>(null)
  const winners = rows.filter(row => row.rank === 1)
  const winnerNames = winners.map(row => game.players[row.player]).join(' & ')
  const lead = Math.max(...rows.map(row => row.subtotal))
  const shifted = winners.some(row => row.subtotal < lead)
  const signed = (value: number) => value > 0 ? `+${value}` : String(value)
  return <>
    <section className="heading">
      <p className="eyebrow">{game.ended ? 'Final results' : summary !== undefined ? 'Round complete' : 'Game in progress'}</p>
      <h1>{game.ended ? `${winnerNames} ${winners.length > 1 ? 'share the win' : 'wins'}` :
        summary !== undefined ? `Round ${summary + 1} summary` : 'Scoreboard'}</h1>
      <p className="muted">{game.ended ? `${winners[0].total} points after pudding${shifted ? ' · pudding changed the leader!' : ''}` :
        'Provisional standings. Pudding is scored only when the game ends.'}</p>
      {summary !== undefined && <div>
        <button className="button" onClick={() => edit(summary)}>Edit round {summary + 1}</button>
      </div>}
    </section>
    <section className="panel">
      <h2>{game.ended ? 'Final rankings' : 'Current standings'}</h2>
      <div className="table-scroll" tabIndex={0} role="region" aria-label="Standings table">
        <table className={game.ended ? 'final-rankings' : undefined}
          style={game.ended ? { minWidth: `${9 + rounds.length * 2}rem` } : undefined}>
          <thead><tr><th scope="col">Player</th>{rounds.map((_, i) => <th scope="col" key={i}>
            <button className="text-button" onClick={() => { setRoundIndex(i); setPlayer(null) }}>R{i + 1}</button>
          </th>)}{!game.ended && <><th scope="col">Subtotal</th><th scope="col">Puddings</th></>}
          {game.ended && <><th scope="col"><abbr title="Pudding points">P</abbr></th><th scope="col">Final</th></>}</tr></thead>
          <tbody>{rows.map(row => <tr key={row.player} className={game.ended && row.rank === 1 ? 'winner' : undefined}>
            <th scope="row"><button className="text-button" title={game.players[row.player]} onClick={() => setPlayer(row.player)}>
              {row.rank}. {game.players[row.player]}
            </button></th>
            {rounds.map((round, i) => <td key={i}>{round[row.player].total}</td>)}
            {!game.ended && <><td><strong>{row.subtotal}</strong></td><td>{row.puddings}</td></>}
            {game.ended && <><td>{signed(row.adjustment)}</td><td><strong>{row.total}</strong></td></>}
          </tr>)}</tbody>
        </table>
      </div>
      {game.ended && <p className="muted"><small>P = pudding points.</small></p>}
    </section>
    {actions}
    {game.ended && <CardInsights game={game} />}
    {rounds.length > 0 && <>
      <section className="panel">
        <h2>Round breakdown</h2>
        <div className="fields">
          <label>Round<select value={roundIndex} onChange={event => setRoundIndex(Number(event.target.value))}>
            {rounds.map((_, i) => <option value={i} key={i}>Round {i + 1}</option>)}
          </select></label>
          <label>Player<select value={player ?? ''} onChange={event => setPlayer(event.target.value === '' ? null : Number(event.target.value))}>
            <option value="">All players</option>{game.players.map((name, i) => <option value={i} key={i}>{name}</option>)}
          </select></label>
        </div>
        {roundIndex !== summary && <div className="actions">
          <button className="button" onClick={() => edit(roundIndex)}>Edit round {roundIndex + 1}</button>
        </div>}
        <div className="breakdowns">
          {rounds[roundIndex].map((score, i) => (player === null || player === i) &&
            <div key={i} className="breakdown">
              <h3>{game.players[i]} <span>{score.total} pts</span></h3>
              <dl>{categories.map(category => <div key={category}><dt>{category}{category === 'Maki' && ` (${score.maki} icons)`}
                {category === 'Pudding' && ` (${score.puddings} saved)`}</dt><dd>{score.points[category]}</dd></div>)}</dl>
            </div>)}
        </div>
      </section>
      <Chart game={game} rows={rows} />
    </>}
  </>
}
