import assert from 'node:assert/strict'
import test from 'node:test'
import { addCard, newGame, pairCard } from '../src/game.ts'
import { decodeLibrary, emptyLibrary, encodeLibrary, loadLibrary, mergeLibrary, saveLibrary } from '../src/storage.ts'

function fixture() {
  const game = newGame('sample', '2026-01-01T00:00:00Z', ['A', 'B', 'C', 'D', 'E'], 3)
  game.draft!.hands[1] = pairCard(addCard(addCard(game.draft!.hands[1], 'wasabi'), 'squid'), 1, 2)
  return { ...emptyLibrary(), names: game.players, activeId: game.id, games: [game] }
}

test('storage reload and JSON transfer preserve draft cards, pairings, and player names', () => {
  const data = new Map<string, string>()
  const store = { getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => data.set(key, value) }
  assert.deepEqual(loadLibrary(store), emptyLibrary())
  saveLibrary(store, fixture())
  assert.deepEqual(loadLibrary(store), fixture())
  const imported = decodeLibrary(encodeLibrary(loadLibrary(store)))
  assert.deepEqual(mergeLibrary(emptyLibrary(), imported), fixture())
  assert.deepEqual(mergeLibrary(fixture(), imported), fixture())
})

test('invalid backups, malformed game states and bad pairings are rejected', () => {
  assert.throws(() => decodeLibrary('{'))
  for (const invalid of [
    { ...fixture(), version: 2 },
    { ...fixture(), activeId: 'missing' },
    { ...fixture(), games: [fixture().games[0], fixture().games[0]] },
    { ...fixture(), games: [{ ...fixture().games[0], ended: true }] },
    { ...fixture(), games: [{ ...fixture().games[0], planned: 0 }] },
  ]) assert.throws(() => decodeLibrary(JSON.stringify(invalid)))
  const data = fixture()
  data.games[0].draft!.hands[1].pairs[0].nigiri = 15
  assert.throws(() => decodeLibrary(encodeLibrary(data)))
})
