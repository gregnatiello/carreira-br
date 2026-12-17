export type Club = { n: string; p: number; eu?: boolean; c1: string; c2: string }
const list = (s: string, eu = false): Club[] => s.split(';').map(x => { const [n, p, c1, c2] = x.split(':'); return { n, p: +p, eu, c1: '#' + c1, c2: '#' + c2 } })
export const CLUBS: Club[] = [
  ...list('Flamengo:84:c8102e:111111;Palmeiras:84:006437:ffffff;São Paulo:79:e30613:ffffff;Corinthians:79:111111:ffffff;Atlético-MG:79:111111:ffffff;Fluminense:77:7a1438:00613c;Botafogo:80:111111:ffffff;Grêmio:77:0d80bf:111111;Internacional:77:d40000:ffffff;Cruzeiro:78:003a94:ffffff;Santos:74:ffffff:111111;Vasco:74:111111:ffffff;Bahia:76:006cb7:e30613;Fortaleza:73:1a3e8c:d71920;Athletico-PR:72:c8102e:111111;Bragantino:73:ffffff:d2003c;Sport:68:d50000:111111;Vitória:68:d50000:111111;Ceará:68:111111:ffffff;Coritiba:66:00544d:ffffff'),
  ...list('Juventus-SP:55:7a1438:ffffff;Ferroviária:60:7a1438:ffffff;Confiança:56:003a94:ffffff;ABC:58:111111:ffffff'),
  ...list('Porto:83:00428c:ffffff;Benfica:83:e30613:ffffff;Ajax:81:ffffff:d2122e;Sevilla:81:ffffff:d40000;Milan:87:e30613:111111;Liverpool:92:c8102e:ffffff;Barcelona:92:004d98:a50044;Real Madrid:95:ffffff:febe10', true),
]
