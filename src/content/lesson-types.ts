export type LessonCategory = 'shape' | 'animal' | 'object'

export type LessonStep = {
  id: string
  instruction: string
  voiceText: string
  paths: string[]
}

export type Lesson = {
  id: string
  order: number
  title: string
  category: LessonCategory
  accent: string
  thumbnailPaths: string[]
  steps: LessonStep[]
}
