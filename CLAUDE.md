# App de idiomas (nombre provisional)
 
Web interactiva para aprender y repasar idiomas con audio, imágenes y repetición espaciada. Proyecto personal, todo con herramientas gratuitas.
 
## Usuarios
 
- Dos usuarios: Carlo (desarrollador) y su novia. Cada uno tiene su propio progreso → **multiusuario desde el principio**.
- La interfaz va en **español**, también los significados de las palabras. Las fuentes (CC-CEDICT) vienen en inglés: las traducciones al español están en `data/i18n/zh-hsk1.es.json` (por carácter) y el script del seed las usa como `glosses`, guardando el inglés en `glossesEn`. Si se añaden palabras, hay que traducirlas ahí (el script avisa de las que faltan).
## Prioridad de idiomas
 
1. **Chino mandarín (simplificado)**: desde cero, lo aprenden los dos juntos. **Es el idioma principal del MVP.**
2. **Ruso**: repaso de nivel A1 para Carlo (tenía base: alfabeto, presente, prepositivo; le cuestan las terminaciones y los casos).
3. **Alemán**: en el futuro. No se implementa nada específico todavía, pero el diseño no debe impedirlo.
## Stack
 
- **Vite + React + TypeScript** (SPA) + **Tailwind** + **shadcn/ui**. Despliegue estático en Cloudflare Pages o Vercel.
- Rutas con React Router (o TanStack Router). Nada de Next.js: no hace falta SSR ni API propia.
- Componentes de UI: usar shadcn/ui (`npx shadcn@latest add …`) antes de crear componentes propios.
- Si en el futuro hay lecciones largas en MDX: `@mdx-js/rollup` en Vite, sin cambiar de framework.
- **Supabase** (plan gratuito): auth + tablas de progreso por usuario. Ojo: los proyectos gratuitos se pausan tras un tiempo sin actividad.
- **IndexedDB** (Dexie + `useLiveQuery`) como caché local y para funcionar offline; se sincroniza con Supabase.
- **ts-fsrs**: repetición espaciada (el algoritmo FSRS de Anki).
- **Web Speech API**:
  - `speechSynthesis` para TTS (voces `zh-CN`, `ru-RU`, `de-DE`).
  - `SpeechRecognition` para comprobar la pronunciación de forma aproximada ("¿el reconocedor entendió lo que tocaba?"). No es una evaluación fonética real; no venderlo como tal.
- **hanzi-writer**: animación del orden de trazos y modo quiz para practicar la escritura de caracteres.
- Sin VPS. El audio de las palabras se pregenera con `scripts/build-audio.mjs [lang]` (voces neuronales de Edge vía `msedge-tts`, sin cuenta; para chino `zh-CN-XiaoxiaoNeural`) en `public/audio/<lang>/` y se guarda la ruta en `Entry.audio`. Los nombres de archivo son los code points en hex (`的` → `7684.mp3`, ver `scripts/lib/audio-path.mjs`). El script salta los archivos que ya existen. La app reproduce el MP3 y, si no hay o falla, usa `speechSynthesis` del dispositivo (`say()` en `src/lib/speech.ts`). Brave en escritorio no trae voces chinas propias, por eso hace falta el MP3.
## Fuentes de datos
 
| Idioma | Fuente | Uso |
|---|---|---|
| ru, de | kaikki.org (wiktextract, Wiktionary en inglés; CC BY-SA) | lemas, formas flexionadas con etiquetas, acento, IPA, audio de Wikimedia |
| zh | CC-CEDICT (CC BY-SA) | caracteres, pinyin con tonos, definiciones |
| zh | listas HSK (p. ej. el repo `complete-hsk-vocabulary`) | qué palabras entran y en qué nivel |
| zh | datos de trazos de hanzi-writer (derivados de Make Me a Hanzi; revisar licencia) | orden de trazos |
| todos | Wikimedia Commons / Lingua Libre | audio de nativos cuando exista |
| todos | Openverse / Wikimedia Commons / emoji | imágenes para vocabulario concreto |
 
