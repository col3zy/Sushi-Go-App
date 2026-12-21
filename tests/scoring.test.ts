import assert from 'node:assert/strict'
import test from 'node:test'
import { addCard, beginRound, completeRound, endGame, newGame, pairCard, removeCard, validPairs } from '../src/game.ts'
import type { Hand, Kind, Round } from '../src/game.ts'
import { cardInsights, makiPoints, puddingPoints, scoreGame, scoreHand, scoreRound, standings } from '../src/scoring.ts'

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

test('card insights aggregate completed rounds without pooling sets or including the draft', () => {
  const game = {
    ...newGame('insights', '', ['A', 'B'], 3),
    rounds: [
      round(hand('tempura', 'sashimi', 'dumpling', 'dumpling', 'pudding'), hand()),
      round(hand('tempura', 'sashimi', 'dumpling', 'pudding'), hand()),
    ],
    draft: round(copies('squid', 5), hand()),
    ended: true,
  }
  const [stats] = cardInsights(game)
  assert.equal(stats.totalCards, 9)
  assert.equal(stats.counts.squid, 0)
  assert.deepEqual(stats.favourites, ['dumpling'])
  const entry = (label: string) => stats.entries.find(row => row.label === label)!
  assert.deepEqual(entry('Tempura'), { label: 'Tempura', count: 2, points: 0, average: 0 })
  assert.equal(entry('Sashimi').points, 0)
  assert.equal(entry('Dumpling').average, 4 / 3)
  assert.equal(entry('Pudding').average, 3)
  assert.deepEqual(stats.mostImpactful.map(row => row.label), ['Pudding'])
  assert.deepEqual(stats.leastImpactful.map(row => row.label), ['Tempura', 'Sashimi'])
})

test('card insight attribution preserves final totals and uses all Wasabi and Maki cards as denominators', () => {
  const game = {
    ...newGame('attribution', '', ['A', 'B', 'C'], 1),
    rounds: [round(
      pairCard(hand('wasabi', 'squid', 'wasabi', 'maki1', 'maki3', 'pudding', 'pudding'), 1, 2),
      hand('maki2', 'pudding'),
      hand('chopsticks'),
    )],
    ended: true,
  }
  const stats = cardInsights(game)
  const entry = (player: number, label: string) => stats[player].entries.find(row => row.label === label)!
  assert.equal(entry(0, 'Squid Nigiri').points, 3)
  assert.deepEqual(entry(0, 'Wasabi'), { label: 'Wasabi', count: 2, points: 6, average: 3 })
  assert.deepEqual(entry(0, 'Maki rolls'), { label: 'Maki rolls', count: 2, points: 6, average: 3 })
  assert.equal(stats[0].counts.maki1, 1)
  assert.equal(stats[0].counts.maki2, 0)
  assert.equal(stats[0].counts.maki3, 1)
  assert.deepEqual(stats[0].favourites, ['wasabi', 'pudding'])
  assert.deepEqual(stats[0].mostImpactful.map(row => [row.label, row.comparisonAverage]), [['Pudding', 6]])
  assert.deepEqual(entry(2, 'Pudding'), { label: 'Pudding', count: 0, points: -6, average: null })
  assert.deepEqual(stats[2].mostImpactful, [])
  assert.deepEqual(stats[2].leastImpactful, [])
  assert.deepEqual(stats[2].favourites, ['chopsticks'])
  assert.deepEqual(entry(2, 'Chopsticks'), { label: 'Chopsticks', count: 1, points: 0, average: 0 })
  for (const row of scoreGame(game).rows) {
    assert.equal(stats[row.player].entries.reduce((sum, item) => sum + item.points, 0), row.total)
  }
})

test('Chopsticks never participates in impact highlights, including zero-point ties', () => {
  const game = {
    ...newGame('chopsticks-impact', '', ['A', 'B'], 1),
    rounds: [round(hand('chopsticks', 'squid'), hand('chopsticks', 'tempura', 'wasabi'))],
    ended: true,
  }
  const [first, second] = cardInsights(game)
  assert.deepEqual(first.mostImpactful.map(entry => entry.label), ['Squid Nigiri'])
  assert.deepEqual(first.leastImpactful.map(entry => entry.label), ['Squid Nigiri'])
  assert.deepEqual(second.mostImpactful.map(entry => entry.label), ['Tempura', 'Wasabi'])
  assert.deepEqual(second.leastImpactful.map(entry => entry.label), ['Tempura', 'Wasabi'])
})

test('card insights handle empty collections, negative pudding averages, and edited saved games', () => {
  const game = {
    ...newGame('edited-insights', '', ['A', 'B', 'C'], 1),
    rounds: [round(hand('pudding', 'egg'), copies('pudding', 2), copies('pudding', 2))],
    ended: true,
  }
  const [before] = cardInsights(game)
  assert.deepEqual(before.leastImpactful.map(row => [row.label, row.comparisonAverage]), [['Pudding', 0]])
  assert.equal(before.entries.find(entry => entry.label === 'Pudding')!.average, -6)
  const edited = completeRound(game, round(hand(), hand('squid'), hand('squid')), 0)
  const [after] = cardInsights(edited)
  assert.equal(after.totalCards, 0)
  assert.deepEqual(after.favourites, [])
  assert.deepEqual(after.mostImpactful, [])
  assert.deepEqual(after.leastImpactful, [])
  assert.ok(after.entries.every(entry => entry.average === null && entry.points === 0))
  assert.ok(cardInsights({ ...game, ended: false })[0].entries.find(entry => entry.label === 'Pudding')!.points === 0)
})

test('pudding impact adds its baseline once before dividing, without changing actual card points', () => {
  for (const [counts, actual, normalized] of [
    [[1, 2, 3], [-6, 0, 6], [0, 3, 4]],
    [[1, 1, 1], [0, 0, 0], [6, 6, 6]],
    [[1, 2], [0, 6], [6, 6]],
    [[1, 1, 2, 2], [-3, -3, 3, 3], [3, 3, 4.5, 4.5]],
  ] as const) {
    const game = {
      ...newGame('normalized', '', counts.map((_, i) => `Player ${i}`), 1),
      rounds: [round(...counts.map(count => copies('pudding', count)))],
      ended: true,
    }
    const stats = cardInsights(game)
    stats.forEach((player, i) => {
      const pudding = player.entries.find(entry => entry.label === 'Pudding')!
      assert.equal(pudding.points, actual[i])
      assert.equal(pudding.average, actual[i] / counts[i])
      assert.equal(player.mostImpactful[0].comparisonAverage, normalized[i])
      assert.equal(player.mostImpactful[0].normalized, true)
      assert.equal(scoreGame(game).rows.find(row => row.player === i)!.total, actual[i])
    })
  }
})
