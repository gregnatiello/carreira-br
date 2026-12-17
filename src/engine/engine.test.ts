import { expect, test } from 'vitest'
import { careerScore, choose, decisionWeights, newCareer, resumeEarlyCareer, sign } from './engine'
const p = { name: 'Teste', nick: 'T', state: 'SP', foot: 'Direito', number: 9, pos: 'Centroavante', goal: 'Ir para a Europa', mode: 1 }
function play(seed: number) {
  let c = newCareer(p, seed)
  c = sign(c, c.offers[0])
  for (let i = 0; i < 40 && c.phase !== 'post'; i++) c = c.phase === 'event' ? choose(c, 0) : sign(c, c.offers[0])
  return c
}
test('mesma seed gera mesma carreira', () => expect(play(7)).toEqual(play(7)))
test('carreira segue ate os 36 anos antes da aposentadoria', () => {
  const c = play(3)
  expect(c.phase).toBe('post')
  expect(c.age).toBe(36)
  expect(c.seasons).toHaveLength(20)
  expect(c.lastDecisionSeasons).toBe(2)
})
test('sementes diferentes mantem a carreira ate os 36 anos', () => {
  for (let seed = 1; seed <= 10; seed++) {
    const c = play(seed)
    expect(c.phase).toBe('post')
    expect(c.age).toBe(36)
    expect(c.seasons).toHaveLength(20)
  }
})
test('carreiras antigas encerradas antes dos 36 voltam para a janela de propostas', () => {
  const c = newCareer(p, 7)
  const signed = sign(c, c.offers[0])
  signed.phase = 'post'
  signed.age = 29
  const resumed = resumeEarlyCareer(signed)
  expect(resumed.phase).toBe('market')
  expect(resumed.age).toBe(29)
  expect(resumed.offers).toHaveLength(3)
  signed.phase = 'end'
  expect(resumeEarlyCareer(signed).phase).toBe('market')
})
test('decisao assertiva aumenta a chance ate 100%', () => {
  let c = newCareer(p, 7)
  c = sign(c, c.offers[0])
  c = choose(c, 0, true)
  expect(c.decisionChance).toBe(80)
  c = choose(c, 0, true)
  expect(c.decisionChance).toBe(90)
  c = choose(c, 0, true)
  expect(c.decisionChance).toBe(100)
})
test('decisao ruim reduz a chance sem cair abaixo de 30%', () => {
  let c = newCareer(p, 7)
  c = sign(c, c.offers[0])
  for (let i = 0; i < 8; i++) c = choose(c, 0, false)
  expect(c.decisionChance).toBe(30)
})
test('pesos das decisoes somam 100%', () => {
  expect(decisionWeights([['Excelente', { moral: 10, disc: 10 }], ['Risco', { moral: -10 }]])).toEqual([100, 0])
  expect(decisionWeights([['Boa', { moral: 5 }], ['Ruim', { moral: -5 }]]).reduce((a, b) => a + b, 0)).toBe(100)
  expect(decisionWeights([['A', { moral: 5 }], ['B', { disc: 2 }], ['C', { moral: -5 }]]).reduce((a, b) => a + b, 0)).toBe(100)
})
test('abandono reduz a nota da carreira', () => {
  let c = newCareer(p, 7)
  c = sign(c, c.offers[0])
  c.peak = 70
  const normal = careerScore(c)
  c.abandoned = true
  expect(careerScore(c)).toBeLessThan(normal)
})
test('nota perfeita exige carreira de elite com selecao e experiencia europeia', () => {
  const c = newCareer(p, 7)
  c.peak = 99
  c.seasons = Array.from({ length: 13 }, (_, i) => ({
    year: 2027 + i,
    age: 16 + i,
    club: 'Clube de elite',
    ov: 99,
    games: 100,
    starts: 100,
    mins: 8500,
    goals: 30,
    assists: 10,
    clean: 0,
    saves: 0,
    tackles: 0,
    headedGoals: 0,
    yellowCards: 0,
    redCards: 0,
    rating: 8.5,
    notes: [],
  }))
  c.caps = 80
  c.cups = 3
  c.europe = true
  c.titles = Array.from({ length: 8 }, (_, i) => `Título ${i + 1}`)

  expect(careerScore(c)).toBe(100)
  c.caps = 0
  expect(careerScore(c)).toBeLessThan(100)
  c.caps = 80
  c.europe = false
  expect(careerScore(c)).toBeLessThan(100)
})
