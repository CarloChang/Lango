# Roadmap: de tarjetas sueltas a un curso con progreso

## Por qué

Con solo tarjetas, un principiante absoluto aprende caracteres sin saber pinyin, tonos ni cómo se forma una frase. El objetivo pasa a ser un **curso con camino**: unidades que van de menos a más, con teoría, pronunciación, gramática, vocabulario en contexto, ejercicios de muchos tipos y tests, y una página de progreso que muestre la mejora.

Lo que ya existe no se tira, se reorganiza:

| Hoy | En el curso |
|---|---|
| Tarjetas de las 506 palabras por frecuencia | **Repaso**: solo entran las palabras de las lecciones ya hechas |
| Tonos y escritura sueltos | Tipos de ejercicio dentro de las lecciones, y también en el repaso |
| Audio pregenerado | Igual, más audio de sílabas sueltas y de frases de ejemplo |

## Principios del curso

Valen para todos los idiomas (chino ahora, ruso después, alemán algún día).

1. **Primero se aprende a leer y pronunciar, luego el resto.** En chino: pinyin y tonos antes que caracteres. En ruso: alfabeto cirílico y acento antes que gramática.
2. **Pronunciación explicada para un hispanohablante.** Cada sonido se compara con el español ("x" se parece a una "s" con la lengua más atrás; "q" es como una "ch" con aire) y siempre con audio. Cada palabra nueva muestra su pinyin, una nota de pronunciación cuando tenga trampa y su audio.
3. **Terminología explicada, nunca dada por sabida.** Términos como *sílaba, inicial, final, tono, sujeto, verbo, objeto, adjetivo, aspecto, partícula, clasificador, radical, trazo* (y en ruso *caso, género, aspecto perfectivo*) tienen una explicación corta en un **glosario**. En las lecciones aparecen subrayados y al tocarlos se ve la explicación.
4. **Gramática con nombres que conocemos.** Se parte de lo que se haría en español y se explica cómo lo hace el chino. Por ejemplo, "tiempos verbales": el chino no conjuga, usa marcas de aspecto y palabras de tiempo (pasado con 了 / 过 / 没, futuro con 要 / 会 / 明天, acción en curso con 在 / 正在). Lo mismo con adjetivos (很 + adjetivo, sin 是), comparativos (比), preguntas, negación, etc.
5. **De menos a más.** Cada lección usa solo lo ya visto más lo nuevo, y repasa lo anterior en sus ejercicios.
6. **Frases útiles desde muy pronto.** Saludar, dar las gracias, pedir perdón, decir que no entiendes… aparecen en la Unidad 2 aunque la gramática se explique más tarde.
7. **Ayudas visuales.** Las lecciones usan diagramas y ejemplos con imagen y audio. Los tests de chino y ruso reutilizan las imágenes para reconocer caracteres o elegir una forma en contexto.

## Reglas del curso (decididas)

- **Desbloqueo recomendado, no obligatorio.** El camino marca qué toca, pero se puede abrir cualquier lección.
- **Aprobado: 80 %** en los tests.
- **5–8 palabras nuevas por lección**, además de los puntos de gramática que introduzca.

## La regla anti-procrastinación sigue viva

El CLAUDE.md avisa del riesgo de pasar meses construyendo y no estudiar. Se amplía el alcance, pero por **fases cortas**:

- Cada fase deja algo usable por sí solo.
- Entre fases: **usarlo unos días** y anotar qué falla antes de empezar la siguiente.
- El contenido (lecciones) va por delante del código: mejor 3 lecciones buenas que un motor perfecto sin lecciones.

## Estructura del curso

```
Curso (zh)
└── Unidad (p. ej. "Saludos y frases básicas")
    ├── Lección 1..n
    │   ├── Teoría (MDX: explicación, tablas, diagramas, audio, ejemplos)
    │   ├── Vocabulario nuevo (ids de Entry; audio y nota de pronunciación)
    │   ├── Puntos de gramática que introduce
    │   └── Práctica (lista de ejercicios tipados)
    └── Test de unidad (nota; 80 % para darla por superada)
```

