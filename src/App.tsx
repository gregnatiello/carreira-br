import { useEffect, useRef, useState } from 'react'
import events from './data/events.json'
import Crest from './components/Crest'
import Pitch from './components/Pitch'
import { Career, GOALS, achieved, marks, canStay, category, careerScore, choose, decisionWeights, newCareer, posts, resumeEarlyCareer, sign } from './engine/engine'

const load = (k: string, d: any) => {
  try {
    const saved = JSON.parse(localStorage.getItem(k)!)
    if (k === 'cbr2' && (saved?.phase === 'post' || saved?.phase === 'end') && saved.age < 36 && !saved.abandoned) return resumeEarlyCareer(saved)
    return saved ?? d
  } catch { return d }
}
const FX: Record<string, string> = { fis: 'Forma', moral: 'Moral', disc: 'Disciplina', pop: 'Fama', elenco: 'Elenco', tec: 'Evolução', money: 'Dinheiro' }
const brl = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
const positionProfiles: Record<string, { title: string; traits: string; accent: string }> = {
  Goleiro: { title: 'Último defensor', traits: 'Defesas · Jogos sem sofrer gol · Reflexos', accent: '#e6b84a' },
  Zagueiro: { title: 'Baluarte da defesa', traits: 'Desarmes · Gols de cabeça · Disciplina', accent: '#df6b4f' },
  'Zagueiro central': { title: 'Baluarte da defesa', traits: 'Desarmes · Gols de cabeça · Disciplina', accent: '#df6b4f' },
  Volante: { title: 'Motor do meio-campo', traits: 'Desarmes · Passe · Cartões disciplinares', accent: '#55a6d9' },
  'Meio-campista': { title: 'Cérebro do time', traits: 'Assistências · Visão · Controle', accent: '#58c98c' },
  'Meia-atacante': { title: 'Meia criativo', traits: 'Assistências · Finalização · Passes', accent: '#a78bfa' },
  'Lateral esquerdo': { title: 'Apoio pela esquerda', traits: 'Cruzamentos · Assistências · Desarmes', accent: '#60b8e8' },
  'Lateral direito': { title: 'Apoio pela direita', traits: 'Cruzamentos · Assistências · Desarmes', accent: '#60b8e8' },
  'Lateral-esquerdo': { title: 'Apoio pela esquerda', traits: 'Cruzamentos · Assistências · Desarmes', accent: '#60b8e8' },
  'Lateral-direito': { title: 'Apoio pela direita', traits: 'Cruzamentos · Assistências · Desarmes', accent: '#60b8e8' },
  'Ponta esquerda': { title: 'Velocidade externa', traits: 'Drible · Assistências · Finalização', accent: '#b8d64a' },
  'Ponta direita': { title: 'Velocidade externa', traits: 'Drible · Assistências · Finalização', accent: '#b8d64a' },
  Centroavante: { title: 'Finalizador', traits: 'Gols · Cabeceio · Movimentação', accent: '#ef9b32' },
}