- Los volcados grandes van en `data/raw/` (**en `.gitignore`**). Los scripts generan semillas JSON pequeñas en `data/seed/`, que sí van al repo.
- **Pendiente:** seed de vocabulario ruso A1 desde kaikki (`seed-ru-a1.json`) para el Repaso de ruso. Un `scripts/build-seed.mjs` y una lista `words-ru-a1.tsv` existieron en otro sitio, pero **no están en este repo**: o se recuperan o se escriben de nuevo.
- `scripts/build-seed-zh.mjs` (Node sin dependencias) genera `data/seed/seed-zh-hsk1.json` a partir de la banda 1 de HSK 3.0 de `complete-hsk-vocabulary` (506 palabras, ordenadas por frecuencia; pinyin y significados ya vienen de CC-CEDICT, así que no hace falta el volcado de CEDICT). Si falta el JSON de origen, lo descarga en `data/raw/`. Las palabras con varias lecturas se resuelven con una heurística y una lista `OVERRIDES` a mano: si una palabra sale con la lectura equivocada, añadirla ahí.
## Curso (lecciones)

- Contenido en `content/<lang>/`: `course.ts` (unidades y lecciones), `glossary.ts`, y por unidad los `.mdx` de teoría y un `exercises.ts`. Tipos en `src/course/types.ts`.
- La teoría es MDX con componentes propios (registrados en `src/course/mdx/components.tsx`): `<Say p="ma3" />` (sílaba con audio), `<SayRow items="ma1 ma2" />`, `<SayWord w="你好" p="nǐ hǎo" t="hola" />`, `<Term id="tono">` (glosario), `<Note kind="tip|trap">`, `<ToneChart />`, `<StrokeDemo char="人" />`. Un componente nuevo hay que registrarlo ahí o la lección falla al cargar.
- Tras añadir o cambiar lecciones: `node scripts/build-lesson-audio.mjs zh` genera el audio de sílabas (`public/audio/zh/syl/`) y de palabras/frases que falten (`--dry` para ver qué carácter usa cada sílaba).
- Progreso en `lesson_progress` (Supabase) + `db.lessonProgress` (Dexie), sincronizado por `syncUserData` en `src/lib/sync.ts`.
- Ruso: `content/ru/` (4 unidades: bases, plural, tiempos verbales, casos). Las palabras rusas se escriben con el acento marcado (U+0301, `кни́га`); el audio se genera sin él y las respuestas escritas lo ignoran (`src/course/answers.ts`). Ejercicio `type` para escribir terminaciones. Audio: `node scripts/build-lesson-audio.mjs ru`.

## Modelo de datos (agnóstico del idioma)
 
- `Entry`: `id` (`lang:lemma:pos`), `lang`, `lemma`, `level`, `topic`, `pos`, `glosses[]`, `audio[]`, `image?` y un bloque específico por idioma:
  - ru/de: `stressed`, `gender`, `animate`, `aspect`, `aspectPartner`, `forms[{ form, tags[] }]`
  - zh: `simplified`, `traditional`, `pinyin` (con diacríticos), `pinyinNumbered`, `tones[]`, `strokeCount?`
- `Card`: estado FSRS por usuario y por (entrada, tipo de ejercicio).
- `Lesson`: Markdown/MDX por idioma (la gramática es lo que cambia entre idiomas).
- Cada idioma tiene un **adaptador** que sabe generar sus ejercicios; el motor (tarjetas, audio, progreso, FSRS) es común.
## MVP (en este orden)
 
1. Auth con Supabase + selector de idioma.
2. **Chino HSK 1**: tarjetas carácter → pinyin/significado y significado → carácter, con audio.
3. **Tonos**: oír una sílaba y elegir el tono; pinyin aceptado con números (`ni3`) o con diacríticos (`nǐ`).
4. **Escritura**: hanzi-writer en modo quiz para los caracteres de las tarjetas.
5. **Ruso**: ejercicio de terminaciones ("pon **книга** en prepositivo") generado a partir de `forms` + tarjetas de vocabulario.
6. Repetición espaciada con FSRS en todo lo anterior.
Pasos 1–4 y 6 hechos para chino (tarjetas, tonos, escritura, FSRS, audio pregenerado).

**Ampliación (decidida por Carlo):** las tarjetas solas no bastan para empezar desde cero. El plan pasa a ser un curso con unidades, lecciones con teoría, ejercicios variados, tests y una página de progreso. Ver **[docs/ROADMAP.md](docs/ROADMAP.md)**: es la fuente de verdad del alcance y de las fases. Las tarjetas actuales pasan a ser el "Repaso" del curso.

