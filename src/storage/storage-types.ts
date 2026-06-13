import type { Stroke } from '../drawing/drawing-types'

export type LessonDraft = {
  lessonId: string
  stepIndex: number
  strokes: Stroke[]
  updatedAt: string
}

export type Artwork = {
  id: string
  lessonId: string
  createdAt: string
  strokes: Stroke[]
  preview: Blob
}

export type AppSettings = {
  soundEnabled: boolean
  onboardingSeen: boolean
}
