import type { Lesson, LessonCategory } from '../lesson-types'

export function makeLesson(
  id: string,
  order: number,
  title: string,
  category: LessonCategory,
  accent: string,
  instructions: string[],
  pathGroups: string[][],
): Lesson {
  const steps = instructions.map((instruction, index) => ({
    id: `${id}-${index + 1}`,
    instruction,
    voiceText: instruction,
    paths: pathGroups[index],
  }))

  return {
    id,
    order,
    title,
    category,
    accent,
    thumbnailPaths: pathGroups.flat(),
    steps,
  }
}
