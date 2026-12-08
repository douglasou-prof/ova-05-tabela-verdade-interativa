import { useRef, useState, type KeyboardEvent } from 'react'
import {
  ArrowRight,
  Check,
  CircleCheck,
  Info,
  Lightbulb,
  ListChecks,
  RotateCcw,
  Sparkles,
  Table2,
  ToggleLeft,
  Trophy,
  Zap,
} from 'lucide-react'
import { Layout } from './components/Layout'
import {
  Card,
  Feedback,
  GhostButton,
  Hint,
  PrimaryButton,
  Progress,
  RestartButton,
  ScorePill,
  SectionTitle,
  StatBox,
} from './components/ui'
import { ovaConfig } from './ova.config'

type GateId = 'E' | 'OU' | 'NAO'
type CellValue = 'V' | 'F'
type CellAnswer = CellValue | null
type InputLabel = 'A' | 'B' | 'C'
type Message = { status: 'correct' | 'wrong' | 'info'; title?: string; text: string }

const GATE_ORDER: GateId[] = ['E', 'OU', 'NAO']
const INPUT_LABELS: InputLabel[] = ['A', 'B', 'C']

type GateInfo = {
  nome: string
  apelido: string
  simbolo: string
  cor: string
  corSuave: string
  resumo: string
  regra: string
  analogiaTitulo: string
  analogia: string
  exemplo: string
}

const GATES: Record<GateId, GateInfo> = {
  E: {
    nome: 'Porta E',
    apelido: 'AND',
    simbolo: '∧',
    cor: 'bg-indigo-600 text-white',
    corSuave: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    resumo: 'Só acende quando todos os interruptores estão ligados.',
    regra:
      'A saída da porta E só é V (verdadeira) quando todas as entradas são V. Basta uma entrada F para a saída virar F.',
    analogiaTitulo: 'Interruptores em série',
    analogia:
      'Imagine dois interruptores no mesmo fio, um depois do outro (em série). Se um deles estiver aberto, a corrente não consegue completar o caminho e a lâmpada fica apagada. Por isso a porta E exige que todos estejam ligados.',
    exemplo: 'V ∧ F = F',
  },
  OU: {
    nome: 'Porta OU',
    apelido: 'OR',
    simbolo: '∨',
    cor: 'bg-fuchsia-600 text-white',
    corSuave: 'bg-fuchsia-50 text-fuchsia-800 border-fuchsia-200',
    resumo: 'Acende quando pelo menos um interruptor está ligado.',
    regra:
      'A saída da porta OU é V quando pelo menos uma entrada é V. Ela só é F quando todas as entradas são F.',
    analogiaTitulo: 'Interruptores em paralelo',
    analogia:
      'Agora coloque os interruptores em caminhos paralelos: cada um é uma rota alternativa para a corrente. Se qualquer um estiver ligado, a corrente passa e a lâmpada acende. Por isso a porta OU só apaga quando todos estão desligados.',
    exemplo: 'V ∨ F = V',
  },
  NAO: {
    nome: 'Porta NÃO',
    apelido: 'NOT',
    simbolo: '¬',
    cor: 'bg-emerald-600 text-white',
    corSuave: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    resumo: 'Inverte a entrada: ligado vira desligado e vice-versa.',
    regra:
      'A porta NÃO tem uma única entrada e inverte o valor: se A é V, ¬A é F; se A é F, ¬A é V.',
    analogiaTitulo: 'Um interruptor que inverte o circuito',
    analogia:
      'O NÃO é como um interruptor que abre o caminho quando você o aciona: com A ligado, a lâmpada apaga; com A desligado, a lâmpada acende. É o oposto exato da entrada.',
    exemplo: '¬V = F',
  },
}

function rowCombos(n: number): boolean[][] {
  const total = 1 << n
  return Array.from({ length: total }, (_, index) => {
    const value = total - 1 - index
    return Array.from({ length: n }, (_, bit) => ((value >> (n - 1 - bit)) & 1) === 1)
  })
}

function evaluateGate(gate: GateId, values: boolean[]): boolean {
  if (gate === 'E') return values.every(Boolean)
  if (gate === 'OU') return values.some(Boolean)
  return !values[0]
}

function expressionOf(gate: GateId, inputCount: number): string {
  if (gate === 'NAO') return '¬A'
  const labels = INPUT_LABELS.slice(0, inputCount).join(gate === 'E' ? ' ∧ ' : ' ∨ ')
  return labels
}

