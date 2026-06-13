import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ParentScreen } from './ParentScreen'

describe('ParentScreen', () => {
  it('短按不会清除全部数据', () => {
    const onClearAll = vi.fn()
    render(<ParentScreen soundEnabled artworks={[]} onSoundChange={vi.fn()} onDeleteArtwork={vi.fn()} onClearAll={onClearAll} onBack={vi.fn()} />)
    const button = screen.getByRole('button', { name: '长按清除全部数据' })
    fireEvent.pointerDown(button)
    fireEvent.pointerUp(button)
    expect(onClearAll).not.toHaveBeenCalled()
  })
})