Cada lección se completa en 5–10 minutos con el móvil.

## Tipos de ejercicio

Un motor común; cada ejercicio es un objeto tipado y se corrige solo.

| Tipo | Ejemplo | Fuente |
|---|---|---|
| Escuchar y elegir pinyin | Oyes *bā* o *pā*: ¿cuál es? (pares que se confunden) | Generado, audio de sílabas |
| Tonos | Ya existe | Generado |
| Escribir pinyin | Oyes y escribes `ni3 hao3` | Generado |
| Elección múltiple | ¿Qué significa 你好? | Generado desde el vocabulario |
| Imagen y elección | Ves una flor y eliges 花 | Escrito a mano para el test piloto |
| Escuchar y elegir | Oyes una palabra, eliges el carácter | Generado + audio |
| Emparejar | 4 caracteres ↔ 4 significados | Generado |
| Ordenar la frase | 我 / 是 / 学生 → 我是学生 | Escrito a mano por lección |
| Completar el hueco | 你叫___名字? → 什么 | Escrito a mano por lección |
| Traducir (elegir piezas) | "Soy estudiante" → bloques en chino | Escrito a mano por lección |
| Escritura | Ya existe (hanzi-writer) | Generado |

## Progreso

- **Lecciones**: completadas y mejor nota.
- **Vocabulario**: palabras vistas / aprendidas / dominadas (según el estado FSRS).
- **Gramática**: puntos vistos y acierto en sus ejercicios.
- **Tests**: historial de notas por unidad.
- **Constancia**: días estudiados y repasos por día (necesita guardar un log de repasos).

## Modelo de datos (añadidos)

Contenido, en el repo (no en la base de datos):

- `content/<lang>/units.ts`: unidades y orden.
- `content/<lang>/<unidad>/<lección>.mdx`: teoría, con frontmatter (`id`, `title`, `words`, `grammar`).
- `content/<lang>/<unidad>/<lección>.exercises.ts`: ejercicios escritos a mano.
- `content/<lang>/grammar.ts`: catálogo de puntos de gramática (`id`, `title`, `pattern`, `explanation`).
- `content/<lang>/glossary.ts`: términos (`id`, `term`, `short`, `long?`).
- `content/<lang>/pronunciation.ts`: notas de pronunciación por sonido (inicial / final / letra) para enlazarlas desde las palabras.

Progreso, en Supabase (con RLS como `cards`):

- `lesson_progress (user_id, lesson_id, status, best_score, completed_at)`
- `test_attempts (user_id, test_id, score, answers jsonb, created_at)`
- `review_logs (user_id, entry_id, exercise, grade, reviewed_at)` para estadísticas y constancia.

`cards` no cambia: los puntos de gramática pueden tener su propia tarjeta (`exercise = 'zh-grammar'`, `entry_id = 'zh:grammar:<id>'`).

## Contenido: de dónde sale

- **Vocabulario**: el seed HSK 1 ya existente; más adelante HSK 2.
- **Gramática**: listas de puntos de HSK 1–2 como guía (p. ej. Chinese Grammar Wiki de AllSet Learning, *revisar su licencia antes de copiar texto*; usarla como referencia y redactar explicaciones propias).
- **Frases de ejemplo**: Tatoeba (frases reales de nativos, CC BY 2.0 FR) filtradas a vocabulario ya visto. Evita frases inventadas con errores.
- **Audio**: el mismo pipeline (`scripts/build-audio.mjs`) para sílabas sueltas (Unidad 1) y frases.
- **Redacción**: Claude escribe el borrador de cada lección; se revisa al usarla. Ninguno de los dos es nativo, así que las frases de ejemplo salen de fuentes reales, no inventadas.

## Unidades de chino (borrador)

### Unidad 1: Leer y pronunciar (pinyin y tonos)

Sin caracteres hasta la última lección. Todo con audio y comparando con el español.

