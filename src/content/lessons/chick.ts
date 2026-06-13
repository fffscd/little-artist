import { makeLesson } from './lesson-factory'

export const chickLesson = makeLesson('chick', 6, '小黄鸡', 'animal', '#F1C84B',
  ['画圆圆身体', '画一个小脑袋', '添嘴巴眼睛', '画翅膀', '添小脚完成'],
  [
    ['M28 60A26 24 0 1 0 80 60A26 24 0 1 0 28 60'],
    ['M24 35A18 18 0 1 0 60 35A18 18 0 1 0 24 35'],
    ['M35 31L35 32', 'M24 39L14 44L25 48'],
    ['M57 55Q78 43 73 66Q61 74 53 61'],
    ['M43 82V91', 'M64 82V91', 'M37 91H48', 'M58 91H69'],
  ])
