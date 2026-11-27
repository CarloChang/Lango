import { useEffect, useRef, useState } from 'react'
import HanziWriter from 'hanzi-writer'
import { Play } from 'lucide-react'
import { Button } from '@/components/ui/button'

const SIZE = 120

/** Shows a character and animates its stroke order on demand. */
export function StrokeDemo({ char, label }: { char: string; label?: string }) {
  const target = useRef<HTMLDivElement>(null)
  const writer = useRef<HanziWriter | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const el = target.current
    if (!el) return
    writer.current = HanziWriter.create(el, char, {
      width: SIZE,
      height: SIZE,
      padding: 8,
      strokeAnimationSpeed: 1,
      delayBetweenStrokes: 300,
      strokeColor: '#171717',
      radicalColor: '#2563eb',
      onLoadCharDataError: () => setFailed(true),
    })
    return () => {
      writer.current = null
      el.replaceChildren()
    }
  }, [char])

  return (
    <span className="not-prose my-2 mr-3 inline-flex flex-col items-center gap-1 align-top">
      <span className="rounded-xl border bg-card" style={{ width: SIZE, height: SIZE }}>
        {failed ? (
          <span lang="zh-CN" className="flex size-full items-center justify-center font-hanzi text-6xl">
            {char}
          </span>
        ) : (
          <span ref={target} className="block" />
        )}
      </span>
      {label && <span className="text-xs text-muted-foreground">{label}</span>}
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={failed}
        onClick={() => writer.current?.animateCharacter()}
      >
        <Play /> Trazos
      </Button>
    </span>
  )
}