1. **Cómo funciona el chino**: caracteres, pinyin y tonos. Terminología: *sílaba = inicial + final + tono*.
2. **Los cuatro tonos y el neutro**: diagrama del contorno de cada tono, *mā má mǎ mà ma*.
3. **Finales simples**: a, o, e, i, u, ü (la ü no existe en español: "i" con labios de "u").
4. **Iniciales fáciles**: b p m f d t n l g k h. Aspiración: b/p, d/t, g/k (en español no existe la diferencia).
5. **Iniciales difíciles**: j q x · zh ch sh r · z c s (las que más cuestan a un hispanohablante).
6. **Finales compuestas y nasales**: ai ei ao ou · an en ang eng ong · finales con i-, u-, ü-.
7. **Reglas de escritura del pinyin**: dónde va la tilde, ü tras j q x y, y/w al inicio.
8. **Cambios de tono**: 3.º + 3.º, 不 y 一.
9. **Primer contacto con los caracteres**: trazos básicos, orden de trazos, qué es un radical.

Test de la Unidad 1 disponible: 24 ejercicios de escucha, tonos, cambios de tono, pinyin escrito, parejas y reconocimiento de caracteres. Incluye 10 preguntas con imagen y desglosa la nota por tema. Las 15 imágenes del curso se generaron para Lango y se guardan en `public/images/zh/unit-01/`.

### Unidades siguientes (HSK 1, se ajustan al escribirlas)

2. **Saludos y frases básicas**: 你好, 谢谢 / 不客气, 对不起 / 没关系, 再见, 我叫…, 我不懂. Terminología: *sujeto, verbo*.
3. **Ser y presentarse**: 是, preguntas con 吗, negación con 不. Orden básico sujeto–verbo–objeto.
4. **Números y edad**: 一–十, 几, 岁, 多大.
5. **Familia y posesión**: 的, 有 / 没有, *clasificador* 个.
6. **Preguntas**: 什么, 谁, 哪 / 哪儿, 呢.
7. **Adjetivos y descripciones**: 很 + adjetivo (sin 是), 太…了, 喜欢.
8. **Comida y compras**: 想, 要, 多少钱, 块.
9. **La hora y el día**: 现在, 点, 今天 / 明天, 星期. Palabras de tiempo al inicio de la frase.
10. **Dónde está y cómo ir**: 在 + lugar, 去 / 来, 坐 + transporte.
11. **El pasado**: 了 (acción completada), 没 para negar el pasado, 不 vs 没. Terminología: *aspecto*.
12. **Futuro y planes**: 要, 会, 想 + palabras de tiempo.

HSK 2 (después): 过 (experiencia), 在 / 正在 (acción en curso), 着, comparativos con 比, complementos de resultado y de grado (得), etc.

## Ruso (misma estructura)

Carlo tiene algo menos de un A1: sabe leer, presente, prepositivo; le cuestan las terminaciones y los casos. Tenía un roadmap propio con el que iba avanzando: **integrarlo aquí cuando lo pase**.

Borrador:

1. **Alfabeto y pronunciación**: letras que engañan (В, Н, Р, С, У, Х), vocales duras y blandas, signo blando y duro, **acento** y reducción de vocales (о → "a" sin acento).
2. **Terminología**: *género, caso, terminación, aspecto*, con ejemplos en español.
3. **Presente y pronombres** (repaso).
4. **Casos uno a uno**: nominativo → prepositivo (repaso) → acusativo → genitivo → dativo → instrumental. Cada uno: para qué sirve, preguntas que responde, terminaciones en tabla, práctica con el ejercicio de terminaciones del MVP original.
5. **Pasado** y **aspecto** (perfectivo / imperfectivo), **futuro**.
6. **Adjetivos** y concordancia.

## Fases

Cada fase termina con: **usarla unos días** → anotar fallos → siguiente.