export default function App() {
  const [c, setC] = useState<Career | null>(() => load('cbr2', null))
  const [history, setHistory] = useState<string[]>(() => load('cbr-hist', []))
  const [goal, setGoal] = useState('')
  const [started, setStarted] = useState(false)
  const [f, setF] = useState({ name: '', nick: '', state: 'SP', foot: 'Direito', number: 10, pos: 'Centroavante', mode: 1 })
  const [party, setParty] = useState<number[]>([])
  const [news, setNews] = useState('')
  const [decisionResult, setDecisionResult] = useState<{ success: boolean; chance: number } | null>(null)
  const [decisionRolling, setDecisionRolling] = useState(false)
  const [rollingChoice, setRollingChoice] = useState<number | null>(null)
  const postCareerRef = useRef<HTMLElement | null>(null)
  useEffect(() => { try { localStorage.setItem('cbr2', JSON.stringify(c)); localStorage.setItem('cbr-hist', JSON.stringify(history)) } catch {} }, [c, history])
  useEffect(() => {
    if (c?.phase === 'post' || c?.phase === 'end') postCareerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [c?.phase])
  const set = (k: string, v: any) => setF({ ...f, [k]: v })
  const reset = () => { setC(null); setGoal(''); setStarted(false); setNews(''); setDecisionResult(null) }
  const abandon = () => {
    if (!c) return
    const abandoned = { ...c, phase: 'end' as const, post: 'Abandonou a carreira antes do adeus oficial.', abandoned: true }
    setC(abandoned)
    setHistory([`${c.name}: ${category(c)}, pico ${c.peak}, carreira abandonada`, ...history])
  }
  const advance = (n: Career) => {
    const before = c ? marks(c) : []
    setParty(marks(n).flatMap((v, i) => v && !before[i] ? [i] : []))
    setC(n)
  }
  const decide = (i: number) => {
    if (decisionRolling) return
    const weights = decisionWeights(e!.o)
    const chance = weights[i] ?? 0
    setDecisionRolling(true)
    setRollingChoice(i)
    window.setTimeout(() => {
      const success = Math.random() * 100 < chance
      const n = choose(c!, i, success), s = n.seasons.slice(c!.seasons.length)
      setDecisionResult({ success, chance: n.decisionChance })
      setNews(success
        ? `Decisão boa: você jogou ${s.length} temporada(s) e somou ${s.reduce((t, x) => t + x.goals, 0)} gols com ${s.reduce((t, x) => t + x.assists, 0)} assistências. Overall de ${c!.ov} para ${n.ov}.`
        : `Decisão ruim: o resultado foi negativo. Você jogou ${s.length} temporada(s), mas perdeu moral e forma. Overall de ${c!.ov} para ${n.ov}.`)
      setDecisionRolling(false)
      setRollingChoice(null)
      advance(n)
    }, 1000)
  }

  if (!c && !goal && !started) return <main className="landing-screen">
    <section className="landing-hero">
      <div className="landing-eyebrow">CARREIRA BR · MODO CARREIRA</div>
      <div className="landing-ball" aria-hidden="true">⚽</div>
      <h1>Simule sua carreira<br /><span>de jogador</span></h1>
      <p>Seu sonho começa aos 16 anos. Cada escolha pode mudar sua história.</p>
      <button className="main landing-cta" onClick={() => setStarted(true)}>Começar minha carreira <span aria-hidden="true">→</span></button>
    </section>
    {history.length > 0 && <section className="landing-history"><h3>Carreiras encerradas</h3>{history.map((h, i) => <p key={i}>{h}</p>)}</section>}
  </main>

  if (!c && !goal) return <main>
    <h1>Carreira BR</h1><p>Você tem 16 anos. Qual é o seu sonho?</p>
    <div className="grid">{GOALS.map(g => <button key={g} className="card big" onClick={() => setGoal(g)}>{g}</button>)}</div>
    {history.length > 0 && <><h3>Carreiras encerradas</h3>{history.map((h, i) => <p key={i}>{h}</p>)}</>}
  </main>

  if (!c) return <main>
    <h2>Crie seu jogador</h2>
    <p>1. Toque no campo para escolher a posição: <b>{f.pos}</b></p>
    <Pitch value={f.pos} onChange={p => set('pos', p)} />
    <div className="position-profile" style={{ borderColor: positionProfiles[f.pos]?.accent }}>
      <span className="position-profile-tag">{f.pos}</span>
      <div><h3>{positionProfiles[f.pos]?.title}</h3><p>{positionProfiles[f.pos]?.traits}</p></div>
    </div>
    <p>2. Complete sua ficha.</p>
    <div className="grid">
      <label>Nome do craque<input value={f.nick} onChange={e => set('nick', e.target.value)} placeholder="Apelido que vai na camisa" /></label>
      <label>Estado<select value={f.state} onChange={e => set('state', e.target.value)}>{'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ').map(s => <option key={s}>{s}</option>)}</select></label>
      <label>Pé dominante<select value={f.foot} onChange={e => set('foot', e.target.value)}><option>Direito</option><option>Esquerdo</option></select></label>
      <label>Camisa<input type="number" min={1} max={99} value={f.number} onChange={e => set('number', +e.target.value)} /></label>
      <label>Ritmo<select value={f.mode} onChange={e => set('mode', +e.target.value)}><option value={1}>Intenso (1 temporada por decisão)</option><option value={2}>Normal (2 temporadas)</option><option value={3}>Rápido (3 temporadas)</option></select></label>
    </div>
    <button className="main" disabled={!f.nick.trim()} onClick={() => setC(newCareer({ ...f, name: f.nick.trim(), nick: f.nick.trim(), goal }))}>Ver propostas</button>
    {!f.nick.trim() && <p>Digite o nome do craque para continuar.</p>}
  </main>

  const sum = (k: 'games' | 'goals' | 'assists' | 'clean') => c.seasons.reduce((t, s) => t + s[k], 0)
  const e = events.find(x => x.id === c.ev)
  const timelineSeasons = c.seasons.slice(0, 21)
  const score = careerScore(c)
  const lastDecisionSeasonCount = Math.min(c.lastDecisionSeasons ?? 0, c.seasons.length)
  const lastDecisionSeasons = lastDecisionSeasonCount > 0 ? c.seasons.slice(-lastDecisionSeasonCount) : []
  const lastDecisionReport = c.lastDecision
    ? `${c.lastDecision === 'good' ? 'Boa' : 'Ruim'}${c.lastDecisionSeasons === undefined ? ' · dados da temporada final não registrados neste save antigo' : ` · ${lastDecisionSeasons.length} temporada(s), ${lastDecisionSeasons.reduce((total, season) => total + season.games, 0)} jogos, ${lastDecisionSeasons.reduce((total, season) => total + season.goals, 0)} gols e ${lastDecisionSeasons.reduce((total, season) => total + season.assists, 0)} assistências`}`
    : 'Sem decisão registrada'
  const careerReport = <section className="career-report" ref={postCareerRef} tabIndex={-1}>
    <h3>Relatório final da carreira</h3>
    <div className="stats">
      <div><span>📅</span><b>{c.seasons.length}</b>Temporadas</div>
      <div><span>🏟️</span><b>{sum('games')}</b>Jogos</div>
      <div><span>⚽</span><b>{sum('goals')}</b>Gols</div>
      <div><span>👟</span><b>{sum('assists')}</b>Assistências</div>
      <div><span>⭐</span><b>{c.peak}</b>OVR máximo</div>
      <div><span>🏆</span><b>{c.titles.length}</b>Títulos</div>
    </div>
    <p>{c.caps} convocações · {c.cups} Copas do Mundo · {[...new Set(c.seasons.map(season => season.club))].length} clubes · Nota média {c.seasons.length ? (c.seasons.reduce((total, season) => total + season.rating, 0) / c.seasons.length).toFixed(2) : '0.00'}</p>
    <p>Resultado da última decisão: {lastDecisionReport}.</p>
  </section>
  const positionStats = {
    saves: c.seasons.reduce((t, s) => t + (s.saves ?? 0), 0),
    tackles: c.seasons.reduce((t, s) => t + (s.tackles ?? 0), 0),
    headedGoals: c.seasons.reduce((t, s) => t + (s.headedGoals ?? 0), 0),
    yellowCards: c.seasons.reduce((t, s) => t + (s.yellowCards ?? 0), 0),
    redCards: c.seasons.reduce((t, s) => t + (s.redCards ?? 0), 0),
  }
  const baseStats: [string, string, string | number][] = [
    ['⚽', 'Gols', sum('goals')],
    ['👟', 'Assistências', sum('assists')],
    ['🏟️', 'Jogos', sum('games')],
    ['📈', 'Overall', c.ov],
    ['⭐', 'Nota média', c.seasons.length ? (c.seasons.reduce((t, s) => t + s.rating, 0) / c.seasons.length).toFixed(1) : '-'],
  ]
  const positionCards: [string, string, string | number][] = c.pos === 'Goleiro'
    ? [['🧤', 'Defesas', positionStats.saves], ['🚫', 'Sem sofrer gol', sum('clean')], ...baseStats]
    : c.pos === 'Zagueiro' || c.pos === 'Zagueiro central'
      ? [['🛡️', 'Desarmes', positionStats.tackles], ['🧱', 'Gols de cabeça', positionStats.headedGoals], ['🟨', 'Amarelos', positionStats.yellowCards], ['🟥', 'Vermelhos', positionStats.redCards], ...baseStats]
      : c.pos === 'Volante'
        ? [['🛡️', 'Desarmes', positionStats.tackles], ['🟨', 'Amarelos', positionStats.yellowCards], ['🟥', 'Vermelhos', positionStats.redCards], ...baseStats]
        : c.pos.startsWith('Lateral')
          ? [['🛡️', 'Desarmes', positionStats.tackles], ['👟', 'Assistências', sum('assists')], ['🟨', 'Amarelos', positionStats.yellowCards], ['🟥', 'Vermelhos', positionStats.redCards], ...baseStats]
          : baseStats
  const cards = <div className="stats">{positionCards.map(([icon, label, v]) => <div key={label}><span>{icon}</span><b>{v}</b>{label}</div>)}</div>
  const stats = <><b>{sum('games')}</b> jogos, <b>{sum('goals')}</b> gols, <b>{sum('assists')}</b> assistências{c.pos === 'Goleiro' && <>, <b>{sum('clean')}</b> jogos sem sofrer gol</>}</>
  const shareCareer = async () => {
    const text = `Minha carreira no Carreira BR: ${c.name} — ${category(c)}. ${sum('games')} jogos, ${sum('goals')} gols e ${sum('assists')} assistências. ${c.caps} convocações${c.caps > 0 ? ' para a Seleção' : ''}${c.cups > 0 ? ` e ${c.cups} Copas do Mundo` : ''}. OVR máximo: ${c.peak}.`
    try {
      if (navigator.share) await navigator.share({ title: 'Minha carreira no Carreira BR', text })
      else if (navigator.clipboard) await navigator.clipboard.writeText(text)
      setNews('Carreira pronta para compartilhar.')
    } catch {
      setNews('Compartilhamento cancelado.')
    }
  }

  return <main className="career-dashboard">
    <header className="shirt">
      <strong>{c.number}</strong>
      <div><h2>Craque {c.name}</h2><p>{c.pos}, {c.age} anos, {c.club?.n ?? 'sem clube'}</p>
        <p className={achieved(c) ? 'gold' : ''}>Sonho: {c.goal}{achieved(c) && ' (conquistado!)'}</p></div>
      {c.club && <Crest name={c.club.n} size={72} />}
    </header>
    {cards}
    {news && <p className="tip">{news}</p>}
    {party.length > 0 && <div className="party" role="dialog" aria-modal="true"><div>
      <span>🎉🏆🎉</span><h2>{party.map(i => ['Você é o melhor do mundo!', 'Você jogou a Copa do Mundo!', 'Você vestiu a amarelinha!', 'Você chegou à Europa!'][i]).join(' ')}</h2>
      <p>{achieved(c) ? 'Seu sonho já é realidade.' : 'Mais uma marca na sua história.'} A carreira continua.</p>
      <button className="main" onClick={() => setParty([])}>Continuar carreira</button>
    </div></div>}
    <div className="bars">{([['Forma', c.fis], ['Moral', c.moral], ['Disciplina', c.disc], ['Fama', c.pop], ['Elenco', c.elenco]] as const).map(([n, v]) => <label key={n}>{n} {Math.round(v)}<progress max={100} value={v} /></label>)}</div>

    {(c.phase === 'offers' || c.phase === 'market') && <section className="transfer-window">
      <h3>{c.phase === 'offers' ? 'Três propostas da base' : 'Janela de transferências'}</h3>
      <p className="tip">Toque em um clube para assinar. Clube maior dá visibilidade; mais chance de jogar ajuda você a evoluir.</p>
      <div className="grid">{c.offers.map(o => <button className="card" key={o.club.n} onClick={() => { setNews(''); advance(sign(c, o)) }}>
        <Crest name={o.club.n} size={64} /><h4>{o.club.n}</h4>Prestígio e estrutura: {o.club.p}<br />Chance de jogar: {o.chance}%<br />Concorrência: {o.chance > 65 ? 'baixa' : o.chance > 35 ? 'média' : 'alta'}<br />Salário: {brl(o.salary)}/mês<br />Técnico espera: {o.chance > 65 ? 'que você decida jogos' : 'paciência e trabalho'}
      </button>)}</div>
      {c.phase === 'market' && c.canRenew === false && <div className="negotiation-alert" role="status">
        <strong>O clube decidiu negociar seu contrato</strong>
        <span>Para continuar a carreira, escolha uma proposta de outro time. Não há opção de renovação nesta janela.</span>
      </div>}
      {c.phase === 'market' && canStay(c) && c.canRenew !== false && <div className="stay-option">
        <div><strong>{c.contract > 0 ? 'Continuar no clube' : 'Renovar contrato'}</strong><span>Manter seu time atual por mais uma etapa da carreira.</span></div>
        <button className="stay-button" onClick={() => advance(sign(c, null))}>{c.contract > 0 ? 'Ficar no clube' : 'Renovar'}</button>
      </div>}
    </section>}

    {c.phase === 'event' && e && <section className="news">
      <h3>{e.t}</h3><p>{e.d}</p>
      <p className="tip">Qual vai ser sua atitude? Cada opção mostra o que muda.</p>
      {decisionRolling && <div className="draw-status">🎲 Sorteando resultado...</div>}
      <div className="decision-grid">{e.o.map((o, i) => <button key={i} className={`decision-card ${rollingChoice === i ? 'rolling' : ''} ${rollingChoice !== null && rollingChoice !== i ? 'dimmed' : ''}`} disabled={decisionRolling} onClick={() => decide(i)}>
        <b>{o[0] as string}</b>
        <small>{Object.entries(o[1] as Record<string, number>).map(([k, v]) => `${FX[k]} ${v > 0 ? '▲' : '▼'}`).join('  ')}</small>
      </button>)}</div>
      {decisionResult && <p className={`decision-result ${decisionResult.success ? 'good' : 'bad'}`}>
        {decisionResult.success ? '✓ Decisão boa' : '× Decisão ruim'}
      </p>}
    </section>}

    {c.phase === 'post' && <section className="post-career">{careerReport}<h3>Pendurou as chuteiras. E agora?</h3><div className="grid">{posts(c).map(([n, , text]) => <button className="card" key={n} onClick={() => {
      setC({ ...c, phase: 'end', post: text })
      setHistory([`${c.name}: ${category(c)}, pico ${c.peak}, depois ${n}`, ...history])
    }}>{n}</button>)}</div></section>}

    {c.phase === 'end' && <section className="final">
      <h1>{category(c)}</h1><p>“{c.post}”</p>
      <p>{c.name} ({c.state}) parou aos {c.age} anos. Overall máximo {c.peak}.</p><p>{stats}</p>
      <p>{c.caps} convocações, {c.cups} Copas, {c.moves} transferências. Maior salário: {brl(c.topSalary)}. Patrimônio: {brl(c.money)}.</p>
      <p>Clubes: {[...new Set(c.seasons.map(s => s.club))].join(', ')}</p>
      <p className="gold">{c.titles.join(' | ') || 'Sem títulos'}</p>
    </section>}
    {c.phase === 'end' && careerReport}
    {c.phase === 'end' && <section className={`career-share-card ${c.caps > 0 ? 'selection' : ''}`}>
      {c.caps > 0 && <div className="selection-line"><span>★</span> Seleção Brasileira · {c.caps} convocações · {c.cups} Copa{c.cups === 1 ? '' : 's'} do Mundo</div>}
      <div className="share-main">
        <div><small>CARREIRA DO CRAQUE</small><h2>{c.name}</h2><p>{category(c)} · pico {c.peak} OVR</p></div>
        {c.seasons.length > 0 && <Crest name={[...new Set(c.seasons.map(s => s.club))].at(-1)!} size={70} />}
      </div>
      <div className="career-score"><span>NOTA FINAL</span><b>{score}</b><small>/100</small></div>
      <div className="share-totals">
        <span><b>{sum('games')}</b>Jogos</span>
        <span><b>{sum('goals')}</b>Gols</span>
        <span><b>{sum('assists')}</b>Assist.</span>
        <span><b>{c.cups}</b>Copas</span>
      </div>
      <button className="main" onClick={shareCareer}>Compartilhar carreira</button>
    </section>}

    {timelineSeasons.length > 0 && <><h3>Linha do tempo</h3><p>{stats}</p><div className="scroll timeline-table"><table>
      <thead><tr>{['Ano', 'Idade', 'Clube', 'OVR', 'Jogos', 'Titular', 'Min', 'G', 'A', 'Nota', 'Destaques'].map(h => <th key={h}>{h}</th>)}</tr></thead>
      <tbody>{timelineSeasons.map(s => <tr key={s.year}><td>{s.year}</td><td>{s.age}</td><td><Crest name={s.club} size={22} /> {s.club}</td><td>{s.ov}</td><td>{s.games}</td><td>{s.starts}</td><td>{s.mins}</td><td>{s.goals}</td><td>{s.assists}</td><td>{s.rating}</td><td>{s.notes.join(', ')}</td></tr>)}</tbody>
    </table></div></>}
    <div className="mobile-career-list" aria-label="Linha do tempo da carreira">
      <div className="mobile-career-head"><span>IDADE</span><span>CLUBE</span><span>OVR</span><span>JOGOS</span><span>METAS</span><span>AST</span></div>
      {timelineSeasons.map(s => <div className="mobile-career-row" key={`mobile-${s.year}`}>
        <b className="mobile-age">{s.age}</b>
        <span className="mobile-club"><Crest name={s.club} size={30} /><b>{s.club}</b></span>
        <b className="mobile-ovr">{s.ov}</b>
        <span className="mobile-games"><b>⚽</b>{s.games}</span>
        <span className="mobile-goals"><b>⚽</b>{s.goals}</span>
        <span className="mobile-assists"><b>➜</b>{s.assists}</span>
      </div>)}
      {c.seasons.length === 0 && <div className="mobile-career-row mobile-current-row">
        <b className="mobile-age">{c.age}</b>
        <span className="mobile-club">{c.club ? <Crest name={c.club.n} size={30} /> : <span className="mobile-empty-crest">BR</span>}<b>{c.club?.n ?? 'Sem clube'}</b></span>
        <b className="mobile-ovr">{c.ov}</b>
        <span className="mobile-games"><b>—</b></span>
        <span className="mobile-goals"><b>0</b></span>
        <span className="mobile-assists"><b>0</b></span>
      </div>}
      {c.seasons.length > 0 && c.seasons.at(-1)?.age !== c.age && <div className="mobile-career-row mobile-current-row">
        <b className="mobile-age">{c.age}</b>
        <span className="mobile-club">{c.club ? <Crest name={c.club.n} size={30} /> : <span className="mobile-empty-crest">BR</span>}<b>{c.club?.n ?? 'Sem clube'}</b></span>
        <b className="mobile-ovr">{c.ov}</b>
        <span className="mobile-games"><b>—</b></span>
        <span className="mobile-goals"><b>—</b></span>
        <span className="mobile-assists"><b>—</b></span>
      </div>}
      {Array.from({ length: Math.max(0, 5 - c.seasons.length) }, (_, i) => c.age + i + 1).slice(0, 5).map(age => <div className="mobile-career-row mobile-future-row" key={`future-${age}`}>
        <b className="mobile-age">{age}</b><span className="mobile-club">{c.club?.n ?? 'Escolhendo clube...'}</span><span className="mobile-ovr">—</span><span>—</span><span>—</span><span>—</span>
      </div>)}
    </div>
    <button onClick={() => c.phase === 'end' ? reset() : abandon()}>{c.phase === 'end' ? 'Nova carreira' : 'Abandonar carreira'}</button>
  </main>
}
