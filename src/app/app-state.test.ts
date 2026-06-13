import { describe, expect, it } from 'vitest'
import { navigate } from './app-state'

describe('navigate', () => {
  it('可以从首页进入课程并返回首页', () => {
    const lesson = navigate({ screen: 'home' }, { type: 'open-lesson', lessonId: 'sun' })
    expect(lesson).toEqual({ screen: 'lesson', lessonId: 'sun' })
    expect(navigate(lesson, { type: 'go-home' })).toEqual({ screen: 'home' })
  })

  it('可以进入完成页、作品集和家长区', () => {
    expect(navigate({ screen: 'home' }, { type: 'complete', artworkId: 'art-1' })).toEqual({ screen: 'completion', artworkId: 'art-1' })
    expect(navigate({ screen: 'home' }, { type: 'open-gallery' })).toEqual({ screen: 'gallery' })
    expect(navigate({ screen: 'home' }, { type: 'open-parent' })).toEqual({ screen: 'parent' })
  })
})
