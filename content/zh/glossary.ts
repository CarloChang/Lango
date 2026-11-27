import type { GlossaryTerm } from '@/course/types'

export const zhGlossary: GlossaryTerm[] = [
  {
    id: 'caracter',
    term: 'Carácter (汉字 hànzì)',
    short: 'Cada "dibujo" del chino escrito. Un carácter es una sílaba y casi siempre tiene un significado propio: 人 = persona.',
  },
  {
    id: 'pinyin',
    term: 'Pinyin',
    short: 'Forma oficial de escribir la pronunciación del chino con letras latinas y marcas de tono: 你好 → nǐ hǎo. Sirve para aprender y para teclear, no sustituye a los caracteres.',
  },
  {
    id: 'mandarin',
    term: 'Mandarín (普通话 pǔtōnghuà)',
    short: 'El chino estándar: el que se enseña en las escuelas de China y el de los exámenes HSK. Hay otras lenguas chinas, como el cantonés, que suenan muy distinto.',
  },
  {
    id: 'simplificado',
    term: 'Chino simplificado',
    short: 'Versión de los caracteres con menos trazos, usada en China continental y Singapur. En Taiwán y Hong Kong se usan los tradicionales: 马 (simplificado) = 馬 (tradicional).',
  },
  {
    id: 'silaba',
    term: 'Sílaba',
    short: 'En chino, cada sílaba tiene tres partes: inicial + final + tono. hǎo = h + ao + tercer tono.',
  },
  {
    id: 'inicial',
    term: 'Inicial',
    short: 'La consonante con la que empieza la sílaba: la h de hǎo, la zh de zhōng. Algunas sílabas no tienen inicial (ài).',
  },
  {
    id: 'final',
    term: 'Final',
    short: 'Lo que va después de la inicial: la vocal o grupo de vocales, a veces con -n o -ng al final. En zhōng la final es ong.',
  },
  {
    id: 'tono',
    term: 'Tono',
    short: 'La "melodía" de la sílaba: si la voz se mantiene, sube, baja o cae. En chino cambia el significado: mā (madre) y mǎ (caballo) son palabras distintas.',
  },
  {
    id: 'tono-neutro',
    term: 'Tono neutro',
    short: 'Sílaba corta y suave, sin melodía propia. No lleva marca: la segunda sílaba de 妈妈 māma.',
  },
  {
    id: 'aspiracion',
    term: 'Aspiración',
    short: 'Soplo de aire que sale justo después de la consonante. En chino distingue palabras: b (sin soplo) y p (con soplo). En español no existe esta diferencia.',
  },
  {
    id: 'retrofleja',
    term: 'Consonante retrofleja',
    short: 'Se pronuncia con la punta de la lengua doblada hacia arriba y atrás, hacia el paladar: zh, ch, sh, r.',
  },
  {
    id: 'nasal',
    term: 'Final nasal',
    short: 'Final que acaba en -n o -ng. La -n es como la de "pan"; la -ng es la n de "tango" sin llegar a decir la g.',
  },
  {
    id: 'cambio-tono',
    term: 'Cambio de tono (sandhi)',
    short: 'Cuando un tono cambia por el que va detrás. Ejemplo: dos terceros tonos seguidos; el primero se dice como segundo: nǐ hǎo suena ní hǎo.',
  },
  {
    id: 'trazo',
    term: 'Trazo',
    short: 'Cada línea que se dibuja sin levantar el lápiz al escribir un carácter. 十 tiene 2 trazos; 口, 3.',
  },
  {
    id: 'orden-trazos',
    term: 'Orden de trazos',
    short: 'El orden fijo en que se escriben los trazos de un carácter. Sigue reglas (de arriba abajo, de izquierda a derecha…) y ayuda a escribir bien y a recordar.',
  },
  {
    id: 'radical',
    term: 'Radical',
    short: 'Componente con el que se clasifica un carácter en el diccionario. A menudo está relacionado con el significado: 女 (mujer) en 妈 (madre).',
  },
  {
    id: 'componente-fonetico',
    term: 'Componente fonético',
    short: 'Parte de un carácter que da una pista de cómo suena: 马 mǎ dentro de 妈 mā.',
  },
]
