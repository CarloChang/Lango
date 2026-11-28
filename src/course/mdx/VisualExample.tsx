import type { ReactNode } from 'react'
import { courseImages } from '../../../content/course-images'
import { useCourseLang } from './context'
import { SayWord } from './Say'

export function VisualExamples({ children }: { children: ReactNode }) {
  return (
    <div className="not-prose my-4 grid gap-3 min-[360px]:grid-cols-2 md:grid-cols-[repeat(auto-fit,minmax(0,1fr))]">
      {children}
    </div>
  )
}

export function VisualExample({ w, image, p, t }: { w: string; image: string; p?: string; t: string }) {
  const lang = useCourseLang()
  const photo = courseImages[lang]?.[image]

  return (
    <figure className="flex min-w-0 flex-col overflow-hidden rounded-xl border bg-card">
      {photo && (
        <img
          src={photo.src}
          alt={photo.alt}
          width={768}
          height={512}
          loading="lazy"
          decoding="async"
          className="aspect-[3/2] w-full bg-muted object-cover"
        />
      )}
      <figcaption className="flex flex-1 flex-col justify-between gap-2 p-2.5 sm:p-3">
        <p className="text-sm text-muted-foreground">{t}</p>
        <SayWord w={w} p={p} />
      </figcaption>
    </figure>
  )
}
