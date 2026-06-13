import { makeLesson } from './lesson-factory'

export const sunLesson = makeLesson('sun', 1, '小太阳', 'shape', '#F2B84B',
  ['画一个大圆', '添上短光芒', '再画些光芒', '画笑脸完成'],
  [
    ['M30 50 A20 20 0 1 0 70 50 A20 20 0 1 0 30 50'],
    ['M50 18V8', 'M50 92V82', 'M18 50H8', 'M92 50H82'],
    ['M27 27L20 20', 'M73 27L80 20', 'M27 73L20 80', 'M73 73L80 80'],
    ['M42 46L42 47', 'M58 46L58 47', 'M42 58Q50 65 58 58'],
  ])
