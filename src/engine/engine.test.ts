import { expect, test } from 'vitest'
import { choose, newCareer, sign } from './engine'
const p = { name: 'Teste', nick: 'T', state: 'SP', foot: 'Direito', number: 9, pos: 'Centroavante', goal: 'Ir para a Europa', mode: 1 }
function play(seed: number) {
  let c = newCareer(p, seed)
  c = sign(c, c.offers[0])
  for (let i = 0; i < 40 && c.phase !== 'post'; i++) c = c.phase === 'event' ? choose(c, 0) : sign(c, c.offers[0])
  return c
}
test('mesma seed gera mesma carreira', () => expect(play(7)).toEqual(play(7)))
test('carreira termina em aposentadoria', () => { const c = play(3); expect(c.phase).toBe('post'); expect(c.age).toBeLessThanOrEqual(39) })
