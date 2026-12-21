import { cards, kinds, nigiri, isNigiri, validPairs } from './game.ts'
import type { Game, Hand, Kind, Round } from './game.ts'

export const categories = ['Tempura', 'Sashimi', 'Dumplings', 'Nigiri', 'Wasabi bonus', 'Maki', 'Chopsticks', 'Pudding'] as const
export type Category = typeof categories[number]
export const countCards = (hand: Hand) => {
  const counts = Object.fromEntries(kinds.map(kind => [kind, 0])) as Record<Kind, number>
  for (const card of hand.cards) counts[card.kind]++
  return counts
}

export function scoreHand(hand: Hand) {
  if (!validPairs(hand)) throw new Error('Invalid Wasabi pairing')
  const counts = countCards(hand)
  const byId = new Map(hand.cards.map(card => [card.id, card.kind]))
  const dumplings = Math.min(counts.dumpling, 5)
  const points: Record<Category, number> = {
    Tempura: Math.floor(counts.tempura / 2) * 5,
    Sashimi: Math.floor(counts.sashimi / 3) * 10,
    Dumplings: dumplings * (dumplings + 1) / 2,
    Nigiri: counts.egg + 2 * counts.salmon + 3 * counts.squid,
    'Wasabi bonus': hand.pairs.reduce((sum, pair) => {
      const kind = byId.get(pair.nigiri)
      return sum + (kind && isNigiri(kind) ? 2 * nigiri[kind] : 0)
    }, 0),
    Maki: 0, Chopsticks: 0, Pudding: 0,
  }
  return {
    points, counts,
    maki: counts.maki1 + 2 * counts.maki2 + 3 * counts.maki3,
    puddings: counts.pudding,
  }
}

export function makiPoints(icons: number[]): number[] {
  const [first, second] = [...new Set(icons.filter(count => count > 0))].sort((a, b) => b - a)
  const firstCount = icons.filter(count => count === first).length
  const secondCount = icons.filter(count => count === second).length
  return icons.map(count => count === first ? Math.floor(6 / firstCount)
    : count === second && firstCount === 1 ? Math.floor(3 / secondCount) : 0)
}

export function scoreRound(round: Round) {
  const hands = round.hands.map(scoreHand)
  const maki = makiPoints(hands.map(hand => hand.maki))
  return hands.map((hand, i) => {
    const points = { ...hand.points, Maki: maki[i] }
    return { ...hand, points, total: Object.values(points).reduce((a, b) => a + b, 0) }
  })
}

export function puddingPoints(counts: number[]): number[] {
  const most = Math.max(...counts)
  const least = Math.min(...counts)
  if (most === least) return counts.map(() => 0)
  const mostCount = counts.filter(count => count === most).length
  const leastCount = counts.filter(count => count === least).length
  return counts.map(count => count === most ? Math.floor(6 / mostCount)
    : count === least && counts.length > 2 ? -(Math.floor(6 / leastCount) || 0) : 0)
}

export function standings(roundTotals: number[][], counts: number[], ended: boolean) {
  const adjustments = ended ? puddingPoints(counts) : counts.map(() => 0)
  const rows = counts.map((puddings, player) => {
    let subtotal = 0
    const cumulative = [0, ...roundTotals.map(round => (subtotal += round[player]))]
    return { player, puddings, subtotal, cumulative, adjustment: adjustments[player], total: subtotal + adjustments[player] }
  })
  const compare = (a: typeof rows[number], b: typeof rows[number]) =>
    b.total - a.total || (ended ? b.puddings - a.puddings : 0)
  return rows.sort(compare).map((row, _, sorted) => ({
    ...row, rank: sorted.findIndex(other => compare(other, row) === 0) + 1,
  }))
}

export function scoreGame(game: Game) {
  const rounds = game.rounds.map(scoreRound)
  const counts = game.players.map((_, i) => rounds.reduce((sum, round) => sum + round[i].puddings, 0))
  return { rounds, rows: standings(rounds.map(round => round.map(hand => hand.total)), counts, game.ended) }
}

export function cardInsights(game: Game) {
  const { rounds, rows } = scoreGame(game)
  return game.players.map((_, player) => {
    const counts = Object.fromEntries(kinds.map(kind => [
      kind, rounds.reduce((sum, round) => sum + round[player].counts[kind], 0),
    ])) as Record<Kind, number>
    const sum = (category: Category) => rounds.reduce((total, round) => total + round[player].points[category], 0)
    const entries = [
      { label: cards.tempura, count: counts.tempura, points: sum('Tempura') },
      { label: cards.sashimi, count: counts.sashimi, points: sum('Sashimi') },
      { label: cards.dumpling, count: counts.dumpling, points: sum('Dumplings') },
      { label: 'Maki rolls', count: counts.maki1 + counts.maki2 + counts.maki3, points: sum('Maki') },
      ...(['egg', 'salmon', 'squid'] as const).map(kind => ({
        label: cards[kind], count: counts[kind], points: counts[kind] * nigiri[kind],
      })),
      { label: cards.wasabi, count: counts.wasabi, points: sum('Wasabi bonus') },
      { label: cards.chopsticks, count: counts.chopsticks, points: 0 },
      { label: cards.pudding, count: counts.pudding, points: rows.find(row => row.player === player)!.adjustment },
    ].map(entry => ({ ...entry, average: entry.count ? entry.points / entry.count : null }))
    const collected = entries.filter(entry => entry.count > 0 && entry.label !== cards.chopsticks)
      .map(entry => ({
        ...entry,
        normalized: entry.label === cards.pudding,
        comparisonAverage: (entry.points + (entry.label === cards.pudding ? 6 : 0)) / entry.count,
      }))
    const averages = collected.map(entry => entry.comparisonAverage)
    const most = Math.max(...averages)
    const least = Math.min(...averages)
    const favouriteCount = Math.max(...Object.values(counts))
    return {
      counts, entries,
      totalCards: Object.values(counts).reduce((a, b) => a + b, 0),
      favourites: kinds.filter(kind => counts[kind] > 0 && counts[kind] === favouriteCount),
      mostImpactful: collected.filter(entry => entry.comparisonAverage === most),
      leastImpactful: collected.filter(entry => entry.comparisonAverage === least),
    }
  })
}
