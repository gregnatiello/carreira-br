import { CLUBS, Club } from '../data/clubs'
import events from '../data/events.json'

export const POS: Record<string, [number, number]> = { 'Goleiro': [0, 0], 'Zagueiro central': [.06, .03], 'Lateral-direito': [.05, .18], 'Lateral-esquerdo': [.05, .18], 'Volante': [.07, .1], 'Meio-campista': [.14, .22], 'Meia-atacante': [.25, .3], 'Ponta-direita': [.3, .27], 'Ponta-esquerda': [.3, .27], 'Centroavante': [.52, .14] }
export const GOALS = ['Ser o melhor do mundo', 'Jogar uma Copa do Mundo', 'Jogar pela Seleção', 'Ir para a Europa']
export type Offer = { club: Club; salary: number; chance: number }
export type Season = { year: number; age: number; club: string; ov: number; games: number; starts: number; mins: number; goals: number; assists: number; clean: number; saves: number; tackles: number; headedGoals: number; yellowCards: number; redCards: number; rating: number; notes: string[] }
export type Player = { name: string; nick: string; state: string; foot: string; number: number; pos: string; goal: string; mode: number }
export type Career = Player & { seed: number; age: number; year: number; ov: number; peak: number; pot: number; fis: number; moral: number; disc: number; pop: number; elenco: number; tec: number; money: number; club?: Club; salary: number; topSalary: number; contract: number; seasons: Season[]; caps: number; cups: number; europe: boolean; titles: string[]; moves: number; offers: Offer[]; phase: 'offers' | 'event' | 'market' | 'post' | 'end'; ev: string; used: string[]; post?: string; decisionChance: number; lastDecision?: 'good' | 'bad'; lastDecisionSeasons?: number; abandoned?: boolean; canRenew?: boolean }

