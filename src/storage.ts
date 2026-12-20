import { cards, MAX_CARDS, MAX_ROUNDS, validPairs } from './game.ts'
import type { Game, Hand, Round } from './game.ts'

export type Library = { version: 1; names: string[]; activeId: string | null; games: Game[] }
export const STORAGE_KEY = 'sushi-go-scorekeeper'
export const emptyLibrary = (): Library => ({ version: 1, names: [], activeId: null, games: [] })
type StoragePort = Pick<Storage, 'getItem' | 'setItem'>

const object = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value)
const integer = (value: unknown, min: number, max: number): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= min && value <= max
const id = (value: unknown): value is string => typeof value === 'string' && /^[a-zA-Z0-9-]{1,80}$/.test(value)
const cardId = (value: unknown): value is number => integer(value, 1, Number.MAX_SAFE_INTEGER)
const name = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0 && value.length <= 40

function hand(value: unknown): value is Hand {
  return object(value) && Array.isArray(value.cards) && value.cards.length <= MAX_CARDS &&
    value.cards.every(card => object(card) && cardId(card.id) &&
      typeof card.kind === 'string' && Object.hasOwn(cards, card.kind)) &&
    Array.isArray(value.pairs) && value.pairs.length <= value.cards.length &&
    value.pairs.every(pair => object(pair) && cardId(pair.wasabi) && cardId(pair.nigiri)) &&
    validPairs(value as Hand)
}

function round(value: unknown, players: number): value is Round {
  return object(value) && Array.isArray(value.hands) && value.hands.length === players && value.hands.every(hand)
}

function game(value: unknown): value is Game {
  if (!object(value) || !id(value.id) || typeof value.createdAt !== 'string' ||
      !Number.isFinite(Date.parse(value.createdAt)) || !Array.isArray(value.players) ||
      !integer(value.players.length, 2, 5) || !value.players.every(name) ||
      !Array.isArray(value.rounds) || typeof value.ended !== 'boolean') return false
  const players = value.players.length
  const minimum = value.rounds.length + (value.draft === undefined ? 0 : 1)
  return integer(value.planned, Math.max(minimum, 1), MAX_ROUNDS) &&
    value.rounds.every(entry => round(entry, players)) &&
    (value.draft === undefined || round(value.draft, players)) &&
    (value.rounds.length > 0 || (!value.ended && value.draft !== undefined))
}

export function decodeLibrary(text: string): Library {
  const data: unknown = JSON.parse(text)
  if (!object(data) || data.version !== 1 || !Array.isArray(data.names) ||
      data.names.length > 5 || !data.names.every(name) ||
      !Array.isArray(data.games) || !data.games.every(game) ||
      new Set(data.games.map(entry => entry.id)).size !== data.games.length ||
      !(data.activeId === null || (id(data.activeId) && data.games.some(entry => entry.id === data.activeId)))) {
    throw new Error('Unsupported or invalid scorekeeper backup')
  }
  const cleanRound = ({ hands }: Round): Round => ({
    hands: hands.map(({ cards, pairs }) => ({
      cards: cards.map(({ id, kind }) => ({ id, kind })),
      pairs: pairs.map(({ wasabi, nigiri }) => ({ wasabi, nigiri })),
    })),
  })
  return {
    version: 1, names: data.names, activeId: data.activeId,
    games: data.games.map(({ id, createdAt, players, planned, rounds, draft, ended }) => ({
      id, createdAt, players, planned, rounds: rounds.map(cleanRound), draft: draft && cleanRound(draft), ended,
    })),
  }
}

export const encodeLibrary = (library: Library) => JSON.stringify(library)
export function loadLibrary(storage: StoragePort): Library {
  const saved = storage.getItem(STORAGE_KEY)
  return saved === null ? emptyLibrary() : decodeLibrary(saved)
}
export function saveLibrary(storage: StoragePort, library: Library) {
  storage.setItem(STORAGE_KEY, encodeLibrary(library))
}

export function mergeLibrary(current: Library, incoming: Library): Library {
  const ids = new Set(current.games.map(game => game.id))
  const games = [...current.games, ...incoming.games.filter(game => !ids.has(game.id))]
  return {
    version: 1, games,
    names: current.names.length ? current.names : incoming.names,
    activeId: current.activeId ?? incoming.activeId,
  }
}
