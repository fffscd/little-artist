import { makeLesson } from './lesson-factory'

export const sailboatLesson = makeLesson('sailboat', 10, '小帆船', 'object', '#5B9CC1',
  ['画一根桅杆', '画左边船帆', '画右边船帆', '画弯弯船身', '添三条波浪'],
  [
    ['M51 15V68'],
    ['M48 20L25 58H48Z'],
    ['M54 25L78 58H54Z'],
    ['M20 62H83Q76 82 50 82Q27 80 20 62Z'],
    ['M9 89Q18 83 27 89Q36 95 45 89', 'M43 89Q52 83 61 89Q70 95 79 89', 'M77 89Q86 83 94 89'],
  ])
