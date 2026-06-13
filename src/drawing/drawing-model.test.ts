import { describe, expect, it, vi } from 'vitest'
import { addPoint, createStroke, toNormalizedPoint, undo } from './drawing-model'

describe('drawing model', () => {
  it('把指针坐标转换到零到一范围', () => {
    expect(toNormalizedPoint(100, 50, { left: 0, top: 0, width: 200, height: 100 }, 0.5))
      .toEqual({ x: 0.5, y: 0.5, pressure: 0.5 })
  })

  it('撤销时只删除最后一笔', () => {
    vi.stubGlobal('crypto', { randomUUID: vi.fn().mockReturnValueOnce('one').mockReturnValueOnce('two') })
    const first = addPoint(createStroke('#000', 8, 'brush'), { x: 0, y: 0, pressure: 1 })
    const second = addPoint(createStroke('#f00', 8, 'brush'), { x: 1, y: 1, pressure: 1 })
    expect(undo([first, second])).toEqual([first])
  })
})
