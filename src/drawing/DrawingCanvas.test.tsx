import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { DrawingCanvas } from './DrawingCanvas'

describe('DrawingCanvas', () => {
  it('抬起指针后提交一条笔迹', () => {
    const onChange = vi.fn()
    render(<DrawingCanvas strokes={[]} color="#5a3a28" width={8} tool="brush" onChange={onChange} />)
    const canvas = screen.getByLabelText('画画区域')
    Object.defineProperty(canvas, 'getBoundingClientRect', { value: () => ({ left: 0, top: 0, width: 200, height: 100 }) })
    Object.defineProperty(canvas, 'setPointerCapture', { value: vi.fn() })
    fireEvent.pointerDown(canvas, { pointerId: 1, clientX: 10, clientY: 10, pressure: 0.5 })
    fireEvent.pointerMove(canvas, { pointerId: 1, clientX: 20, clientY: 20, pressure: 0.5 })
    fireEvent.pointerUp(canvas, { pointerId: 1, clientX: 20, clientY: 20, pressure: 0.5 })
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange.mock.calls[0][0]).toHaveLength(1)
  })
})
