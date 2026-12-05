import { readFile, readdir } from 'node:fs/promises'
import { createServer } from 'vite'

const migrations = new URL('../supabase/migrations/', import.meta.url)
const filenames = (await readdir(migrations)).filter((name) => name.endsWith('.sql')).sort().reverse()
let catalog
for (const filename of filenames) {
  const sql = await readFile(new URL(filename, migrations), 'utf8')
  const units = sql.match(/units\(lang, unit_id, lesson_count\) as \(\s*values ([\s\S]*?)\n\s*\),/)
  if (!units) continue
  const threshold = sql.match(/p\.best_score\s*>=\s*(\d+(?:\.\d+)?)/)
  const activities = [...units[1].matchAll(/\('([^']+)',\s*'([^']+)',\s*(\d+)\)/g)]
    .flatMap(([, lang, unit, count]) => [
      ...Array.from({ length: Number(count) }, (_, index) => `${lang}:${unit}-l${index + 1}`),
      `${lang}:${unit}-test`,
    ]).sort()
  catalog = { threshold: Number(threshold?.[1]), activities }
  break
}

if (!catalog) throw new Error('Could not find the leaderboard catalog in the Supabase migrations.')

const server = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, ws: false },
})
try {
  const { getCourse } = await server.ssrLoadModule('/src/course/registry.ts')
  const { PASS_SCORE } = await server.ssrLoadModule('/src/course/types.ts')
  const { LANGUAGES } = await server.ssrLoadModule('/src/lib/languages.ts')
  const activities = LANGUAGES.flatMap(({ code }) => {
    const course = getCourse(code)?.course
    return course?.units.flatMap((unit) => [
      ...unit.lessons.map((lesson) => `${code}:${lesson.id}`),
      ...(unit.test ? [`${code}:${unit.test.id}`] : []),
    ]) ?? []
  }).sort()

  if (PASS_SCORE !== catalog.threshold || JSON.stringify(activities) !== JSON.stringify(catalog.activities)) {
    throw new Error('The leaderboard SQL catalog or pass score differs from the published courses. Update it in a new migration.')
  }
} finally {
  await server.close()
}
