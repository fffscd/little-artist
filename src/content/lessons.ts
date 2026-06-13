import type { Lesson } from './lesson-types'
import { appleLesson } from './lessons/apple'
import { carLesson } from './lessons/car'
import { catLesson } from './lessons/cat'
import { chickLesson } from './lessons/chick'
import { fishLesson } from './lessons/fish'
import { flowerLesson } from './lessons/flower'
import { houseLesson } from './lessons/house'
import { iceCreamLesson } from './lessons/ice-cream'
import { rocketLesson } from './lessons/rocket'
import { sailboatLesson } from './lessons/sailboat'
import { sunLesson } from './lessons/sun'
import { turtleLesson } from './lessons/turtle'

export const lessons = [
  sunLesson,
  appleLesson,
  flowerLesson,
  iceCreamLesson,
  fishLesson,
  chickLesson,
  catLesson,
  turtleLesson,
  carLesson,
  sailboatLesson,
  houseLesson,
  rocketLesson,
] satisfies Lesson[]

export function getLesson(lessonId: string): Lesson | undefined {
  return lessons.find((lesson) => lesson.id === lessonId)
}
