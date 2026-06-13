import { makeLesson } from './lesson-factory'

export const iceCreamLesson = makeLesson('ice-cream', 4, '冰淇淋', 'object', '#C88AC4',
  ['画一个甜筒', '画第一球', '再画一球', '添上小糖果'],
  [
    ['M34 48L50 88L66 48Z', 'M40 61L59 71', 'M44 73L55 63'],
    ['M30 48A13 13 0 0 1 54 40A11 11 0 0 1 66 48Z'],
    ['M38 36A12 12 0 1 1 62 36'],
    ['M44 28L45 31', 'M54 25L56 29', 'M58 38L61 39'],
  ])
