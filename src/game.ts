export const cards = {
  tempura: 'Tempura', sashimi: 'Sashimi', dumpling: 'Dumpling',
  maki1: 'Maki ×1', maki2: 'Maki ×2', maki3: 'Maki ×3',
  egg: 'Egg Nigiri', salmon: 'Salmon Nigiri', squid: 'Squid Nigiri',
  wasabi: 'Wasabi', chopsticks: 'Chopsticks', pudding: 'Pudding',
} as const

export type Kind = keyof typeof cards
export const kinds = Object.keys(cards) as Kind[]
export const nigiri = { egg: 1, salmon: 2, squid: 3 } as const
export const isNigiri = (kind: Kind): kind is keyof typeof nigiri => Object.hasOwn(nigiri, kind)
export type Card = { id: number; kind: Kind }
export type Pair = { wasabi: number; nigiri: number }
export type Hand = { cards: Card[]; pairs: Pair[] }
export type Round = { hands: Hand[] }
export type Game = {
  id: string
  createdAt: string
  players: string[]
  planned: number
  rounds: Round[]
  draft?: Round
  ended: boolean
}

export const MAX_ROUNDS = 99
export const MAX_CARDS = 500
export const emptyRound = (players: number): Round => ({
  hands: Array.from({ length: players }, () => ({ cards: [], pairs: [] })),
})

export function newGame(id: string, createdAt: string, players: string[], planned: number): Game {
  return { id, createdAt, players, planned, rounds: [], draft: emptyRound(players.length), ended: false }
}

export function validPairs(hand: Hand): boolean {
  const byId = new Map(hand.cards.map(({ id, kind }) => [id, kind]))
  const used = new Set<number>()
  return byId.size === hand.cards.length && hand.pairs.every(pair => {
    const target = byId.get(pair.nigiri)
    if (used.has(pair.wasabi) || used.has(pair.nigiri) ||
        byId.get(pair.wasabi) !== 'wasabi' || !target || !isNigiri(target)) return false
    used.add(pair.wasabi)
    used.add(pair.nigiri)
    return true
  })
}

export function addCard(hand: Hand, kind: Kind): Hand {
  if (hand.cards.length >= MAX_CARDS) return hand
  const used = new Set(hand.cards.map(card => card.id))
  let id = hand.cards.length + 1
  while (used.has(id)) id++
  return { ...hand, cards: [...hand.cards, { id, kind }] }
}

export function removeCard(hand: Hand, id: number): Hand {
  return {
    cards: hand.cards.filter(card => card.id !== id),
    pairs: hand.pairs.filter(pair => pair.wasabi !== id && pair.nigiri !== id),
  }
}

export function pairCard(hand: Hand, wasabi: number, target?: number): Hand {
  const pairs = hand.pairs.filter(pair => pair.wasabi !== wasabi)
  if (target !== undefined) pairs.push({ wasabi, nigiri: target })
  const next = { ...hand, pairs }
  return validPairs(next) ? next : hand
}

export function completeRound(game: Game, round: Round, index = game.rounds.length): Game {
  if (!Number.isInteger(index) || index < 0 || index > game.rounds.length ||
    round.hands.length !== game.players.length || !round.hands.every(validPairs)) return game
  if (index < game.rounds.length) {
    return { ...game, rounds: game.rounds.map((existing, i) => i === index ? round : existing) }
  }
  if (game.ended || !game.draft || index >= MAX_ROUNDS) return game
  return { ...game, rounds: [...game.rounds, round], draft: undefined }
}

export function beginRound(game: Game): Game {
  if (game.ended || game.draft || game.rounds.length >= MAX_ROUNDS) return game
  return {
    ...game,
    planned: Math.max(game.planned, game.rounds.length + 1),
    draft: emptyRound(game.players.length),
  }
}

export const endGame = (game: Game): Game => game.rounds.length ? { ...game, ended: true } : game
