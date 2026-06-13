import { makeLesson } from './lesson-factory'

export const fishLesson = makeLesson('fish', 5, '小鱼儿', 'animal', '#5DA9C9',
  ['画鱼的身体', '添上小尾巴', '画眼睛嘴巴', '添鱼鳍', '画几个泡泡'],
  [
    ['M20 51Q39 26 68 48Q43 78 20 51Z'],
    ['M68 48L86 33L83 65Z'],
    ['M32 45L33 45', 'M20 51Q25 55 29 52'],
    ['M47 39Q55 25 60 41', 'M43 61Q53 72 58 57'],
    ['M72 25A4 4 0 1 0 80 25A4 4 0 1 0 72 25', 'M82 15A3 3 0 1 0 88 15A3 3 0 1 0 82 15'],
  ])
