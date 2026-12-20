import assert from 'node:assert/strict'
import test from 'node:test'
import { addCard, beginRound, completeRound, endGame, newGame, pairCard, removeCard, validPairs } from '../src/game.ts'
import type { Hand, Kind, Round } from '../src/game.ts'
import { makiPoints, puddingPoints, scoreGame, scoreHand, scoreRound, standings } from '../src/scoring.ts'

const hand = (...kinds: Kind[]): Hand => kinds.reduce(addCard, { cards: [], pairs: [] })
const copies = (kind: Kind, count: number) => hand(...Array<Kind>(count).fill(kind))
const round = (...hands: Hand[]): Round => ({ hands })

test('complete and incomplete sets; dumplings cap at five', () => {
  for (const [kind, category, expected] of [
    ['tempura', 'Tempura', [0, 0, 5, 5, 10]],
    ['sashimi', 'Sashimi', [0, 0, 0, 10, 10, 10, 20]],
    ['dumpling', 'Dumplings', [0, 1, 3, 6, 10, 15, 15]],
  ] as const) {
    expected.forEach((score, count) => assert.equal(scoreHand(copies(kind, count)).points[category], score))
  }
  assert.equal(scoreRound(round(hand('chopsticks', 'pudding', 'wasabi')))[0].total, 0)
})

test('each Nigiri type scores normally or triples when paired; Wasabi never pairs itself', () => {
  for (const [kind, points] of [['egg', 1], ['salmon', 2], ['squid', 3]] as const) {
    const raw = hand('wasabi', kind)
    assert.equal(scoreRound(round(raw))[0].total, points)
    assert.equal(scoreRound(round(pairCard(raw, 1, 2)))[0].total, points * 3)
  }
})

test('Wasabi pairing is one-to-one, changeable, optional, and cleaned up on removal', () => {
  const paired = pairCard(pairCard(hand('wasabi', 'wasabi', 'egg', 'squid', 'salmon'), 1, 3), 2, 4)
  assert.equal(scoreRound(round(paired))[0].total, 14)
  assert.equal(pairCard(paired, 1, 4), paired)
  assert.equal(pairCard(paired, 1, 1), paired)
  assert.equal(pairCard(paired, 1, 100), paired)
  assert.equal(pairCard(paired, 3, 5), paired)
  assert.equal(scoreRound(round(pairCard(paired, 1, 5)))[0].total, 16)
  assert.equal(scoreRound(round(pairCard(paired, 1)))[0].total, 12)
  assert.deepEqual(removeCard(paired, 4).pairs, [{ wasabi: 1, nigiri: 3 }])
  const malformed = { ...paired, pairs: [...paired.pairs, { wasabi: 1, nigiri: 5 }] }
  assert.equal(validPairs(malformed), false)
  assert.throws(() => scoreHand(malformed), /Wasabi/)
})

test('Maki ranks distinct positive icon totals and truncates ties', () => {
  assert.deepEqual(scoreRound(round(hand('maki3', 'maki2'), hand('maki1', 'maki1'), hand('maki1')))
    .map(score => [score.maki, score.total]), [[5, 6], [2, 3], [1, 0]])
  assert.deepEqual(makiPoints([5, 5, 3, 0]), [3, 3, 0, 0])
  assert.deepEqual(makiPoints([5, 3, 3, 0]), [6, 1, 1, 0])
  assert.deepEqual(makiPoints([5, 3, 3, 3, 3]), [6, 0, 0, 0, 0])
  assert.deepEqual(makiPoints([0, 5]), [0, 6])
  assert.deepEqual(makiPoints([0, 0]), [0, 0])
})

test('Pudding scoring for two through five players', () => {
  assert.deepEqual(puddingPoints([0, 1]), [0, 6])
  assert.deepEqual(puddingPoints([0, 2, 1]), [-6, 6, 0])
  assert.deepEqual(puddingPoints([1, 1, 0, 0]), [3, 3, -3, -3])
  assert.deepEqual(puddingPoints([2, 0, 0, 0, 0]), [6, -1, -1, -1, -1])
  assert.deepEqual(puddingPoints([1, 1, 1, 1, 1]), [0, 0, 0, 0, 0])
})

test('Andy, Sarah, Jessie aggregation example and pudding tiebreakers', () => {
  const results = standings([[24, 19, 12], [17, 20, 11], [14, 19, 14]], [1, 0, 2], true)
  assert.deepEqual(results.map(row => [row.player, row.total]), [[0, 55], [1, 52], [2, 43]])
  assert.deepEqual(results[0].cumulative, [0, 24, 41, 55])
  assert.deepEqual(standings([[16, 10]], [0, 1], true).map(row => row.player), [1, 0])
  assert.deepEqual(standings([[10, 10]], [1, 1], true).map(row => row.rank), [1, 1])
  assert.deepEqual(standings([[10, 10]], [0, 2], false).map(row => row.rank), [1, 1])
})

test('early end, extra rounds, and scoring edits to completed games', () => {
  let game = newGame('game-a', new Date().toISOString(), ['A', 'B'], 1)
  assert.equal(endGame(game), game)
  const invalid = round({ ...hand('egg'), pairs: [{ wasabi: 1, nigiri: 1 }] }, hand())
  assert.equal(completeRound(game, invalid), game)
  game = completeRound(game, round(hand('maki3', 'pudding'), hand('maki1')))
  assert.deepEqual(scoreGame(game).rows.map(row => row.total), [6, 3])
  const started = beginRound(game)
  assert.equal(started.planned, 2)
  assert.ok(started.draft)
  const ended = endGame(started)
  assert.equal(beginRound(ended), ended)
  assert.deepEqual(scoreGame(ended).rows.map(row => row.total), [12, 3])
  const edited = completeRound(ended, round(hand('maki1'), hand('maki3', 'pudding')), 0)
  assert.deepEqual(scoreGame(edited).rows.map(row => [row.player, row.total]), [[1, 12], [0, 3]])
  game = completeRound({ ...edited, ended: false }, round(hand('squid'), hand('dumpling')))
  assert.deepEqual(scoreGame(game).rows.map(row => row.cumulative), [[0, 6, 7], [0, 3, 6]])
})