Sigue fuera: ligas, alemán, app nativa (más adelante, Capacitor o PWA).
 
## Reglas de trabajo
 
- **Fases cortas a propósito.** El riesgo de este proyecto es pasarse meses construyendo la herramienta y no estudiar (ya pasó con otro proyecto personal). Regla: se trabaja por las fases de `docs/ROADMAP.md`; cada fase deja algo usable y se usa unos días antes de empezar la siguiente. El contenido (lecciones) va por delante del código. Si una petición se sale de la fase actual, avisar antes de ponerse con ella.
- Las respuestas en ruso se comprueban **sin tener en cuenta el acento tónico**: `s.normalize('NFD').replace(/́/g, '').normalize('NFC')`. Ojo: no quitar otras marcas combinantes, que romperían ё y й.
- Las respuestas en chino aceptan el pinyin con o sin espacios, y con números o diacríticos.
- Todo debe seguir siendo gratis: si algo necesita un servicio de pago, proponer una alternativa.
- **Mobile first**: se usará sobre todo en el móvil. Los estilos base son los del móvil y se amplían con `sm:`/`md:`/`lg:`. Controles táctiles de 44 px como mínimo (los botones e inputs de shadcn ya están ajustados: grandes por defecto, compactos solo con `pointer-fine`). Respetar las zonas seguras (`env(safe-area-inset-*)`), usar `dvh` en lugar de `vh` y nada de interacciones que solo funcionen con hover. Al añadir componentes nuevos de shadcn, ajustar igual sus tamaños.
- **Código siempre en inglés**: comentarios, nombres de funciones/variables/archivos, tablas, columnas, políticas RLS, migraciones, mensajes de error internos y de consola, comentarios de `.env`/`.gitignore`. Lo único en español son los textos que ve el usuario en la interfaz.

## Estado y pendientes (actualizar al cerrar cada tarea)

- **Sincronización**: se encolan los cambios durante un envío y cada intento de lección o test se registra con un identificador propio. La migración `20261205000000_lesson_attempts.sql` ya está aplicada en Supabase (el trigger `record_lesson_attempt` actualiza `lesson_progress`).
- **Clasificación**: tabla entre usuarios registrados, con un punto por lección o test aprobado y filtros de chino y ruso. Los nombres visibles y totales se obtienen con `get_leaderboard` en Supabase.
- **Curso interactivo**: selector de tema, gráfico de tonos seleccionable, ejemplos con imagen y audio, y tests con nota por tema en la Unidad 1 de chino y las cuatro unidades de ruso. Próximas unidades e historial detallado en `docs/ROADMAP.md`.
- **Hecho**: chino (Unidad 1 de pronunciación + repaso HSK 1 con tarjetas, tonos y escritura, significados en español) y ruso (4 unidades: bases, plural, tiempos verbales, casos). Contenido revisado una vez por otra IA y corregido; **nunca revisado por un nativo**.
- **Despliegue**: Vercel desde GitHub (`main`), con `vercel.json` para las rutas del SPA. Variables en Vercel: solo `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`. Un commit no despliega: hace falta `git push`.
- **Supabase**: proyecto `tvlbmtdkmmlawdmolmzw`, accesible por el MCP de `.mcp.json`. Migraciones en `supabase/migrations/` (aplicarlas con el MCP y guardar copia ahí). Las migraciones no deben borrar nada sin preguntar (Carlo rechazó una con `drop trigger`).
- Pendiente de Carlo en el dashboard de Supabase: Site URL / Redirect URLs con la URL de Vercel; desactivar registros nuevos cuando estén las dos cuentas; activar la protección de contraseñas filtradas.
- Pendiente de comprobar de oído: el audio de 6 sílabas hechas con caracteres polifónicos (女, 喝, 大, 踏, 好, 远; ver `POLYPHONIC_OK` en `scripts/build-lesson-audio.mjs`).
- Pendiente de contenido: Repaso de vocabulario ruso (falta el seed A1), dativo e instrumental en ruso, Unidad 2 de chino (frases básicas) y el filtro del Repaso por lecciones hechas (ver `docs/ROADMAP.md`).
- Audio: Brave de escritorio no trae voces chinas; por eso se usan MP3 pregenerados.
- Entorno: Windows con Git Bash; los heredocs de bash pueden romper comillas y barras invertidas, así que para editar con scripts es mejor escribir el archivo con la herramienta de escritura.
