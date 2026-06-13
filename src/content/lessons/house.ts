import { makeLesson } from './lesson-factory'

export const houseLesson = makeLesson('house', 11, '小房子', 'object', '#C78155',
  ['画方方屋子', '画三角屋顶', '添一扇门', '画两扇窗', '添烟囱', '画草地完成'],
  [
    ['M25 43H77V88H25Z'],
    ['M18 44L51 14L84 44Z'],
    ['M45 65H58V88H45Z', 'M54 77L55 77'],
    ['M31 53H41V64H31Z', 'M62 53H72V64H62Z'],
    ['M65 27V13H74V35'],
    ['M8 90Q25 84 42 90Q59 95 94 89'],
  ])