function CircuitMini({ type, lit }: { type: 'serie' | 'paralelo' | 'nao'; lit: boolean }) {
  const wire = lit ? '#10b981' : '#94a3b8'
  const lampFill = lit ? '#fbbf24' : '#e2e8f0'
  const switchSymbol = (x1: number, x2: number, y: number, label: string, isClosed: boolean) => (
    <g key={label}>
      <circle cx={x1} cy={y} r="3" fill="#fff" stroke="#475569" strokeWidth="2" />
      <circle cx={x2} cy={y} r="3" fill="#fff" stroke="#475569" strokeWidth="2" />
      <line
        x1={x1}
        y1={y}
        x2={isClosed ? x2 : x2 - 3}
        y2={isClosed ? y : y - 11}
        stroke="#334155"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <text
        x={(x1 + x2) / 2}
        y={y + 17}
        textAnchor="middle"
        fontSize="10"
        fontWeight="800"
        fill="#475569"
        fontFamily="Nunito, sans-serif"
      >
        {label}
      </text>
    </g>
  )

  return (
    <svg viewBox="0 0 190 74" className="h-16 w-full" aria-hidden="true" focusable="false">
      {/* laço do circuito */}
      <path
        d="M16 24 V38 M16 45 V60 H176 V51 M176 33 V24"
        stroke={wire}
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      {/* pilha */}
      <line x1="9" y1="38" x2="23" y2="38" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="12" y1="45" x2="20" y2="45" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
      {/* lâmpada */}
      <circle cx="176" cy="42" r="9" fill={lampFill} stroke="#475569" strokeWidth="2.5" />
      <path d="M172 42 h8 M176 38 v8" stroke={lit ? '#b45309' : '#94a3b8'} strokeWidth="1.8" />

      {type === 'serie' ? (
        <g>
          <path d="M16 24 H44 M72 24 H96 M124 24 H176" stroke={wire} strokeWidth="2.5" fill="none" strokeLinecap="round" />
          {switchSymbol(44, 72, 24, 'A', true)}
          {switchSymbol(96, 124, 24, 'B', false)}
        </g>
      ) : null}

      {type === 'paralelo' ? (
        <g>
          <path
            d="M16 24 H52 M52 24 V10 H66 M94 10 H118 V24 M52 24 V38 H66 M94 38 H118 V24 M118 24 H176"
            stroke={wire}
            strokeWidth="2.5"
            fill="none"
            strokeLinecap="round"
          />
          {switchSymbol(66, 94, 10, 'A', true)}
          {switchSymbol(66, 94, 38, 'B', false)}
        </g>
      ) : null}

      {type === 'nao' ? (
        <g>
          <path d="M16 24 H54 M82 24 H120 M154 24 H176" stroke={wire} strokeWidth="2.5" fill="none" strokeLinecap="round" />
          {switchSymbol(54, 82, 24, 'A', false)}
          <path d="M120 12 L120 36 L146 24 Z" fill="#eef2ff" stroke="#475569" strokeWidth="2.2" strokeLinejoin="round" />
          <text x="129" y="28" fontSize="12" fontWeight="800" fill="#4338ca" fontFamily="Nunito, sans-serif">
            ¬
          </text>
          <circle cx="151" cy="24" r="4" fill="#fff" stroke="#475569" strokeWidth="2" />
        </g>
      ) : null}
    </svg>
  )
}

function Lamp({ on }: { on: boolean }) {
  return (
    <div className="flex flex-col items-center gap-1" role="img" aria-label={on ? 'Lâmpada acesa' : 'Lâmpada apagada'}>
      <div
        className={`relative grid h-16 w-16 place-items-center rounded-full border-2 transition-all duration-300 ${
          on
            ? 'border-amber-300 bg-amber-200 shadow-[0_0_32px_10px_rgba(251,191,36,0.55)]'
            : 'border-slate-300 bg-slate-100'
        }`}
      >
        <Lightbulb size={30} className={on ? 'text-amber-600' : 'text-slate-400'} aria-hidden="true" />
        {on ? (
          <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-amber-500 text-[10px] font-black text-white">
            1
          </span>
        ) : null}
      </div>
      <div className="h-2 w-8 rounded-b-md bg-slate-400" aria-hidden="true" />
      <span className={`text-[11px] font-extrabold uppercase tracking-wide ${on ? 'text-amber-700' : 'text-slate-500'}`}>
        {on ? 'Acesa' : 'Apagada'}
      </span>
    </div>
  )
}

