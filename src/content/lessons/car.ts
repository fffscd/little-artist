import { makeLesson } from './lesson-factory'

export const carLesson = makeLesson('car', 9, '小汽车', 'object', '#E4694A',
  ['画长长车身', '画车顶', '添两扇车窗', '画两个轮子', '添车灯完成'],
  [
    ['M15 57Q15 47 26 46H78Q88 48 88 61V70H15Z'],
    ['M30 46L42 28H67L78 46'],
    ['M44 31V46', 'M67 31V46'],
    ['M25 68A9 9 0 1 0 43 68A9 9 0 1 0 25 68', 'M65 68A9 9 0 1 0 83 68A9 9 0 1 0 65 68'],
    ['M16 54H25', 'M79 52H87'],
  ])
