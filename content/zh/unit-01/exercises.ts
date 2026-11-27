import type { LessonExercise } from '@/course/types'

const listen = (audio: string, options: string[], answer: number, explanation?: string): LessonExercise => ({
  type: 'listen-choose',
  audio,
  options,
  answer,
  explanation,
})

export const unit1Exercises: Record<string, LessonExercise[]> = {
  'zh-u1-l1': [
    {
      type: 'choice',
      prompt: '¿Qué es el pinyin?',
      options: [
        'Un tipo de carácter chino antiguo',
        'La forma de escribir la pronunciación con letras latinas',
        'El nombre del chino que se habla en Pekín',
      ],
      answer: 1,
    },
    {
      type: 'choice',
      prompt: 'Un carácter chino normalmente es…',
      options: ['Una letra, como en español', 'Una sílaba con significado', 'Una palabra de varias sílabas'],
      answer: 1,
    },
    {
      type: 'choice',
      prompt: '¿De qué tres partes se forma una sílaba china?',
      options: ['Inicial + final + tono', 'Consonante + vocal + acento', 'Raíz + prefijo + sufijo'],
      answer: 0,
    },
    {
      type: 'choice',
      prompt: 'En la sílaba zhōng, ¿cuál es la inicial?',
      options: ['z', 'zh', 'ong'],
      answer: 1,
      explanation: 'zh es una sola consonante. La final es ong y el tono, el primero.',
    },
    {
      type: 'choice',
      prompt: 'mā (妈) y mǎ (马) se diferencian en…',
      options: ['La inicial', 'La final', 'El tono'],
      answer: 2,
      explanation: 'Misma inicial (m) y final (a); solo cambia el tono, y eso basta para que sean palabras distintas.',
    },
  ],

  'zh-u1-l2': [
    listen('ma1', ['mā', 'má', 'mǎ', 'mà'], 0, 'Alto y plano: primer tono.'),
    listen('ma3', ['mā', 'má', 'mǎ', 'mà'], 2, 'Baja hasta abajo y sube: tercer tono.'),
    listen('ma4', ['mā', 'má', 'mǎ', 'mà'], 3, 'Cae de golpe: cuarto tono.'),
    listen('ma2', ['mā', 'má', 'mǎ', 'mà'], 1, 'Sube como una pregunta: segundo tono.'),
    listen('shi2', ['shí', 'shǐ'], 0, 'Sube directo: segundo tono. El tercero baja primero.'),
    listen('wo3', ['wó', 'wǒ'], 1),
    listen('si4', ['sī', 'sì'], 1),
    listen('yi1', ['yī', 'yì'], 0),
    {
      type: 'choice',
      prompt: '¿Qué tono "cae fuerte", como una orden?',
      options: ['1.º', '2.º', '3.º', '4.º'],
      answer: 3,
    },
    {
      type: 'choice',
      prompt: 'Delante de un 1.º, 2.º o 4.º tono, el tercer tono normalmente…',
      options: ['Se dice entero, bajando y subiendo', 'Se queda solo en la parte baja', 'Se convierte en primero'],
      answer: 1,
    },
  ],

  'zh-u1-l3': [
    listen('lü4', ['lù', 'lǜ'], 1, 'Labios en piquito pero lengua de "i": ü.'),
    listen('lu4', ['lù', 'lǜ'], 0),
    listen('nü3', ['nǔ', 'nǚ'], 1),
    listen('e4', ['è', 'ò'], 0, 'La e china suena hueca, hacia atrás, sin redondear los labios.'),
    listen('wu3', ['wǔ', 'yǔ'], 0),
    listen('yu2', ['yí', 'yú'], 1),
    {
      type: 'choice',
      prompt: '¿Cómo se pronuncia la ü?',
      options: ['Como una u española', 'Diciendo "i" con los labios en piquito', 'Como "iu"'],
      answer: 1,
    },
    {
      type: 'choice',
      prompt: 'La e de hē (喝, beber) suena…',
      options: ['Como la e de "mesa"', 'Hueca, entre e y o, sin redondear los labios', 'Como una i'],
      answer: 1,
    },
  ],

  'zh-u1-l4': [
    listen('ba1', ['bā', 'pā'], 0, 'Sin soplo de aire: b.'),
    listen('pa1', ['bā', 'pā'], 1, 'Con soplo de aire: p.'),
    listen('ta4', ['dà', 'tà'], 1),
    listen('da4', ['dà', 'tà'], 0),
    listen('ke4', ['gè', 'kè'], 1),
    listen('ge4', ['gè', 'kè'], 0),
    listen('hao3', ['hǎo', 'kǎo'], 0),
    {
      type: 'choice',
      prompt: 'En chino, la diferencia entre b y p es…',
      options: ['Que la b vibra y la p no', 'El soplo de aire: la p lo lleva, la b no', 'Ninguna, son el mismo sonido'],
      answer: 1,
    },
    {
      type: 'choice',
      prompt: 'La b china (bā) suena más parecida a…',
      options: ['La b española de "barco"', 'La p española de "papá"', 'La v inglesa'],
      answer: 1,
    },
    {
      type: 'choice',
      prompt: 'La h de hǎo suena como…',
      options: ['Muda, como en español', 'Una j española suave', 'Una g de "gato"'],
      answer: 1,
    },
  ],

  'zh-u1-l5': [
    listen('xi1', ['xī', 'shī'], 0, 'Con x la lengua va plana y sonríes.'),
    listen('shi1', ['xī', 'shī'], 1, 'Con sh la lengua va doblada hacia atrás.'),
    listen('qi1', ['qī', 'chī'], 0),
    listen('chi1', ['qī', 'chī'], 1),
    listen('zi4', ['zì', 'cì'], 0, 'z: "ts" sin soplo.'),
    listen('ci2', ['zí', 'cí'], 1, 'c: "ts" con soplo.'),
    listen('si4', ['sì', 'shì'], 0),
    listen('ri4', ['rì', 'lì'], 0, 'La r china no es la española: es como una sh con voz.'),
    {
      type: 'choice',
      prompt: 'La c del pinyin (cài) suena como…',
      options: ['k, como en "casa"', 'ts con soplo, como en "tsunami"', 'z española, como en "cielo"'],
      answer: 1,
    },
    {
      type: 'choice',
      prompt: '¿Con qué vocales van siempre j, q, x?',
      options: ['a y o', 'i y ü', 'e y u'],
      answer: 1,
    },
    {
      type: 'choice',
      prompt: 'En shì (是), la i…',
      options: [
        'Suena como una i española',
        'No suena i: la lengua se queda en la posición de la consonante y se añade voz',
        'No se pronuncia nada',
      ],
      answer: 1,
    },
  ],

  'zh-u1-l6': [
    listen('fan4', ['fàn', 'fàng'], 0, '-n: la lengua toca detrás de los dientes.'),
    listen('fang1', ['fān', 'fāng'], 1, '-ng: la lengua se queda atrás, como en "tango".'),
    listen('xin1', ['xīn', 'xīng'], 0),
    listen('xing2', ['xín', 'xíng'], 1),
    listen('tian1', ['tiān', 'tān'], 0, 'ian suena "ien".'),
    listen('hao3', ['hǎo', 'hǒu'], 0),
    listen('kou3', ['kǎo', 'kǒu'], 1),
    listen('xue2', ['xié', 'xué'], 1),
    {
      type: 'choice',
      prompt: '¿Cómo suena de verdad la final ian (en tiān)?',
      options: ['"ian"', '"ien"', '"in"'],
      answer: 1,
    },
    {
      type: 'choice',
      prompt: 'La final -ng se pronuncia…',
      options: ['Como "ng" diciendo la g', 'Como la n de "tango", sin decir la g', 'Igual que -n'],
      answer: 1,
    },
  ],

  'zh-u1-l7': [
    {
      type: 'choice',
      prompt: '"hao" con tercer tono se escribe…',
      options: ['haǒ', 'hǎo', 'hǎǒ'],
      answer: 1,
      explanation: 'Si hay a, la marca va en la a.',
    },
    {
      type: 'choice',
      prompt: '"liu" con cuarto tono se escribe…',
      options: ['lìu', 'liù'],
      answer: 1,
      explanation: 'Sin a, e ni ou, la marca va en la última vocal.',
    },
    {
      type: 'choice',
      prompt: '"kou" con tercer tono se escribe…',
      options: ['kǒu', 'koǔ'],
      answer: 0,
      explanation: 'En ou, la marca va en la o.',
    },
    {
      type: 'choice',
      prompt: 'En 去 qù, la u suena…',
      options: ['Como u', 'Como ü', 'Como i'],
      answer: 1,
      explanation: 'Tras j, q, x y y, la u escrita es siempre ü.',
    },
    {
      type: 'choice',
      prompt: 'La sílaba "i" sola, con primer tono, se escribe…',
      options: ['ī', 'yī', 'yi'],
      answer: 1,
    },
    {
      type: 'choice',
      prompt: 'En esta app, si tu teclado no tiene ü, ¿cómo escribes lǜ (verde) con números?',
      options: ['lu4', 'lv4', 'lü'],
      answer: 1,
      explanation: 'Puedes usar v en lugar de ü, con el tono como número detrás. lu4 sería lù (camino).',
    },
    {
      type: 'choice',
      prompt: '¿Para qué sirve el apóstrofo en Xī\'ān?',
      options: ['Marca un tono', 'Separa dos sílabas que se podrían leer como una', 'Indica que es un nombre propio'],
      answer: 1,
    },
  ],

  'zh-u1-l8': [
    {
      type: 'choice',
      prompt: '你好 se escribe nǐ hǎo. ¿Cómo se pronuncia?',
      options: ['nǐ hǎo', 'ní hǎo', 'nǐ háo'],
      answer: 1,
      explanation: 'Dos terceros tonos seguidos: el primero se dice como segundo.',
    },
    {
      type: 'choice',
      prompt: '不是 (no ser): ¿cómo se pronuncia 不?',
      options: ['bù', 'bú'],
      answer: 1,
      explanation: 'Delante de un cuarto tono (shì), bù pasa a bú.',
    },
    {
      type: 'choice',
      prompt: '不吃 (no comer): ¿cómo se pronuncia 不?',
      options: ['bù', 'bú'],
      answer: 0,
      explanation: 'chī es primer tono, así que 不 no cambia.',
    },
    {
      type: 'choice',
      prompt: '一个 (uno, de algo): ¿cómo se pronuncia 一?',
      options: ['yī', 'yí', 'yì'],
      answer: 1,
      explanation: 'Delante de un cuarto tono (gè), 一 se dice yí.',
    },
    {
      type: 'choice',
      prompt: '一天 (un día): ¿cómo se pronuncia 一?',
      options: ['yī', 'yí', 'yì'],
      answer: 2,
      explanation: 'Delante de primer, segundo o tercer tono, 一 se dice yì.',
    },
    {
      type: 'listen-word',
      text: '很好',
      prompt: 'Escucha: ¿cómo suena?',
      options: ['hěn hǎo (bajo + bajo)', 'hén hǎo (sube + bajo)'],
      answer: 1,
      explanation: 'Se escribe hěn hǎo, pero se dice hén hǎo.',
    },
  ],

  'zh-u1-l9': [
    { type: 'stroke', char: '十', prompt: 'Escribe 十 (diez). Recuerda: horizontal antes que vertical.' },
    { type: 'stroke', char: '人', prompt: 'Escribe 人 (persona). El trazo de la izquierda va primero.' },
    { type: 'stroke', char: '口', prompt: 'Escribe 口 (boca). Primero el marco; se cierra al final.' },
    {
      type: 'choice',
      prompt: 'En 十, ¿qué trazo va primero?',
      options: ['El vertical', 'El horizontal'],
      answer: 1,
    },
    {
      type: 'choice',
      prompt: 'En 妈 (mā, madre), ¿qué parte da la pista del sonido?',
      options: ['女', '马'],
      answer: 1,
      explanation: '马 se lee mǎ: suena parecido a mā. 女 (mujer) da la pista del significado.',
    },
    {
      type: 'choice',
      prompt: '吃 (comer) y 喝 (beber) tienen el radical 口. ¿Qué significa?',
      options: ['Agua', 'Boca', 'Persona'],
      answer: 1,
    },
  ],
}
