import { useState } from 'react'
import { ExerciseLayout } from '@/components/ExerciseLayout'
import { GradeButtons } from '@/components/GradeButtons'
import { SpeakButton } from '@/components/SpeakButton'
import { Button } from '@/components/ui/button'
import type { ZhEntry } from '@/lib/entry'
import { say } from '@/lib/speech'
import type { ExerciseProps } from '@/study/types'

type Direction = 'char-meaning' | 'meaning-char'

function Hanzi({ entry }: { entry: ZhEntry }) {
  return (
    <p lang="zh-CN" className="font-hanzi text-7xl leading-tight sm:text-8xl">
      {entry.simplified}
    </p>
  )
}

function Glosses({ entry }: { entry: ZhEntry }) {
  return (
    <ul lang="en" className="flex max-w-md flex-col gap-1 text-lg">
      {entry.glosses.map((gloss) => (
        <li key={gloss}>{gloss}</li>
      ))}
    </ul>
  )
}

function Flashcard({ entry, card, onAnswer, direction }: ExerciseProps<ZhEntry> & { direction: Direction }) {
  const [revealed, setRevealed] = useState(false)

  function reveal() {
    setRevealed(true)
    void say(entry.simplified, 'zh', entry.audio[0])
  }

  return (
    <ExerciseLayout
      actions={
        revealed ? (
          <GradeButtons card={card} onAnswer={onAnswer} />
        ) : (
          <Button size="lg" className="w-full" onClick={reveal}>
            Mostrar respuesta
          </Button>
        )
      }
    >
      {direction === 'char-meaning' ? (
        <>
          <Hanzi entry={entry} />
          {revealed && (
            <>
              <div className="flex items-center gap-3">
                <p className="text-2xl">{entry.pinyin}</p>
                <SpeakButton text={entry.simplified} lang="zh" audio={entry.audio[0]} />
              </div>
              <Glosses entry={entry} />
            </>
          )}
        </>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">¿Cómo se escribe?</p>
          <Glosses entry={entry} />
          {revealed && (
            <>
              <Hanzi entry={entry} />
              <div className="flex items-center gap-3">
                <p className="text-2xl">{entry.pinyin}</p>
                <SpeakButton text={entry.simplified} lang="zh" audio={entry.audio[0]} />
              </div>
            </>
          )}
        </>
      )}
    </ExerciseLayout>
  )
}

export function CharMeaningExercise(props: ExerciseProps<ZhEntry>) {
  return <Flashcard {...props} direction="char-meaning" />
}

export function MeaningCharExercise(props: ExerciseProps<ZhEntry>) {
  return <Flashcard {...props} direction="meaning-char" />
}
