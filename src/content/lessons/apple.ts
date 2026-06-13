import { makeLesson } from './lesson-factory'

export const appleLesson = makeLesson('apple', 2, '红苹果', 'shape', '#E66B3D',
  ['画圆圆果子', '补好另一边', '添一根果梗', '画片小叶子'],
  [
    ['M50 32C29 22 20 44 25 64'],
    ['M25 64C31 84 49 82 50 74C53 83 72 84 78 64C84 43 69 24 50 32'],
    ['M50 32Q49 20 56 13'],
    ['M54 23Q68 12 76 23Q64 29 54 23'],
  ])
