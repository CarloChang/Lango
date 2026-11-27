import type { GlossaryTerm } from '@/course/types'

export const ruGlossary: GlossaryTerm[] = [
  {
    id: 'acento',
    term: 'Acento (ударение)',
    short: 'La sílaba que se pronuncia más fuerte. En ruso no se escribe (aquí lo marcamos con una tilde: кни́га) y puede cambiar de sitio entre formas de la misma palabra: го́род → города́.',
  },
  {
    id: 'reduccion',
    term: 'Reducción vocálica',
    short: 'Las vocales sin acento se "debilitan": la о suena casi como a (молоко́ → "malakó") y la е / я, casi como i.',
  },
  {
    id: 'blanda',
    term: 'Consonante blanda',
    short: 'Consonante dicha con la lengua levantada hacia el paladar, como si fuera a sonar una i. La marcan las vocales е, ё, и, ю, я y el signo blando ь que vienen detrás.',
  },
  {
    id: 'sustantivo',
    term: 'Sustantivo',
    short: 'Palabra que nombra cosas, personas, lugares o ideas: стол (mesa), мама, Москва, любовь (amor).',
  },
  {
    id: 'adjetivo',
    term: 'Adjetivo',
    short: 'Palabra que describe a un sustantivo: новый (nuevo), большая (grande). En ruso concuerda en género, número y caso con el sustantivo.',
  },
  {
    id: 'genero',
    term: 'Género',
    short: 'Todo sustantivo ruso es masculino, femenino o neutro. Casi siempre se sabe por la última letra: стол (m), книга (f), окно (n).',
  },
  {
    id: 'terminacion',
    term: 'Terminación',
    short: 'La parte final de la palabra que cambia según el caso, el número o la persona: книг-а, книг-у, книг-и. La parte que no cambia es la raíz.',
  },
  {
    id: 'caso',
    term: 'Caso',
    short: 'La forma que toma un sustantivo según su función en la frase. En español solo queda en los pronombres (yo / me / mí); en ruso lo tienen todos los sustantivos, adjetivos y pronombres. Hay seis.',
  },
  {
    id: 'nominativo',
    term: 'Nominativo',
    short: 'La forma de diccionario. Es el sujeto: quién hace la acción. Responde a кто? / что? (¿quién? / ¿qué?).',
  },
  {
    id: 'acusativo',
    term: 'Acusativo',
    short: 'El objeto directo (lo que se ve, se compra, se lee…) y la dirección con в / на (adónde). Responde a кого? / что? y куда?',
  },
  {
    id: 'genitivo',
    term: 'Genitivo',
    short: 'El caso "de": posesión (la casa de mi hermano), ausencia con нет, cantidades y muchas preposiciones (у, из, без…). Responde a кого? / чего?',
  },
  {
    id: 'prepositivo',
    term: 'Prepositivo',
    short: 'Siempre va con preposición: в / на para decir dónde está algo y о para decir de qué se habla. Responde a где? y о ком? / о чём?',
  },
  {
    id: 'animado',
    term: 'Animado / inanimado',
    short: 'Animados son personas y animales; inanimados, todo lo demás. Importa en el acusativo masculino: Я вижу стол (cosa) pero Я вижу брата (persona).',
  },
  {
    id: 'conjugacion',
    term: 'Conjugación',
    short: 'Las formas de un verbo según la persona (yo, tú, él…). En presente ruso hay dos modelos: la 1.ª (читаю, читаешь…) y la 2.ª (говорю, говоришь…).',
  },
  {
    id: 'infinitivo',
    term: 'Infinitivo',
    short: 'La forma de diccionario del verbo, como "leer". En ruso suele acabar en -ть: читать, говорить.',
  },
  {
    id: 'aspecto',
    term: 'Aspecto',
    short: 'Casi todos los verbos rusos van en parejas: uno imperfectivo (la acción en sí, en curso o repetida) y uno perfectivo (la acción acabada, con resultado): читать / прочитать.',
  },
  {
    id: 'imperfectivo',
    term: 'Imperfectivo',
    short: 'El verbo del par que habla del proceso, de la costumbre o de la acción sin fijarse en el final: Я читал книгу (estuve leyendo / leía un libro). Tiene presente, pasado y futuro.',
  },
  {
    id: 'perfectivo',
    term: 'Perfectivo',
    short: 'El verbo del par que habla de una acción completa, con resultado: Я прочитал книгу (me leí el libro, lo terminé). No tiene presente: su forma "de presente" es futuro.',
  },
  {
    id: 'regla-7',
    term: 'Regla de las 7 letras',
    short: 'Después de г, к, х, ж, ш, щ, ч nunca se escribe ы: se escribe и. Por eso книга → книги y no "книгы".',
  },
  {
    id: 'vocal-movil',
    term: 'Vocal móvil',
    short: 'Una о o е que desaparece al añadir terminación: оте́ц → отцы́, день → дни, американец → американцы.',
  },
]
