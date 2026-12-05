import HanziWriter, { type QuizOptions } from 'hanzi-writer'

type StrokeQuizOptions = {
  size: number
  showOutline: boolean
  showHintAfterMisses: number
  onLoad: () => void
  onError: () => void
  onComplete: NonNullable<QuizOptions['onComplete']>
}

export function mountStrokeQuiz(target: HTMLDivElement, char: string, options: StrokeQuizOptions) {
  let active = true
  const writer = HanziWriter.create(target, char, {
    width: options.size,
    height: options.size,
    padding: 12,
    showCharacter: false,
    showOutline: options.showOutline,
    showHintAfterMisses: options.showHintAfterMisses,
    highlightOnComplete: true,
    strokeColor: '#171717',
    drawingColor: '#171717',
    onLoadCharDataSuccess: () => { if (active) options.onLoad() },
    onLoadCharDataError: () => { if (active) options.onError() },
  })
  void writer.quiz({ onComplete: (result) => { if (active) options.onComplete(result) } })

  return {
    showStrokes(onComplete: () => void) {
      void writer.animateCharacter({ onComplete: ({ canceled }) => {
        if (active && !canceled) onComplete()
      } })
    },
    dispose() {
      active = false
      writer.cancelQuiz()
      target.replaceChildren()
    },
  }
}
