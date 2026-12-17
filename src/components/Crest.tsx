import { useEffect, useState } from 'react'
import { CLUBS } from '../data/clubs'
export const slug = (n: string) => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ /g, '-')

const SVG_NAMES: Record<string, string> = {
  'São Paulo': 'São_Paulo.svg',
  'Atlético-MG': 'Atlético_Mineiro.svg',
  'Athletico-PR': 'Athletico_Paranaense.svg',
  'Bragantino': 'RB_Bragantino.svg',
  'Sport': 'Sport_Recife.svg',
  'Santos': 'Santos_FC.svg',
  'Vasco': 'Vasco_da_Gama.svg',
  'Botafogo': 'Botafogo_FR.svg',
  'Juventus-SP': 'Juventus_da_Mooca.svg',
  'Ferroviária': 'Ferroviaria.svg',
  'ABC': 'ABC_Futebol_Clube.svg',
}

const CLUB_COUNTRIES: Record<string, string> = {
  Porto: 'portugal',
  Benfica: 'portugal',
  Ajax: 'netherlands',
  Milan: 'italy',
  Liverpool: 'england',
  Sevilla: 'spain',
  Barcelona: 'spain',
  'Real Madrid': 'spain',
}

const COUNTRY_NAMES: Record<string, string> = {
  Porto: 'FC_Porto',
  Liverpool: 'Liverpool_FC',
  'Athletico-PR': 'Athletico_Paranaense',
  'Atlético-MG': 'Atlético_Mineiro',
  'São Paulo': 'São_Paulo',
  Santos: 'Santos_FC',
  Vasco: 'Vasco_da_Gama',
  Bragantino: 'RB_Bragantino',
  'Juventus-SP': 'Juventus_da_Mooca',
  ABC: 'ABC_Futebol_Clube',
  Ferroviária: 'Ferroviaria',
  Sport: 'Sport_Recife',
  Botafogo: 'Botafogo_FR',
}

export default function Crest({ name, size = 48 }: { name: string; size?: number }) {
  const [candidate, setCandidate] = useState(0)
  const k = CLUBS.find(x => x.n === name)
  useEffect(() => setCandidate(0), [name])
  if (!k) return null
  const assetBase = `${import.meta.env.BASE_URL}`.replace(/\/$/, '')
  const country = k.eu
    ? CLUB_COUNTRIES[name]
    : 'brazil'
  const countryName = COUNTRY_NAMES[name] ?? name
  const countryCandidates = country
    ? [
        `${assetBase}/escudos/${country}/${countryName}.png`,
        `${assetBase}/escudos/${country}/${countryName}.svg`,
        `${assetBase}/escudos/${country}/${slug(name)}.png`,
        `${assetBase}/escudos/${country}/${slug(name)}.svg`,
        `${assetBase}/escudos/${country}/${name.replace(/ /g, '_')}.png`,
        `${assetBase}/escudos/${country}/${name.replace(/ /g, '_')}.svg`,
      ]
    : []
  const candidates = [
    ...countryCandidates,
    `${assetBase}/escudos/${slug(name)}.png`,
    `${assetBase}/escudos/${slug(name)}.svg`,
    `${assetBase}/escudos/${SVG_NAMES[name] ?? `${name}.svg`}`,
  ]
  if (candidate < candidates.length) return (
    <img
      className="crest"
      width={size}
      height={size}
      src={candidates[candidate]}
      alt={name}
      onError={() => setCandidate(value => value + 1)}
    />
  )
  return <svg className="crest" width={size} height={size} viewBox="0 0 40 44" role="img" aria-label={name}>
    <path d="M2 3H38V24Q36 37 20 43Q4 37 2 24Z" fill={k.c1} stroke="#aab" strokeWidth="1.5" />
    <path d="M3 27H37Q34 37 20 42Q6 37 3 27Z" fill={k.c2} />
    <text x="20" y="21" textAnchor="middle" fontSize="12" fontWeight="800" fill={k.c1 === '#ffffff' ? '#111' : '#fff'}>{name.replace(/[^A-Za-zÀ-ú ]/g, ' ').slice(0, 3).toUpperCase()}</text>
  </svg>
}