### Fase 1: Camino, lecciones con teoría y pronunciación ✅
- [x] Página del curso: unidades y lecciones en orden, con la siguiente lección recomendada destacada.
- [x] Reproductor de lección: teoría (MDX) → práctica → resultado (80 % para superarla).
- [x] Componentes para la teoría: `<Say>`, `<SayRow>`, `<SayWord>`, `<ToneChart>`, `<Term>`, `<Note>`, `<StrokeDemo>`.
- [x] Glosario básico (`content/zh/glossary.ts`).
- [x] Audio de sílabas y frases de las lecciones (`scripts/build-lesson-audio.mjs`).
- [x] Tabla `lesson_progress` + sincronización.
- [x] Contenido: **Unidad 1 completa** (9 lecciones, 75 ejercicios de lección).
- [x] Selector de tema en la navegación: automático según idioma (rojo en chino, azul en ruso), tema original y selección manual guardada en el navegador.
- [ ] ~~Las tarjetas pasan a ser Repaso: solo palabras de lecciones completadas.~~ Movido a la Fase 2: la Unidad 1 no introduce vocabulario HSK, así que el filtro dejaría el repaso vacío. Se hace junto con la Unidad 2.

### Fase 2: Ejercicios variados y frases básicas
- [ ] El Repaso solo usa las palabras de las lecciones completadas (con opción de "modo libre" con todo HSK 1).
- [x] Motor de ejercicios con escucha, elección múltiple, imágenes, parejas y pinyin escrito. Probado en el piloto de chino.
- [ ] Ejercicios escritos a mano: ordenar frase, completar hueco, traducir con bloques.
- [ ] Frases de Tatoeba para HSK 1 (script en `scripts/`), con audio pregenerado.
- [ ] Contenido: Unidades 2–3.

### Fase 3: Tests
- [x] Piloto del test de la Unidad 1 de chino con nota (80 % para superar el test). Guarda la mejor nota en el progreso existente con el identificador `zh-u1-test`.
- [x] Tests de las cuatro unidades de ruso, de seis preguntas cada uno. Guardan la mejor nota por unidad en el progreso existente.
- [ ] Ampliar los tests a las próximas unidades e incorporar variantes de las preguntas en cada intento.
- [ ] Test de repaso mixto (todo lo visto, para ver si se ha olvidado).
- [ ] Tabla `test_attempts` para el historial y el detalle de las respuestas por intento.
- [ ] Contenido: Unidades 4–7.

### Fase 4: Progreso
- [x] Clasificación entre usuarios registrados, general y por idioma. Cada lección o test publicado suma un punto al aprobarlo con al menos 80 %. Los empates comparten puesto. Al publicar nuevas unidades, actualizar el catálogo que usa la función de clasificación en Supabase.
- [ ] Tabla `review_logs` (se guarda cada repaso).
- [ ] Página de progreso: lecciones, vocabulario por estado, gramática, notas de tests, días estudiados.
- [ ] Contenido: Unidades 8–12.

### Fase 5: Ruso con la misma estructura (adelantada a petición de Carlo)
- [x] Unidad 1 · Bases: acento, reducción, ensordecimiento, blandas; género y qué es un caso.
- [x] Unidad 2 · Plural: regular (regla de las 7 letras) y especiales.
- [x] Unidad 3 · Tiempos verbales: presente (1.ª y 2.ª conjugación), pasado, aspecto, futuro.
- [x] Unidad 4 · Casos: prepositivo (repaso), acusativo (cosas, personas, dirección), genitivo, cantidades.
- [x] Ejercicio de escribir la respuesta (terminaciones), sin tener en cuenta el acento.
- [x] Ejemplos con imágenes y audio y tests de acento, género, plural, verbos y casos. Las 18 imágenes se generaron para Lango y se guardan en `public/images/ru/examples/`.
- [ ] Dativo e instrumental; genitivo y acusativo plural de animados; adjetivos en todos los casos.
- [ ] Integrar el roadmap de ruso de Carlo.
- [ ] Seed A1 de ruso para el Repaso (falta `scripts/build-seed.mjs` y la lista de palabras: ver CLAUDE.md).

### Más adelante
- [ ] Imágenes para el vocabulario concreto (Openverse / Wikimedia / emoji).
- [ ] HSK 2.