export function rnd(c: { seed: number }) {
  let t = (c.seed = (c.seed + 0x6D2B79F5) | 0)
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const clamp = (v: number, a = 0, b = 100) => Math.max(a, Math.min(b, v))
const int = (c: Career, a: number, b: number) => a + Math.floor(rnd(c) * (b - a + 1))

function makeOffers(c: Career, first = false): Offer[] {
  const target = c.ov + (first ? 18 : 6)
  return CLUBS.filter(k => k.n !== c.club?.n && (!k.eu || (!first && c.ov >= k.p - 13)))
    .map(k => ({ k, s: Math.abs(k.p - target) + rnd(c) * 18 }))
    .sort((a, b) => a.s - b.s).slice(0, 3)
    .map(({ k }) => ({ club: k, chance: Math.round(clamp(60 + (c.ov - k.p + 12) * 3, 10, 95)), salary: first ? int(c, 2, 8) * 1000 : Math.round(Math.pow(1.13, c.ov - 50) * (k.eu ? 3 : 1) * 8) * 1000 }))
}

export function newCareer(p: Player, seed = Date.now() | 0): Career {
  const c: Career = { ...p, seed, age: 16, year: 2027, ov: 50, peak: 50, pot: 0, fis: 90, moral: 70, disc: 70, pop: 10, elenco: 60, tec: 0, money: 0, salary: 0, topSalary: 0, contract: 0, seasons: [], caps: 0, cups: 0, europe: false, titles: [], moves: 0, offers: [], phase: 'offers', ev: '', used: [], decisionChance: 70, canRenew: true }
  c.ov = c.peak = int(c, 48, 53)
  c.pot = int(c, 68, 86) + (rnd(c) < .25 ? int(c, 6, 12) : 0)
  c.offers = makeOffers(c, true)
  return c
}

function nextEvent(c: Career) {
  const ok = events.filter((e: any) => c.age >= (e.min ?? 0) && c.pop >= (e.pop ?? 0))
  let pool = ok.filter(e => !c.used.includes(e.id))
  if (!pool.length) { c.used = []; pool = ok }
  c.ev = pool[int(c, 0, pool.length - 1)].id
  c.used.push(c.ev)
  c.phase = 'event'
}

export function sign(old: Career, o: Offer | null): Career {
  const c = structuredClone(old)
  if (o) { if (c.club) c.moves++; c.club = o.club; c.salary = o.salary; c.contract = 3; c.europe ||= !!o.club.eu }
  else if (c.contract <= 0) { c.contract = 2; c.salary = Math.round(c.salary * 1.2) }
  c.topSalary = Math.max(c.topSalary, c.salary)
  nextEvent(c)
  return c
}
export function resumeEarlyCareer(old: Career): Career {
  const c = structuredClone(old)
  if ((c.phase !== 'post' && c.phase !== 'end') || c.age >= 36 || c.abandoned) return c
  c.phase = 'market'
  c.canRenew = rnd(c) < .55
  c.offers = makeOffers(c)
  delete c.post
  return c
}
export const canStay = (c: Career) => c.contract > 0 || c.ov >= c.club!.p - 14

function season(c: Career) {
  const club = c.club!, notes: string[] = []
  const share = clamp(.55 + (c.ov - club.p + 10) * .03 + (c.disc - 60) * .004, .08, .95)
  const hurt = rnd(c) < .08 + (100 - c.fis) * .004
  if (hurt) notes.push('Lesão séria')
  const games = Math.round(46 * share * (hurt ? .5 : 1) * (.7 + c.fis * .003))
  const starts = Math.round(games * share)
  const rating = +clamp(6.3 + (c.ov - club.p + 10) * .05 + (c.moral - 60) * .012 + (c.elenco - 60) * .005 + rnd(c) * 1.4 - .7, 4, 9.5).toFixed(1)
  const prod = games * Math.pow(c.ov / 72, 2) * (rating / 6.8) * (.7 + rnd(c) * .6)
  const posKey = c.pos === 'Zagueiro'
    ? 'Zagueiro central'
    : c.pos === 'Lateral esquerdo' || c.pos === 'Lateral-esquerdo'
      ? 'Lateral-esquerdo'
      : c.pos === 'Lateral direito' || c.pos === 'Lateral-direito'
        ? 'Lateral-direito'
        : c.pos
  const [g, a] = POS[posKey] ?? POS['Meio-campista']
  const isKeeper = c.pos === 'Goleiro'
  const isLeftBack = c.pos === 'Lateral esquerdo' || c.pos === 'Lateral-esquerdo'
  const isRightBack = c.pos === 'Lateral direito' || c.pos === 'Lateral-direito'
  const isFullBack = isLeftBack || isRightBack
  const isCenterBack = c.pos === 'Zagueiro' || c.pos === 'Zagueiro central'
  const isDefensiveMid = c.pos === 'Volante'
  const clean = isKeeper ? Math.round(games * .32 * rating / 6.8) : 0
  const saves = isKeeper ? Math.round(games * (2 + rnd(c) * 4) * rating / 7) : 0
  const tackles = isFullBack || isCenterBack || isDefensiveMid
    ? Math.round(games * (isCenterBack ? 3.2 : isDefensiveMid ? 4.1 : 2.4) * (.7 + rnd(c) * .6))
    : 0
  const headedGoals = isCenterBack ? Math.round(games * (.018 + rnd(c) * .025) * c.ov / 70) : 0
  const yellowCards = isFullBack || isCenterBack || isDefensiveMid
    ? Math.max(0, Math.round(games * (isDefensiveMid ? .11 : isCenterBack ? .09 : .07) + (rnd(c) - .5) * 3))
    : 0
  const redCards = isFullBack || isCenterBack || isDefensiveMid
    ? (rnd(c) < .025 ? 1 : 0)
    : 0
  if (rnd(c) < (club.p - 60) / 90 * share) { const t = `${club.eu ? 'Liga nacional' : rnd(c) < .5 ? 'Estadual' : 'Brasileirão'} ${c.year} (${club.n})`; c.titles.push(t); notes.push('Campeão!') }
  if (c.ov >= 76 && rating >= 6.6) {
    c.caps += int(c, 2, 9); notes.push('Convocado para a Seleção')
    if ((c.year - 2030) % 4 === 0) { c.cups++; notes.push('Jogou a Copa do Mundo'); if (rnd(c) < .2) c.titles.push(`Copa do Mundo ${c.year}`) }
  }
  if (c.ov >= 87 && rating >= 7.5 && club.eu && rnd(c) < .6) { c.titles.push(`Melhor do Mundo ${c.year}`); notes.push('MELHOR DO MUNDO') }
  c.seasons.push({
    year: c.year,
    age: c.age,
    club: club.n,
    ov: c.ov,
    games,
    starts,
    mins: starts * 85 + (games - starts) * 22,
    goals: Math.round(prod * g) + headedGoals,
    assists: isFullBack ? Math.round(prod * Math.max(a, .22)) : Math.round(prod * a),
    clean,
    saves,
    tackles,
    headedGoals,
    yellowCards,
    redCards,
    rating,
    notes,
  })
  const age = c.age - (c.pos === 'Goleiro' ? 3 : 0)
  let d = age <= 21 ? int(c, 2, 7) * (.5 + share * .6) : age <= 27 ? int(c, -1, 4) : age <= 30 ? int(c, -2, 1) : -int(c, 1, 4)
  if (d > 0) d = Math.min(d + c.tec, Math.max(0, c.pot - c.ov))
  if (hurt) d -= int(c, 0, 3)
  if (isKeeper) d += clean >= games * .3 ? 2 : clean >= games * .18 ? 1 : -1
  if (isFullBack) d += Math.round(prod * a) >= 5 ? 2 : -1
  if (isCenterBack) d += tackles >= games * 2.5 ? 2 : -1
  if (isDefensiveMid) d += tackles >= games * 3 ? 2 : yellowCards > games * .12 ? -2 : 1
  if (redCards > 0) d -= 3
  c.ov = Math.round(clamp(c.ov + d, 40, 99)); c.peak = Math.max(c.peak, c.ov)
  c.pop = clamp(c.pop + (rating - 6.5) * 6 + (club.p - 70) * .1)
  c.money += c.salary * 13; c.tec = 0
  c.fis = clamp(c.fis + (hurt ? -5 : 10) - Math.max(0, c.age - 30), 30, 100)
  c.moral = clamp(c.moral + (share > .5 ? 4 : -10))
  c.age++; c.year++; c.contract--
}

export function choose(old: Career, option: number, success = true): Career {
  const c: any = structuredClone(old)
  const previousSeasonCount = c.seasons.length
  const e: any = events.find(x => x.id === c.ev)
  for (const [k, v] of Object.entries(e.o[option][1])) {
    const amount = success ? (v as number) : Math.round((v as number) * -0.5)
    c[k] = k === 'money' || k === 'tec' ? c[k] + amount : clamp(c[k] + amount)
  }
  if (!success) {
    c.fis = clamp(c.fis - 6)
    c.moral = clamp(c.moral - 5)
  }
  c.decisionChance = success
    ? clamp((c.decisionChance ?? 70) + 10, 70, 100)
    : clamp((c.decisionChance ?? 70) - 10, 30, 100)
  c.lastDecision = success ? 'good' : 'bad'
  c.fis = clamp(c.fis + 6)
  for (let i = 0; i < 2; i++) {
    season(c)
    c.lastDecisionSeasons = c.seasons.length - previousSeasonCount
    if (c.age >= 36) { c.phase = 'post'; return c }
  }
  c.canRenew = rnd(c) < .55
  c.offers = makeOffers(c); c.phase = 'market'
  return c
}

export const posts = (c: Career) => [
  ['Várzea', true, 'De volta ao campo de terra, virou lenda do bairro.'],
  ['Influenciador', c.pop >= 40, 'Trocou a chuteira pela câmera e agora quer conquistar a internet.'],
  ['Reality show', c.pop >= 60, 'Saiu do gramado para o horário nobre, com direito a polêmica.'],
  ['Liga de entretenimento', c.europe || c.pop >= 70, 'O craque virou atração: casa cheia e drible liberado.'],
  ['Comentarista', c.pop >= 30, 'Agora é ele quem chama os outros de enganador.'],
  ['Treinador', c.disc >= 65, 'De ídolo dos gramados à prancheta: começa outra história.'],
  ['Dirigente', c.elenco >= 70, 'Levou a liderança do vestiário para os bastidores.'],
].filter(p => p[1]) as [string, boolean, string][]

export function category(c: Career) {
  const best = c.titles.some(t => t.startsWith('Melhor'))
  return best ? 'Lenda' : c.peak >= 85 ? 'Craque' : c.pot >= 85 && c.peak < 78 ? (c.disc < 50 ? 'Talento desperdiçado' : 'Promessa não realizada') : c.elenco >= 90 ? 'Rei da resenha' : c.pop >= 75 ? 'Ídolo' : c.peak >= 76 ? 'Jogador de sucesso' : 'Operário da bola'
}

export function decisionWeights(options: any[]): number[] {
  if (!options.length) return []
  const nets = options.map((option) => Object.entries(option[1] as Record<string, number>).reduce((total, [key, value]) => {
    if (key === 'money') return total + (value > 0 ? 2 : -2)
    return total + (value > 0 ? 1 : -1)
  }, 0))
  const count = nets.length
  if (count === 1) return [100]
  const ranked = nets.map((net, index) => ({ net, index })).sort((a, b) => b.net - a.net)
  const weights = Array(count).fill(0)
  if (count === 2) {
    if (ranked[0].net === ranked[1].net) return [50, 50]
    if (ranked[0].net >= 2 && ranked[1].net <= 0) {
      weights[ranked[0].index] = 100
    } else {
      weights[ranked[0].index] = 90
      weights[ranked[1].index] = 10
    }
  } else {
    if (ranked[0].net === ranked[1].net && ranked[1].net === ranked[2].net) return [34, 33, 33]
    weights[ranked[0].index] = ranked[0].net >= 2 && ranked[1].net <= 0 ? 80 : 70
    weights[ranked[1].index] = ranked[0].net >= 2 && ranked[1].net <= 0 ? 10 : 20
    weights[ranked[2].index] = 100 - weights[ranked[0].index] - weights[ranked[1].index]
  }
  return weights
}

export function careerScore(c: Career) {
  const games = c.seasons.reduce((total, season) => total + season.games, 0)
  const goals = c.seasons.reduce((total, season) => total + season.goals, 0)
  const rating = c.seasons.length
    ? c.seasons.reduce((total, season) => total + season.rating, 0) / c.seasons.length
    : 0
  let score = 0
  score += clamp((c.peak - 50) / 49) * 20
  score += clamp((rating - 6) / 2.5) * 12
  score += clamp(games / 1000) * 12
  score += clamp(goals / 300) * 8
  score += clamp(c.titles.length / 8) * 10
  score += clamp(c.caps / 80) * 14
  score += clamp(c.cups / 3) * 8
  score += clamp(c.seasons.length / 13) * 8
  if (c.europe) score += 8
  if (c.abandoned) score -= 22
  return clamp(Math.round(score), 0, 100)
}
export const marks = (c: Career) => [c.titles.some(t => t.startsWith('Melhor')), c.cups > 0, c.caps > 0, c.europe]
export const achieved = (c: Career) => marks(c)[GOALS.indexOf(c.goal)]
