import type { Unit } from '@/course/types'
import { ruImages } from '../course-images'

type UnitTest = NonNullable<Unit['test']>
type VisualQuestion = Extract<UnitTest['exercises'][number], { type: 'image-choice' }>

function visual(
  image: keyof typeof ruImages,
  topic: string,
  prompt: string,
  options: string[],
  answer: number,
  explanation: string,
): VisualQuestion {
  return { type: 'image-choice', image: ruImages[image], topic, prompt, options, answer, explanation }
}

export const ruTests: Record<string, UnitTest> = {
  'ru-u1': {
    id: 'ru-u1-test',
    summary: 'Distingue el acento y el género con imágenes y escucha.',
    exercises: [
      visual('castle', 'Acento', '¿Qué palabra nombra el edificio?', ['замо́к', 'за́мок', 'окно́'], 1, 'За́мок, con acento en la primera sílaba, significa «castillo».'),
      visual('padlock', 'Acento', '¿Qué palabra nombra este objeto?', ['стол', 'за́мок', 'замо́к'], 2, 'Замо́к, con acento en la segunda sílaba, significa «cerradura» o «candado».'),
      {
        type: 'listen-word', topic: 'Acento', text: 'молоко́',
        prompt: 'Escucha y elige la palabra que oyes.',
        options: ['молоко́', 'хорошо́', 'сестра́'],
        answer: 0, explanation: 'Молоко́ tiene el acento al final. Significa «leche».',
      },
      visual('table', 'Género', '¿Cómo se dice «mi mesa»?', ['моя́ стол', 'мой стол', 'моё стол'], 1, 'Стол es masculino. Por eso va con мой.'),
      visual('book', 'Género', '¿Cómo se dice «mi libro»?', ['моя́ кни́га', 'мой кни́га', 'моё кни́га'], 0, 'Кни́га es femenino en ruso y usa моя́.'),
      visual('window', 'Género', '¿Cómo se dice «mi ventana»?', ['мой окно́', 'моя́ окно́', 'моё окно́'], 2, 'Окно́ es neutro y usa моё.'),
    ],
  },
  'ru-u2': {
    id: 'ru-u2-test',
    summary: 'Pasa del singular al plural con ejemplos ilustrados.',
    exercises: [
      visual('chair', 'Singular y plural', '¿Qué forma nombra un solo objeto?', ['сту́лья', 'стул', 'столы́'], 1, 'Стул significa «silla» en singular.'),
      visual('chairs', 'Plurales especiales', '¿Qué plural nombra los objetos de la imagen?', ['столы́', 'сту́лья', 'кни́ги'], 1, 'El plural de стул es сту́лья.'),
      visual('houses', 'Plurales especiales', '¿Cuál es el plural de дом?', ['дома́', 'домы́', 'дом'], 0, 'Дом forma el plural дома́, con el acento al final.'),
      visual('books', 'Plurales regulares', 'Elige el plural de кни́га.', ['кни́га', 'кни́гы', 'кни́ги'], 2, 'Después de г se escribe и. Кни́га → кни́ги.'),
      visual('tree', 'Plurales especiales', 'En la imagen hay un solo де́рево. ¿Cómo se dice «árboles»?', ['де́рева', 'дере́вья', 'де́рево'], 1, 'Де́рево significa «árbol» y su plural es дере́вья.'),
      {
        type: 'type', topic: 'Plurales regulares', prompt: 'Escribe el plural de тетра́дь («cuaderno»).',
        answers: ['тетра́ди'], explanation: 'El plural de тетра́дь es тетра́ди.',
      },
    ],
  },
  'ru-u3': {
    id: 'ru-u3-test',
    summary: 'Practica el presente, el pasado, el futuro y el aspecto.',
    exercises: [
      visual('reading', 'Presente', 'La persona de la imagen está leyendo. ¿Qué diría en primera persona?', ['Я чита́ю', 'Я пишу́', 'Я говорю́'], 0, 'Я чита́ю significa «leo» o «estoy leyendo».'),
      visual('writing', 'Presente', 'La persona de la imagen está escribiendo. ¿Qué diría en primera persona?', ['Я чита́ю', 'Я пишу́', 'Я смотрю́'], 1, 'Я пишу́ significa «escribo» o «estoy escribiendo».'),
      visual('writing', 'Pasado', 'La narradora cuenta «Ayer estuve escribiendo». ¿Qué forma usa?', ['Вчера́ я писа́л', 'Вчера́ я пишу́', 'Вчера́ я писа́ла'], 2, 'En pasado, la narradora usa писа́ла, con terminación -ла.'),
      visual('book', 'Aspecto', '¿Qué frase afirma que ya terminaste el libro?', ['Я уже́ прочита́л кни́гу', 'Я ещё чита́ю кни́гу', 'Я ча́сто чита́ю'], 0, 'Прочита́л es perfectivo. Con уже́, indica que acabaste el libro.'),
      {
        type: 'type', topic: 'Futuro', prompt: 'Completa: За́втра я ___ чита́ть («Mañana estaré leyendo»).',
        answers: ['бу́ду'], explanation: 'El futuro imperfectivo se construye con бу́ду + infinitivo.',
      },
      {
        type: 'match', topic: 'Futuro', prompt: 'Empareja cada frase con lo que expresa.',
        pairs: [
          { left: 'Я бу́ду чита́ть', right: 'Estaré leyendo' },
          { left: 'Я прочита́ю', right: 'Lo leeré entero' },
          { left: 'Я чита́ю', right: 'Estoy leyendo' },
        ],
        explanation: 'Бу́ду чита́ть expresa el proceso futuro, прочита́ю el resultado futuro y чита́ю el presente.',
      },
    ],
  },
  'ru-u4': {
    id: 'ru-u4-test',
    summary: 'Elige formas para lugares, objetos, posesión y cantidades.',
    exercises: [
      visual('school', 'Lugar y dirección', 'Ya estás dentro. ¿Cómo dices «Estoy en la escuela»?', ['Я в шко́ле', 'Я иду́ в шко́лу', 'Я о шко́ле'], 0, 'В шко́ле responde a «¿dónde?». В шко́лу indica dirección.'),
      visual('book', 'Acusativo', 'Completa «Leo un libro»: Я чита́ю ___.', ['кни́га', 'кни́ги', 'кни́гу'], 2, 'Кни́гу es el acusativo singular de кни́га.'),
      visual('cat', 'Acusativo', 'Completa «Veo al gato»: Я ви́жу ___.', ['кот', 'кота́', 'коты́'], 1, 'Кота́ es el acusativo singular animado de кот.'),
      visual('coffee', 'Genitivo', '¿Cómo se pide «café sin azúcar»?', ['ко́фе без са́хар', 'ко́фе без са́харом', 'ко́фе без са́хара'], 2, 'Без pide genitivo. La forma regular de са́хар es са́хара.'),
      visual('tables', 'Cantidades', '¿Cómo dices «dos mesas»?', ['два столо́в', 'два стола́', 'два стол'], 1, 'Después de два se usa el genitivo singular стола́.'),
      visual('books', 'Cantidades', '¿Cómo dices «tres libros»?', ['три кни́га', 'три книг', 'три кни́ги'], 2, 'Después de три se usa el genitivo singular кни́ги.'),
    ],
  },
}