function SwitchControl({ label, on, onToggle }: { label: InputLabel; on: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={`Interruptor ${label}: ${on ? 'ligado' : 'desligado'}`}
      onClick={onToggle}
      className={`flex flex-col items-center gap-2 rounded-2xl border-2 px-2 py-3 transition hover:-translate-y-0.5 hover:shadow ${
        on ? 'border-emerald-400 bg-emerald-50' : 'border-slate-200 bg-white'
      }`}
    >
      <span
        className={`grid h-9 w-9 place-items-center rounded-full text-sm font-black ${
          on ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500'
        }`}
        aria-hidden="true"
      >
        {label}
      </span>
      <span
        className={`relative h-11 w-6 rounded-full transition-colors ${on ? 'bg-emerald-500' : 'bg-slate-300'}`}
        aria-hidden="true"
      >
        <span
          className={`absolute left-1/2 h-5 w-5 -translate-x-1/2 rounded-full bg-white shadow transition-all ${
            on ? 'top-1' : 'top-[22px]'
          }`}
        />
      </span>
      <span className={`text-xs font-extrabold ${on ? 'text-emerald-700' : 'text-slate-500'}`}>
        {on ? 'Ligado (1)' : 'Desligado (0)'}
      </span>
    </button>
  )
}

function GateTabs({ value, onChange }: { value: GateId; onChange: (gate: GateId) => void }) {
  const refs = useRef<Record<GateId, HTMLButtonElement | null>>({ E: null, OU: null, NAO: null })

  const handleKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft' && event.key !== 'Home' && event.key !== 'End') {
      return
    }
    event.preventDefault()
    let next = index
    if (event.key === 'ArrowRight') next = (index + 1) % GATE_ORDER.length
    if (event.key === 'ArrowLeft') next = (index - 1 + GATE_ORDER.length) % GATE_ORDER.length
    if (event.key === 'Home') next = 0
    if (event.key === 'End') next = GATE_ORDER.length - 1
    onChange(GATE_ORDER[next])
    refs.current[GATE_ORDER[next]]?.focus()
  }

  return (
    <div role="tablist" aria-label="Portas lógicas" className="surface mb-4 grid grid-cols-3 gap-1 p-1.5">
      {GATE_ORDER.map((gate, index) => {
        const info = GATES[gate]
        const active = value === gate
        return (
          <button
            key={gate}
            ref={(element) => {
              refs.current[gate] = element
            }}
            type="button"
            role="tab"
            id={`tab-${gate}`}
            aria-label={`Porta ${gate} (${info.apelido})`}
            aria-selected={active}
            aria-controls="painel-porta"
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(gate)}
            onKeyDown={(event) => handleKey(event, index)}
            className={`flex items-center justify-center gap-2 rounded-xl px-2 py-2.5 text-sm font-extrabold transition ${
              active
                ? `${info.cor} shadow-lift`
                : 'text-slate-600 hover:bg-brand-50 hover:text-brand-800'
            }`}
          >
            <span className="font-mono text-lg leading-none" aria-hidden="true">
              {info.simbolo}
            </span>
            <span className="truncate">
              <span className="sm:hidden">{info.nome.replace('Porta ', '')}</span>
              <span className="hidden sm:inline">{info.nome}</span>
              <span className="hidden text-[11px] font-bold opacity-70 md:inline"> · {info.apelido}</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}

export default function App() {
  const [tab, setTab] = useState<GateId>('E')
  const [inputs, setInputs] = useState<Record<InputLabel, boolean>>({ A: true, B: false, C: true })
  const [triple, setTriple] = useState(false)
  const [answers, setAnswers] = useState<Record<string, CellAnswer>>({})
  const [wrongKeys, setWrongKeys] = useState<string[]>([])
  const [revealed, setRevealed] = useState<Record<string, boolean>>({})
  const [message, setMessage] = useState<Message | null>(null)
  const [score, setScore] = useState(0)
  const [solvedGates, setSolvedGates] = useState<GateId[]>([])

  const gate = GATES[tab]
  const inputCount = tab === 'NAO' ? 1 : tab === 'E' && triple ? 3 : 2
  const labels = INPUT_LABELS.slice(0, inputCount)
  const tableKey = `${tab}-${inputCount}`
  const expr = expressionOf(tab, inputCount)
  const rows = rowCombos(inputCount)
  const expected = rows.map((row) => evaluateGate(tab, row))
  const isRevealed = Boolean(revealed[tableKey])
  const cellKey = (index: number) => `${tableKey}:${index}`

  const liveValues = labels.map((label) => inputs[label])
  const liveOutput = evaluateGate(tab, liveValues)
  const activeRow = rows.findIndex((row) => row.every((value, index) => value === inputs[labels[index]]))

  const toggleInput = (label: InputLabel) => {
    setInputs((current) => ({ ...current, [label]: !current[label] }))
  }

  const cycleCell = (key: string) => {
    if (isRevealed) return
    setAnswers((current) => {
      const value = current[key] ?? null
      const next: CellAnswer = value === null ? 'V' : value === 'V' ? 'F' : null
      return { ...current, [key]: next }
    })
    setWrongKeys((current) => current.filter((item) => item !== key))
  }

  const checkTable = () => {
    const keys = rows.map((_, index) => cellKey(index))
    const missing = keys.filter((key) => !answers[key])
    if (missing.length > 0) {
      setWrongKeys([])
      setMessage({
        status: 'info',
        title: 'Ainda faltam células',
        text: `Você não preencheu ${missing.length} de ${keys.length} células. Clique em cada célula da coluna ${expr} para alternar entre V e F.`,
      })
      return
    }

    const wrong = keys.filter((key, index) => answers[key] !== (expected[index] ? 'V' : 'F'))
    if (wrong.length > 0) {
      setWrongKeys(wrong)
      const firstIndex = keys.indexOf(wrong[0])
      const rowText = labels.map((label, index) => `${label} = ${rows[firstIndex][index] ? 'V' : 'F'}`).join(', ')
      setMessage({
        status: 'wrong',
        title: `${wrong.length} ${wrong.length === 1 ? 'célula precisa' : 'células precisam'} de revisão`,
        text: `Na linha ${firstIndex + 1} (${rowText}), a saída ${expr} deveria ser ${
          expected[firstIndex] ? 'V' : 'F'
        }. ${gate.regra} As células destacadas em vermelho são as que precisam de ajuste.`,
      })
      return
    }

    setWrongKeys([])
    setRevealed((current) => ({ ...current, [tableKey]: true }))
    setAnswers((current) => {
      const next = { ...current }
      keys.forEach((key, index) => {
        next[key] = expected[index] ? 'V' : 'F'
      })
      return next
    })

    const firstTime = !solvedGates.includes(tab)
    if (firstTime) {
      setScore((current) => current + 10)
      setSolvedGates((current) => [...current, tab])
    }
    setMessage({
      status: 'correct',
      title: firstTime ? 'Tabela-verdade correta! +10 pontos' : 'Tabela-verdade correta!',
      text: `${gate.regra} ${
        firstTime
          ? 'A coluna foi revelada para você comparar todas as linhas.'
          : 'Os pontos desta porta já foram somados — este é um treino extra.'
      }`,
    })
  }

  const clearCells = () => {
    const keys = rows.map((_, index) => cellKey(index))
    setAnswers((current) => {
      const next = { ...current }
      keys.forEach((key) => {
        delete next[key]
      })
      return next
    })
    setRevealed((current) => ({ ...current, [tableKey]: false }))
    setWrongKeys([])
    setMessage(null)
  }

  const restart = () => {
    setTab('E')
    setInputs({ A: true, B: false, C: true })
    setTriple(false)
    setAnswers({})
    setWrongKeys([])
    setRevealed({})
    setMessage(null)
    setScore(0)
    setSolvedGates([])
  }

  const filled = rows.filter((_, index) => Boolean(answers[cellKey(index)])).length

  return (
    <Layout>
      <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <div>
          <span className="chip bg-brand-100 text-brand-700">Bloco B · Lógica booleana</span>
          <h2 className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl">{ovaConfig.tituloCurto}</h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">{ovaConfig.subtitulo}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ScorePill score={score} total={30} />
          <span className="chip bg-slate-100 text-slate-700">
            <Trophy size={13} aria-hidden="true" /> Portas dominadas: {solvedGates.length}/3
          </span>
          <RestartButton onClick={restart} />
        </div>
      </div>

      <GateTabs value={tab} onChange={setTab} />

      <div id="painel-porta" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        <div className="grid gap-4 lg:grid-cols-[1.05fr_1fr]">
          <Card>
            <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
              <SectionTitle
                icon={<ToggleLeft size={18} />}
                title={`Bancada ao vivo · ${gate.nome}`}
                hint={gate.resumo}
              />
              <span className={`chip border ${gate.corSuave}`}>{gate.exemplo}</span>
            </div>

            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Expressão</span>
                <span className="rounded-lg bg-slate-900 px-3 py-1 font-mono text-xl font-black text-white">
                  {expr}
                </span>
              </div>
              <span
                aria-live="polite"
                className={`chip border ${
                  liveOutput
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-slate-100 text-slate-600'
                }`}
              >
                <Zap size={13} aria-hidden="true" /> Saída: {liveOutput ? 'V (1)' : 'F (0)'}
              </span>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
                <div className={`grid flex-1 gap-2 ${inputCount === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
                  {labels.map((label) => (
                    <SwitchControl
                      key={label}
                      label={label}
                      on={inputs[label]}
                      onToggle={() => toggleInput(label)}
                    />
                  ))}
                </div>

                <div className="flex items-center justify-center gap-2 sm:flex-col" aria-hidden="true">
                  <span
                    className={`h-1.5 w-16 rounded-full transition-colors sm:h-16 sm:w-1.5 ${
                      liveOutput ? 'bg-emerald-400' : 'bg-slate-300'
                    }`}
                  />
                  <span className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                    {liveOutput ? 'Corrente' : 'Aberta'}
                  </span>
                </div>

                <Lamp on={liveOutput} />
              </div>
            </div>

            <div
              className="mt-3 grid gap-2"
              style={{ gridTemplateColumns: `repeat(${inputCount}, minmax(0, 1fr))` }}
            >
              {labels.map((label) => (
                <StatBox key={label} label={`Entrada ${label}`} value={inputs[label] ? 'V · 1' : 'F · 0'} />
              ))}
            </div>

            <div className="mt-3">
              <Hint>
                Sua combinação atual é <strong>{labels.map((label) => `${label}=${inputs[label] ? 'V' : 'F'}`).join(' · ')}</strong>{' '}
                e produz <strong>{liveOutput ? 'V' : 'F'}</strong>. Na tabela, essa linha aparece destacada em lilás.
              </Hint>
            </div>

            {tab === 'E' ? (
              <label className="mt-3 flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={triple}
                  onChange={(event) => setTriple(event.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                />
                Modo ampliado: testar a porta E com 3 entradas (A, B e C)
              </label>
            ) : null}
          </Card>

          <Card>
            <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
              <SectionTitle
                icon={<Table2 size={18} />}
                title="Tabela-verdade"
                hint={`Preencha a coluna ${expr} clicando nas células.`}
              />
              <span className="chip bg-slate-100 text-slate-600">
                Preenchidas: {filled}/{rows.length}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[300px] border-separate border-spacing-0 text-center">
                <caption className="sr-only">
                  Tabela-verdade da expressão {expr}, com {rows.length} combinações de entrada
                </caption>
                <thead>
                  <tr>
                    {labels.map((label) => (
                      <th
                        key={label}
                        scope="col"
                        className="rounded-t-lg bg-slate-100 px-2 py-2 text-xs font-black uppercase tracking-wide text-slate-600"
                      >
                        {label}
                      </th>
                    ))}
                    <th
                      scope="col"
                      className="rounded-t-lg bg-brand-100 px-2 py-2 text-xs font-black uppercase tracking-wide text-brand-800"
                    >
                      {expr}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, rowIndex) => {
                    const key = cellKey(rowIndex)
                    const answer = answers[key] ?? null
                    const isWrong = wrongKeys.includes(key)
                    const isActive = rowIndex === activeRow
                    const correctValue = expected[rowIndex] ? 'V' : 'F'
                    return (
                      <tr key={key} className={isActive ? 'bg-brand-50' : undefined}>
                        {row.map((value, columnIndex) => (
                          <td
                            key={labels[columnIndex]}
                            className={`border-b border-slate-100 px-2 py-1.5 font-mono text-base font-bold ${
                              isActive ? 'text-brand-800' : 'text-slate-700'
                            }`}
                          >
                            {value ? 'V' : 'F'}
                          </td>
                        ))}
                        <td className="border-b border-slate-100 px-2 py-1.5">
                          <button
                            type="button"
                            onClick={() => cycleCell(key)}
                            disabled={isRevealed}
                            aria-label={`Resultado da linha ${rowIndex + 1} (${labels
                              .map((label, index) => `${label} = ${row[index] ? 'V' : 'F'}`)
                              .join(', ')})`}
                            aria-pressed={answer === 'V'}
                            className={`mx-auto grid h-10 w-12 place-items-center rounded-lg border-2 font-mono text-base font-black transition ${
                              isRevealed
                                ? 'cursor-default border-emerald-300 bg-emerald-50 text-emerald-700'
                                : isWrong
                                  ? 'animate-shake border-rose-400 bg-rose-50 text-rose-700 hover:bg-rose-100'
                                  : answer
                                    ? 'border-brand-400 bg-brand-50 text-brand-800 hover:bg-brand-100'
                                    : 'border-dashed border-slate-300 bg-white text-slate-300 hover:border-brand-400 hover:text-brand-500'
                            }`}
                          >
                            {isRevealed ? correctValue : answer ?? '–'}
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            <p className="mt-2 text-[11px] font-semibold text-slate-500">
              {isRevealed ? (
                <>Tabela revelada. Use “Limpar células” para praticar esta porta novamente.</>
              ) : (
                <>
                  Cada clique alterna entre <span className="kbd">–</span>, <span className="kbd">V</span> e{' '}
                  <span className="kbd">F</span>.
                </>
              )}
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              <PrimaryButton onClick={checkTable} disabled={isRevealed}>
                <ListChecks size={16} aria-hidden="true" /> {isRevealed ? 'Tabela conferida' : 'Conferir tabela'}
              </PrimaryButton>
              <GhostButton onClick={clearCells}>
                <RotateCcw size={16} aria-hidden="true" /> Limpar células
              </GhostButton>
            </div>

            {message ? (
              <div className="mt-3">
                <Feedback status={message.status} title={message.title}>
                  {message.text}
                </Feedback>
              </div>
            ) : null}

            <div className="mt-4">
              <Progress value={solvedGates.length} max={3} label="Portas dominadas" />
            </div>

            {solvedGates.length === 3 ? (
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-extrabold text-amber-800">
                <Trophy size={16} aria-hidden="true" /> Você dominou as três portas lógicas!
              </div>
            ) : null}
          </Card>
        </div>

        <Card className="mt-4">
          <SectionTitle
            icon={<Sparkles size={18} />}
            title="Por que isso funciona?"
            hint="Ligue as ideias de circuito elétrico e de lógica."
          />

          <div className="mb-3 flex flex-wrap gap-2 text-xs font-bold text-slate-600">
            <span className="chip bg-emerald-50 text-emerald-700">V = 1 = ligado / verdadeiro</span>
            <span className="chip bg-slate-100 text-slate-600">F = 0 = desligado / falso</span>
            <span className="chip bg-brand-50 text-brand-700">¬ inverte o valor</span>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            {GATE_ORDER.map((gateId) => {
              const info = GATES[gateId]
              const active = gateId === tab
              return (
                <div
                  key={gateId}
                  className={`rounded-2xl border-2 p-3 transition ${
                    active ? 'border-brand-300 bg-brand-50/60 shadow-soft' : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-slate-900">
                      {info.nome} <span className="text-slate-400">({info.apelido})</span>
                    </h3>
                    <span className={`chip border ${info.corSuave}`}>{info.simbolo}</span>
                  </div>
                  <div className="my-1">
                    <CircuitMini
                      type={gateId === 'E' ? 'serie' : gateId === 'OU' ? 'paralelo' : 'nao'}
                      lit={gateId !== 'E'}
                    />
                  </div>
                  <p className="text-xs font-extrabold text-slate-700">{info.analogiaTitulo}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{info.analogia}</p>
                  <p className="mt-2 rounded-lg bg-white/70 px-2 py-1 font-mono text-xs font-bold text-slate-700">
                    Exemplo: {info.exemplo}
                  </p>
                </div>
              )
            })}
          </div>

          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <Hint>
              Na porta E, procure a única linha em que <strong>todas</strong> as entradas são V. Nas outras, a saída é F.
            </Hint>
            <Hint>
              Na porta OU, procure a única linha em que <strong>todas</strong> as entradas são F. Nas outras, a saída é V.
            </Hint>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600">
            <Info size={14} aria-hidden="true" />
            <span>
              Dica de estudo: a expressão <span className="kbd">A ∧ B</span> pode ser lida como “A <strong>e</strong> B”;{' '}
              <span className="kbd">A ∨ B</span> como “A <strong>ou</strong> B”; e <span className="kbd">¬A</span> como
              “<strong>não</strong> A”.
            </span>
            <ArrowRight size={14} className="ml-auto hidden sm:block" aria-hidden="true" />
          </div>
        </Card>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
          <CircleCheck size={14} aria-hidden="true" /> Cada porta correta vale 10 pontos.
        </span>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
          <Check size={14} aria-hidden="true" /> Tabela revelada após o acerto.
        </span>
      </div>
    </Layout>
  )
}
