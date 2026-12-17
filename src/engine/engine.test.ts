import { expect, test } from 'vitest'
import { careerScore, choose, decisionWeights, newCareer, sign } from './engine'
const p = { name: 'Teste', nick: 'T', state: 'SP', foot: 'Direito', number: 9, pos: 'Centroavante', goal: 'Ir para a Europa', mode: 1 }
function play(seed: number) {
  let c = newCareer(p, seed)
  c = sign(c, c.offers[0])
  for (let i = 0; i < 40 && c.phase !== 'post'; i++) c = c.phase === 'event' ? choose(c, 0) : sign(c, c.offers[0])
  return c
}
test('mesma seed gera mesma carreira', () => expect(play(7)).toEqual(play(7)))
test('carreira termina em aposentadoria', () => { const c = play(3); expect(c.phase).toBe('post'); expect(c.age).toBeLessThanOrEqual(39) })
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
  const normal = careerScore(c)
  c.abandoned = true
  expect(careerScore(c)).toBeLessThan(normal)
})
