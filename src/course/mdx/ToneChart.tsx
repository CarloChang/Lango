import { syllableAudioUrl } from '@/course/audio'
import { playFile } from '@/lib/speech'

// Pitch on Chao's 1-5 scale: 5 is the top of your voice, 1 the bottom.
const TONES = [
  { tone: 1, mark: 'ā', name: '1.º · alto y plano', points: [5, 5], color: '#2563eb' },
  { tone: 2, mark: 'á', name: '2.º · sube', points: [3, 5], color: '#16a34a' },
  { tone: 3, mark: 'ǎ', name: '3.º · baja y sube', points: [2, 1, 4], color: '#d97706' },
  { tone: 4, mark: 'à', name: '4.º · cae', points: [5, 1], color: '#dc2626' },
]

const W = 300
const H = 180
const PAD_L = 28
const PAD_R = 12
const PAD_Y = 16

const y = (level: number) => PAD_Y + ((5 - level) / 4) * (H - 2 * PAD_Y)

/** Pitch contour of the four tones; tap a curve's label to hear it on "ma". */
export function ToneChart() {
  return (
    <figure className="not-prose my-4">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full max-w-md text-muted-foreground"
        role="img"
        aria-label="Altura de la voz en los cuatro tonos: el primero se mantiene arriba, el segundo sube, el tercero baja y luego sube, el cuarto cae de arriba abajo."
      >
        {[1, 2, 3, 4, 5].map((level) => (
          <g key={level}>
            <line x1={PAD_L} x2={W - PAD_R} y1={y(level)} y2={y(level)} stroke="currentColor" strokeOpacity={0.2} />
            <text x={PAD_L - 10} y={y(level) + 4} fontSize="11" textAnchor="middle" fill="currentColor">
              {level}
            </text>
          </g>
        ))}
        {TONES.map(({ tone, points, color }) => {
          const step = (W - PAD_L - PAD_R - 20) / (points.length - 1)
          const d = points.map((level, i) => `${i === 0 ? 'M' : 'L'} ${PAD_L + 10 + i * step} ${y(level)}`).join(' ')
          return <path key={tone} d={d} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
        })}
      </svg>
      <figcaption className="mt-2 grid grid-cols-2 gap-2 text-sm">
        {TONES.map(({ tone, mark, name, color }) => (
          <button
            key={tone}
            type="button"
            onClick={() => void playFile(syllableAudioUrl('zh', `ma${tone}`))}
            className="flex min-h-11 items-center gap-2 rounded-lg border px-3 text-left hover:bg-accent active:bg-accent"
          >
            <span className="size-3 shrink-0 rounded-full" style={{ background: color }} aria-hidden />
            <span>
              <span className="font-semibold">m{mark}</span> · {name}
            </span>
          </button>
        ))}
      </figcaption>
      <p className="mt-2 text-xs text-muted-foreground">5 = lo más agudo de tu voz, 1 = lo más grave. Toca un tono para oírlo.</p>
    </figure>
  )
}
