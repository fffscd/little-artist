import { describe, expect, it } from 'vitest'
import { lessons } from './lessons'

describe('lessons', () => {
  it('包含十二节有序入门课程', () => {
    expect(lessons).toHaveLength(12)
    expect(lessons.map((lesson) => lesson.order)).toEqual(
      Array.from({ length: 12 }, (_, index) => index + 1),
    )
  })

  it('每节课程保持四到六步且提示简短', () => {
    for (const lesson of lessons) {
      expect(lesson.steps.length).toBeGreaterThanOrEqual(4)
      expect(lesson.steps.length).toBeLessThanOrEqual(6)
      for (const step of lesson.steps) {
        expect([...step.instruction].length).toBeLessThanOrEqual(12)
        expect(step.paths.length).toBeGreaterThan(0)
      }
    }
  })
})
