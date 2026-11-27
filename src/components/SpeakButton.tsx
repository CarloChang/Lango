import { useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { getLanguage } from '@/lib/languages'
import { say, type SpeechLang } from '@/lib/speech'
import { cn } from '@/lib/utils'

type Props = {
  text: string
  lang: SpeechLang
  /** Pre-generated recording; falls back to the device voice. */
  audio?: string
  label?: string
  className?: string
  size?: 'icon' | 'icon-lg'
}

export function SpeakButton({ text, lang, audio, label = 'Escuchar', className, size = 'icon-lg' }: Props) {
  const [noVoice, setNoVoice] = useState(false)

  async function play() {
    const played = await say(text, lang, audio)
    setNoVoice(!played)
    if (!played) {
      // Fixed id: tapping again replaces the toast instead of stacking copies.
      toast.warning(`Este navegador no tiene voz en ${getLanguage(lang).name.toLowerCase()}`, {
        id: `no-voice-${lang}`,
        description: 'Instálala en los ajustes de voz del sistema y reinicia el navegador.',
      })
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size={size}
      aria-label={label}
      className={cn('rounded-full', className)}
      onClick={play}
    >
      {noVoice ? <VolumeX /> : <Volume2 />}
    </Button>
  )
}
