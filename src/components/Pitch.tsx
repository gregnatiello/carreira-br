const SPOTS: [string, string, number, number][] = [['Centroavante', 'CA', 50, 12], ['Ponta-esquerda', 'PE', 17, 21], ['Ponta-direita', 'PD', 83, 21], ['Meia-atacante', 'MEI', 50, 32], ['Meio-campista', 'MC', 30, 46], ['Volante', 'VOL', 62, 55], ['Lateral-esquerdo', 'LE', 14, 68], ['Lateral-direito', 'LD', 86, 68], ['Zagueiro central', 'ZAG', 50, 74], ['Goleiro', 'GOL', 50, 91]]
export default function Pitch({ value, onChange }: { value: string; onChange: (p: string) => void }) {
  return <div className="pitch">{SPOTS.map(([p, s, x, y]) => <button type="button" key={p} title={p} aria-label={p} aria-pressed={value === p} style={{ left: `${x}%`, top: `${y}%` }} onClick={() => onChange(p)}>{s}</button>)}</div>
}
